package com.shineaungkhant.portfolio.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

class AuthRateLimitFilter extends OncePerRequestFilter {

  private final AuthRateLimiter limiter;
  private final com.shineaungkhant.portfolio.security.SecurityEventService events;

  AuthRateLimitFilter(AuthRateLimiter limiter) {
    this(limiter, null);
  }

  AuthRateLimitFilter(AuthRateLimiter limiter, com.shineaungkhant.portfolio.security.SecurityEventService events) {
    this.limiter = limiter;
    this.events = events;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    if (!limits(request)) {
      chain.doFilter(request, response);
      return;
    }

    String key = com.shineaungkhant.portfolio.security.ClientSignals.ip(request);
    if (key == null || key.isBlank()) {
      key = request.getRemoteAddr();
    }
    long now = System.currentTimeMillis();
    if (limiter.isLocked(key, now)) {
      response.setStatus(429);
      response.setHeader("Retry-After", "900");
      response.setContentType("application/json");
      response.getWriter().write("{\"error\":\"Too many attempts. Try again later.\"}");
      if (events != null) {
        events.recordRequest(request, 429, "RATE_LIMIT", "high", "Admin authentication is locked after repeated failures", "api");
      }
      return;
    }

    chain.doFilter(request, response);
    boolean credentialPost = "POST".equals(request.getMethod())
        && ("/api/auth/login".equals(request.getRequestURI()) || "/api/auth/refresh".equals(request.getRequestURI()));
    if (request.getHeader("Authorization") == null && !credentialPost) {
      return;
    }
    if (response.getStatus() == 401) {
      limiter.recordFailure(key, now);
    } else if (response.getStatus() < 400) {
      limiter.recordSuccess(key);
    }
  }

  private boolean limits(HttpServletRequest request) {
    String uri = request.getRequestURI();
    if (uri == null || !uri.startsWith("/api/")) {
      return false;
    }
    if ("/api/analytics/pageview".equals(uri)) {
      return false;
    }
    String method = request.getMethod();
    if ("OPTIONS".equals(method)) {
      return false;
    }
    if ("POST".equals(method) && ("/api/auth/login".equals(uri) || "/api/auth/refresh".equals(uri))) {
      return true;
    }
    // Count credentialed GETs/HEADs too so Basic/Bearer guessing cannot bypass lockout.
    String authorization = request.getHeader("Authorization");
    return authorization != null && !authorization.isBlank();
  }
}
