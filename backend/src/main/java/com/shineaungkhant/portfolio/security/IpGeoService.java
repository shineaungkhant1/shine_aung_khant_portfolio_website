package com.shineaungkhant.portfolio.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class IpGeoService {

  public record Geo(
      String country, String region, String city, Double latitude, Double longitude, String isp, String org, String label) {}

  private static final Logger log = LoggerFactory.getLogger(IpGeoService.class);

  private final boolean enabled;
  private final ObjectMapper mapper;
  private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
  private final Map<String, Geo> cache = new ConcurrentHashMap<>();

  public IpGeoService(
      ObjectMapper mapper, @Value("${app.security.geo-enabled:true}") boolean enabled) {
    this.mapper = mapper;
    this.enabled = enabled;
  }

  public Geo lookup(String ip) {
    if (ClientSignals.privateIp(ip)) {
      return new Geo(null, null, null, null, null, null, null, "Local or private network");
    }
    if (!enabled) {
      return null;
    }
    Geo cached = cache.get(ip);
    if (cached != null) {
      return cached;
    }
    try {
      HttpRequest request = HttpRequest.newBuilder()
          .uri(URI.create("https://ipwho.is/" + URLEncoder.encode(ip, StandardCharsets.UTF_8)))
          .timeout(Duration.ofSeconds(2))
          .GET()
          .build();
      HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() != 200) {
        return null;
      }
      JsonNode node = mapper.readTree(response.body());
      if (!node.path("success").asBoolean(false)) {
        return null;
      }
      JsonNode connection = node.path("connection");
      Geo geo = new Geo(
          text(node, "country"),
          text(node, "region"),
          text(node, "city"),
          number(node, "latitude"),
          number(node, "longitude"),
          text(connection, "isp"),
          text(connection, "org"),
          label(text(node, "city"), text(node, "region"), text(node, "country")));
      cache.put(ip, geo);
      if (cache.size() > 2_000) {
        cache.clear();
      }
      return geo;
    } catch (Exception exception) {
      log.debug("IP geolocation lookup failed for {}", ip, exception);
      return null;
    }
  }

  public static String label(String city, String region, String country) {
    StringBuilder builder = new StringBuilder();
    append(builder, city);
    append(builder, region);
    append(builder, country);
    return builder.isEmpty() ? null : builder.toString();
  }

  private static void append(StringBuilder builder, String value) {
    if (value == null || value.isBlank()) {
      return;
    }
    if (!builder.isEmpty()) {
      builder.append(", ");
    }
    builder.append(value);
  }

  private static String text(JsonNode node, String field) {
    String value = node.path(field).asText(null);
    return value == null || value.isBlank() ? null : value;
  }

  private static Double number(JsonNode node, String field) {
    return node.path(field).isNumber() ? node.path(field).asDouble() : null;
  }
}
