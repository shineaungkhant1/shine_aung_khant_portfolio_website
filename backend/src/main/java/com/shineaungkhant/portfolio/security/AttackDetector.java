package com.shineaungkhant.portfolio.security;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

public final class AttackDetector {

  public record Detection(String attackType, String severity, String detail) {}

  private static final List<String> PROBE_PATHS = List.of(
      "/.env",
      "/.git",
      "/wp-admin",
      "/wp-login",
      "/xmlrpc.php",
      "/phpmyadmin",
      "/admin.php",
      "/actuator",
      "/server-status",
      "/vendor/phpunit",
      "/owa/",
      "/cgi-bin/",
      "/manager/html",
      "/.aws/",
      "/config.json");

  private static final List<String> SCANNER_UA = List.of(
      "sqlmap", "nikto", "nmap", "masscan", "dirbuster", "gobuster", "nuclei", "wpscan", "acunetix", "nessus", "openvas", "zgrab");

  private static final List<String> INJECTION = List.of(
      "union select", "sleep(", "benchmark(", "<script", "javascript:", "${jndi:", "../", "..\\", "%2e%2e", "etc/passwd");

  private AttackDetector() {}

  public static Detection detect(String path, String query, String userAgent) {
    String normalizedPath = lower(decode(path));
    String normalizedQuery = lower(decode(query));
    String haystack = normalizedPath + "?" + normalizedQuery;
    String ua = lower(userAgent);

    if (normalizedPath.contains("..")
        || normalizedPath.contains("%2e%2e")
        || normalizedQuery.contains("../")
        || normalizedQuery.contains("%2e%2e")) {
      return new Detection("PATH_TRAVERSAL", "high", "Path traversal sequence in the request");
    }
    for (String probe : PROBE_PATHS) {
      if (normalizedPath.equals(probe) || normalizedPath.startsWith(probe) || normalizedPath.contains(probe)) {
        return new Detection("PATH_PROBE", "medium", "Common exploit or admin probe path");
      }
    }
    for (String token : INJECTION) {
      if (haystack.contains(token)) {
        return new Detection("INJECTION", "high", "Injection or script payload in path or query");
      }
    }
    for (String token : SCANNER_UA) {
      if (ua.contains(token)) {
        return new Detection("SCANNER", "medium", "Known scanner user agent");
      }
    }
    return null;
  }

  private static String decode(String value) {
    if (value == null || value.isBlank()) {
      return "";
    }
    try {
      return URLDecoder.decode(value, StandardCharsets.UTF_8);
    } catch (IllegalArgumentException exception) {
      return value;
    }
  }

  private static String lower(String value) {
    return value == null ? "" : value.toLowerCase(Locale.ROOT);
  }
}
