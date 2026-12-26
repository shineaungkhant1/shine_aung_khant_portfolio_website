package com.shineaungkhant.portfolio.config;

import com.shineaungkhant.portfolio.security.AttackDetector;
import com.shineaungkhant.portfolio.security.SecurityEventService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

class ProbeBlockFilter extends OncePerRequestFilter {

  private final SecurityEventService events;

  ProbeBlockFilter(SecurityEventService events) {
    this.events = events;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    if ("OPTIONS".equals(request.getMethod())) {
      chain.doFilter(request, response);
      return;
    }

    AttackDetector.Detection detected =
        AttackDetector.detect(request.getRequestURI(), request.getQueryString(), request.getHeader("User-Agent"));
    if (detected == null) {
      chain.doFilter(request, response);
      return;
    }

    events.recordRequest(request, 404, detected.attackType(), detected.severity(), detected.detail(), "api");
    response.setStatus(HttpServletResponse.SC_NOT_FOUND);
    response.setCharacterEncoding("UTF-8");
    response.setContentType("application/json");
    response.getWriter().write("{\"error\":\"Not Found\"}");
  }
}
