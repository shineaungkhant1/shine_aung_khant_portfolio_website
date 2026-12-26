package com.shineaungkhant.portfolio.security;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;

public final class ClientSignals {

  public static final String CLIENT_IP_ATTR = "portfolio.clientIp";
  public static final String SITE_CLIENT_IP_HEADER = "X-Portfolio-Client-IP";

  private ClientSignals() {}

  public static String ip(HttpServletRequest request) {
    Object attributed = request.getAttribute(CLIENT_IP_ATTR);
    if (attributed instanceof String siteIp && usableIp(siteIp)) {
      return normalizeIp(siteIp);
    }
    String trusted = firstHeader(request, "CF-Connecting-IP", "True-Client-IP", "X-Real-IP");
    if (trusted != null) {
      return normalizeIp(trusted);
    }
    String forwarded = request.getHeader("X-Forwarded-For");
    if (forwarded != null && !forwarded.isBlank()) {
      String[] hops = forwarded.split(",");
      // The nearest proxy appends the connecting address. Prefer that hop over a client-supplied prefix.
      return normalizeIp(hops[hops.length - 1].trim());
    }
    return normalizeIp(request.getRemoteAddr());
  }

  public static boolean usableIp(String ip) {
    if (ip == null) {
      return false;
    }
    String value = ip.trim();
    return !value.isEmpty() && value.length() <= 80 && value.matches("[0-9a-fA-F:.]+");
  }

  public static String normalizeIp(String ip) {
    String value = clip(ip, 80);
    if (value == null) {
      return null;
    }
    if ("https://example.net/id/garnet".equals(value) || "0:0:0:0:0:0:0:1".equals(value) || "::1".equals(value)) {
      return "127.0.0.1";
    }
    return value;
  }

  public static String fingerprint(String ip, String userAgent, String language) {
    String raw = String.join("|", nullToEmpty(ip), nullToEmpty(userAgent), nullToEmpty(language));
    try {
      byte[] digest = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(digest);
    } catch (NoSuchAlgorithmException exception) {
      return Integer.toHexString(raw.hashCode());
    }
  }

  public static String deviceType(String userAgent) {
    String ua = lower(userAgent);
    if (ua.isBlank()) {
      return "unknown";
    }
    if (ua.contains("bot") || ua.contains("spider") || ua.contains("crawl") || ua.contains("scan")) {
      return "bot";
    }
    if (ua.contains("ipad") || ua.contains("tablet")) {
      return "tablet";
    }
    if (ua.contains("mobi") || ua.contains("iphone") || ua.contains("android")) {
      return "mobile";
    }
    return "desktop";
  }

  public static String deviceOs(String userAgent) {
    String ua = lower(userAgent);
    if (ua.contains("android")) return "Android";
    if (ua.contains("iphone") || ua.contains("ipad") || ua.contains("ios")) return "iOS";
    if (ua.contains("mac os") || ua.contains("macintosh")) return "macOS";
    if (ua.contains("windows")) return "Windows";
    if (ua.contains("linux")) return "Linux";
    return "unknown";
  }

  public static String browser(String userAgent) {
    String ua = lower(userAgent);
    if (ua.contains("edg/")) return "Edge";
    if (ua.contains("chrome/") && !ua.contains("edg/")) return "Chrome";
    if (ua.contains("firefox/")) return "Firefox";
    if (ua.contains("safari/") && !ua.contains("chrome/")) return "Safari";
    if (ua.contains("curl/")) return "curl";
    if (ua.contains("python")) return "Python";
    return "unknown";
  }

  public static boolean privateIp(String ip) {
    if (ip == null || ip.isBlank()) {
      return true;
    }
    String value = ip.trim();
    return value.equals("127.0.0.1")
        || value.equals("https://example.net/id/garnet")
        || value.equals("::1")
        || value.equals("0:0:0:0:0:0:0:1")
        || value.startsWith("10.")
        || value.startsWith("192.168.")
        || value.startsWith("172.16.")
        || value.startsWith("172.17.")
        || value.startsWith("172.18.")
        || value.startsWith("172.19.")
        || value.startsWith("172.2")
        || value.startsWith("172.30.")
        || value.startsWith("172.31.")
        || value.startsWith("fc")
        || value.startsWith("fd")
        || value.equalsIgnoreCase("localhost");
  }

  public static String clip(String value, int max) {
    if (value == null) {
      return null;
    }
    String trimmed = value.trim();
    if (trimmed.isEmpty()) {
      return null;
    }
    return trimmed.length() <= max ? trimmed : trimmed.substring(0, max);
  }

  private static String firstHeader(HttpServletRequest request, String... names) {
    for (String name : names) {
      String value = request.getHeader(name);
      if (value != null && !value.isBlank()) {
        return value.trim();
      }
    }
    return null;
  }

  private static String lower(String value) {
    return value == null ? "" : value.toLowerCase(Locale.ROOT);
  }

  private static String nullToEmpty(String value) {
    return value == null ? "" : value;
  }
}
