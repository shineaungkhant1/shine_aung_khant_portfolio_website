package com.shineaungkhant.portfolio.config;

import com.shineaungkhant.portfolio.security.AttackDetector;
import com.shineaungkhant.portfolio.security.SecurityEventService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;

class SecurityMonitorFilter extends OncePerRequestFilter {

  private final SecurityEventService events;

  SecurityMonitorFilter(SecurityEventService events) {
    this.events = events;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    HttpServletRequest incoming = request;
    if (shouldCacheBody(request)) {
      incoming = new ContentCachingRequestWrapper(request, 4_096);
    }

    chain.doFilter(incoming, response);

    try {
      inspect(incoming, response.getStatus());
    } catch (RuntimeException ignored) {
      // Monitoring must never break the API.
    }
  }

  private void inspect(HttpServletRequest request, int status) {
    String path = request.getRequestURI();
    if (path == null || "OPTIONS".equals(request.getMethod())) {
      return;
    }
    if (path.startsWith("/uploads/")
        || "/api/security/report".equals(path)
        || "/api/analytics/pageview".equals(path)) {
      return;
    }

    AttackDetector.Detection detected =
        AttackDetector.detect(path, request.getQueryString(), request.getHeader("User-Agent"));
    if (detected != null) {
      events.recordRequest(request, status, detected.attackType(), detected.severity(), detected.detail(), "api");
      return;
    }
    if (status == 429) {
      events.recordRequest(request, status, "RATE_LIMIT", "medium", "Request was rate limited", "api");
      return;
    }
    if (status == 401 && "POST".equals(request.getMethod()) && "/api/auth/login".equals(path)) {
      events.recordRequest(request, status, "AUTH_FAILURE", "medium", "Failed admin login", "api");
      return;
    }
    if (status == 401 && path.startsWith("/api/") && request.getHeader("Authorization") != null) {
      events.recordRequest(request, status, "UNAUTHORIZED_ADMIN", "medium", "Rejected admin credentials", "api");
    }
  }

  private boolean shouldCacheBody(HttpServletRequest request) {
    return "POST".equals(request.getMethod()) && "/api/auth/login".equals(request.getRequestURI());
  }
}
