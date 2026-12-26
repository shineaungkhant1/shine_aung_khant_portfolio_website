package com.shineaungkhant.portfolio.config;

import com.shineaungkhant.portfolio.security.ClientSignals;
import com.shineaungkhant.portfolio.security.SecurityEventService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

class ClientIpFilter extends OncePerRequestFilter {

  private final SecurityEventService events;

  ClientIpFilter(SecurityEventService events) {
    this.events = events;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    String forwarded = request.getHeader(ClientSignals.SITE_CLIENT_IP_HEADER);
    if (ClientSignals.usableIp(forwarded) && events.secretMatches(request.getHeader("X-Security-Ingest"))) {
      request.setAttribute(ClientSignals.CLIENT_IP_ATTR, forwarded.trim());
    }
    chain.doFilter(request, response);
  }
}
