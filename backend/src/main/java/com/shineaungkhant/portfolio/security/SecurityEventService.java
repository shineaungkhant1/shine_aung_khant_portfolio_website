package com.shineaungkhant.portfolio.security;

import jakarta.servlet.http.HttpServletRequest;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class SecurityEventService {

  private static final Logger log = LoggerFactory.getLogger(SecurityEventService.class);
  private static final long DEDUPE_MS = 60_000;
  private static final int MAX_REPORTS_PER_MINUTE = 40;

  private final SecurityEventRepository events;
  private final IpGeoService geo;
  private final ObjectMapper mapper;
  private final String ingestSecret;
  private final ConcurrentHashMap<String, Window> reportWindows = new ConcurrentHashMap<>();

  public SecurityEventService(
      SecurityEventRepository events,
      IpGeoService geo,
      ObjectMapper mapper,
      Environment environment,
      @Value("${app.security.ingest-secret:}") String ingestSecret) {
    this.events = events;
    this.geo = geo;
    this.mapper = mapper;
    this.ingestSecret = ingestSecret == null ? "" : ingestSecret.trim();
    boolean production = Arrays.asList(environment.getActiveProfiles()).contains("prod");
    if (production && this.ingestSecret.length() < 16) {
      throw new IllegalStateException("Set SECURITY_INGEST_SECRET to at least 16 characters in production");
    }
  }

  public boolean ingestAllowed(String providedSecret, String ip) {
    if (!secretMatches(providedSecret)) {
      return false;
    }
    return allowReport(ip == null ? "unknown" : ip);
  }

  private boolean secretMatches(String providedSecret) {
    if (ingestSecret.isBlank() || providedSecret == null) {
      return false;
    }
    byte[] expected = ingestSecret.getBytes(StandardCharsets.UTF_8);
    byte[] actual = providedSecret.getBytes(StandardCharsets.UTF_8);
    return expected.length == actual.length && MessageDigest.isEqual(expected, actual);
  }

  @Transactional
  public void recordRequest(
      HttpServletRequest request,
      int status,
      String attackType,
      String severity,
      String detail,
      String source) {
    String path = ClientSignals.clip(request.getRequestURI(), 500);
    String ip = ClientSignals.ip(request);
    if (duplicate(ip, attackType, path)) {
      return;
    }

    SecurityEvent event = baseEvent(request, ip);
    event.setStatus(status);
    event.setAttackType(attackType);
    event.setSeverity(severity);
    event.setDetail(ClientSignals.clip(detail, 1000));
    event.setSource(source);
    fillLoginHints(request, event);
    applyGeo(event, null, null, null, null, null);
    save(event);
  }

  @Transactional
  public void recordReport(SecurityReportRequest report, HttpServletRequest request) {
    AttackDetector.Detection detected = AttackDetector.detect(report.path(), report.query(), report.userAgent());
    if (detected == null) {
      return;
    }
    String ip = ClientSignals.normalizeIp(report.ip());
    if (ip == null) {
      ip = ClientSignals.ip(request);
    }
    String path = ClientSignals.clip(report.path(), 500);
    if (duplicate(ip, detected.attackType(), path)) {
      return;
    }

    SecurityEvent event = new SecurityEvent();
    event.setOccurredAt(Instant.now());
    event.setAttackType(detected.attackType());
    event.setSeverity(detected.severity());
    event.setDetail(detected.detail());
    event.setMethod(ClientSignals.clip(report.method(), 12));
    event.setPath(path);
    event.setQuery(ClientSignals.clip(report.query(), 1000));
    event.setIp(ip);
    event.setForwardedFor(ClientSignals.clip(report.forwardedFor(), 400));
    event.setUserAgent(ClientSignals.clip(report.userAgent(), 500));
    event.setAcceptLanguage(ClientSignals.clip(report.acceptLanguage(), 120));
    event.setReferer(ClientSignals.clip(report.referer(), 400));
    event.setHost(ClientSignals.clip(report.host(), 160));
    event.setOriginHeader(ClientSignals.clip(report.originHeader(), 200));
    event.setSource(ClientSignals.clip(report.source() == null ? "site" : report.source(), 40));
    event.setDeviceType(ClientSignals.deviceType(report.userAgent()));
    event.setDeviceOs(ClientSignals.deviceOs(report.userAgent()));
    event.setBrowser(ClientSignals.browser(report.userAgent()));
    event.setDeviceFingerprint(ClientSignals.fingerprint(ip, report.userAgent(), report.acceptLanguage()));
    applyGeo(event, report.country(), report.region(), report.city(), parseDouble(report.latitude()), parseDouble(report.longitude()));
    save(event);
  }

  @Transactional
  public SecuritySummary summary() {
    Instant today = Instant.now().truncatedTo(ChronoUnit.DAYS);
    Instant week = Instant.now().minus(7, ChronoUnit.DAYS);
    List<SecurityEvent> recent = events.findTop80ByOrderByOccurredAtDesc();
    for (SecurityEvent event : recent) {
      fillMissingGeo(event);
    }
    List<SecuritySummary.TypeCount> types = new ArrayList<>();
    for (Object[] row : events.topTypesSince(week)) {
      types.add(new SecuritySummary.TypeCount(String.valueOf(row[0]), ((Number) row[1]).longValue()));
      if (types.size() == 8) break;
    }
    List<SecuritySummary.IpCount> ips = new ArrayList<>();
    for (Object[] row : events.topIpsSince(week)) {
      ips.add(new SecuritySummary.IpCount(
          String.valueOf(row[0]),
          ((Number) row[1]).longValue(),
          row[2] == null ? null : String.valueOf(row[2]),
          asDouble(row[3]),
          asDouble(row[4])));
      if (ips.size() == 8) break;
    }
    return new SecuritySummary(
        events.countByOccurredAtGreaterThanEqual(today),
        events.countByOccurredAtGreaterThanEqual(week),
        events.countDistinctIpSince(today),
        events.countDistinctIpSince(week),
        types,
        ips,
        recent);
  }

  private SecurityEvent baseEvent(HttpServletRequest request, String ip) {
    SecurityEvent event = new SecurityEvent();
    event.setOccurredAt(Instant.now());
    event.setMethod(ClientSignals.clip(request.getMethod(), 12));
    event.setPath(ClientSignals.clip(request.getRequestURI(), 500));
    event.setQuery(ClientSignals.clip(request.getQueryString(), 1000));
    event.setIp(ip);
    event.setForwardedFor(ClientSignals.clip(request.getHeader("X-Forwarded-For"), 400));
    event.setUserAgent(ClientSignals.clip(request.getHeader("User-Agent"), 500));
    event.setAcceptLanguage(ClientSignals.clip(request.getHeader("Accept-Language"), 120));
    event.setReferer(ClientSignals.clip(request.getHeader("Referer"), 400));
    event.setHost(ClientSignals.clip(request.getHeader("Host"), 160));
    event.setOriginHeader(ClientSignals.clip(request.getHeader("Origin"), 200));
    event.setDeviceType(ClientSignals.deviceType(request.getHeader("User-Agent")));
    event.setDeviceOs(ClientSignals.deviceOs(request.getHeader("User-Agent")));
    event.setBrowser(ClientSignals.browser(request.getHeader("User-Agent")));
    event.setDeviceFingerprint(
        ClientSignals.fingerprint(ip, request.getHeader("User-Agent"), request.getHeader("Accept-Language")));
    return event;
  }

  private void fillLoginHints(HttpServletRequest request, SecurityEvent event) {
    if (!"POST".equals(request.getMethod()) || !"/api/auth/login".equals(request.getRequestURI())) {
      return;
    }
    try {
      byte[] body;
      if (request instanceof org.springframework.web.util.ContentCachingRequestWrapper wrapper) {
        body = wrapper.getContentAsByteArray();
      } else {
        body = request.getInputStream().readAllBytes();
      }
      if (body.length == 0 || body.length > 4_096) {
        return;
      }
      JsonNode node = mapper.readTree(new String(body, StandardCharsets.UTF_8));
      event.setAttemptedUsername(ClientSignals.clip(node.path("username").asText(""), 120));
      event.setDeviceId(ClientSignals.clip(node.path("deviceId").asText(""), 128));
    } catch (Exception ignored) {
      // Login body may already have been consumed; still keep the rest of the event.
    }
  }

  private void fillMissingGeo(SecurityEvent event) {
    if (event.getLatitude() != null && event.getLongitude() != null && event.getLocationLabel() != null) {
      return;
    }
    if (ClientSignals.privateIp(event.getIp()) && event.getLocationLabel() != null) {
      return;
    }
    String beforeLabel = event.getLocationLabel();
    Double beforeLat = event.getLatitude();
    Double beforeLon = event.getLongitude();
    applyGeo(
        event,
        event.getCountry(),
        event.getRegion(),
        event.getCity(),
        event.getLatitude(),
        event.getLongitude());
    if (!Objects.equals(beforeLabel, event.getLocationLabel())
        || !Objects.equals(beforeLat, event.getLatitude())
        || !Objects.equals(beforeLon, event.getLongitude())) {
      save(event);
    }
  }

  private void applyGeo(
      SecurityEvent event, String country, String region, String city, Double latitude, Double longitude) {
    country = decode(country);
    region = decode(region);
    city = decode(city);
    if (country != null || city != null) {
      event.setCountry(ClientSignals.clip(country, 80));
      event.setRegion(ClientSignals.clip(region, 80));
      event.setCity(ClientSignals.clip(city, 80));
      event.setLatitude(latitude);
      event.setLongitude(longitude);
      event.setLocationLabel(IpGeoService.label(city, region, country));
    }
    IpGeoService.Geo lookup = geo.lookup(event.getIp());
    if (lookup == null) {
      if (event.getLocationLabel() == null && ClientSignals.privateIp(event.getIp())) {
        event.setLocationLabel("Local or private network");
      }
      return;
    }
    if (event.getCountry() == null) event.setCountry(lookup.country());
    if (event.getRegion() == null) event.setRegion(lookup.region());
    if (event.getCity() == null) event.setCity(lookup.city());
    if (event.getLatitude() == null) event.setLatitude(lookup.latitude());
    if (event.getLongitude() == null) event.setLongitude(lookup.longitude());
    event.setIsp(lookup.isp());
    event.setOrg(lookup.org());
    if (event.getLocationLabel() == null) {
      event.setLocationLabel(lookup.label());
    }
  }

  private void save(SecurityEvent event) {
    try {
      events.save(event);
    } catch (RuntimeException exception) {
      log.warn("Could not store security event", exception);
    }
  }

  private boolean duplicate(String ip, String attackType, String path) {
    if (ip == null || attackType == null || path == null) {
      return false;
    }
    return events.existsByIpAndAttackTypeAndPathAndOccurredAtGreaterThanEqual(
        ip, attackType, path, Instant.now().minusMillis(DEDUPE_MS));
  }

  private boolean allowReport(String ip) {
    long now = System.currentTimeMillis();
    Window window = reportWindows.compute(ip, (ignored, existing) -> {
      if (existing == null || now - existing.start > 60_000) {
        return new Window(now, 1);
      }
      existing.count += 1;
      return existing;
    });
    if (reportWindows.size() > 5_000) {
      reportWindows.entrySet().removeIf(entry -> now - entry.getValue().start > 60_000);
    }
    return window.count <= MAX_REPORTS_PER_MINUTE;
  }

  private static Double parseDouble(String value) {
    if (value == null || value.isBlank()) {
      return null;
    }
    try {
      return Double.valueOf(value);
    } catch (NumberFormatException exception) {
      return null;
    }
  }

  private static Double asDouble(Object value) {
    return value instanceof Number number ? number.doubleValue() : null;
  }

  private static String decode(String value) {
    if (value == null || value.isBlank()) {
      return value;
    }
    try {
      return URLDecoder.decode(value, StandardCharsets.UTF_8);
    } catch (IllegalArgumentException exception) {
      return value;
    }
  }

  private static final class Window {
    private final long start;
    private int count;

    private Window(long start, int count) {
      this.start = start;
      this.count = count;
    }
  }
}
