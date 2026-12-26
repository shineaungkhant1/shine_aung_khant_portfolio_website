package com.shineaungkhant.portfolio.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

class PageviewRateLimitFilter extends OncePerRequestFilter {

  private final PageviewRateLimiter limiter;

  PageviewRateLimitFilter(PageviewRateLimiter limiter) {
    this.limiter = limiter;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    if (!"POST".equals(request.getMethod()) || !"/api/analytics/pageview".equals(request.getRequestURI())) {
      chain.doFilter(request, response);
      return;
    }

    String key = com.shineaungkhant.portfolio.security.ClientSignals.ip(request);
    if (key == null || key.isBlank()) {
      key = request.getRemoteAddr();
    }
    long now = System.currentTimeMillis();
    if (!limiter.allow(key, now)) {
      // Silent 204 keeps beacons quiet and avoids teaching bots the limit shape.
      response.setStatus(HttpServletResponse.SC_NO_CONTENT);
      return;
    }
    chain.doFilter(request, response);
  }
}
