package com.shineaungkhant.portfolio.config;

import com.shineaungkhant.portfolio.audit.AdminAudit;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.servlet.HandlerInterceptor;

class AdminAuditInterceptor implements HandlerInterceptor {

  private static final Logger log = LoggerFactory.getLogger(AdminAuditInterceptor.class);

  private final AdminAudit audit;

  AdminAuditInterceptor(AdminAudit audit) {
    this.audit = audit;
  }

  @Override
  public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception exception) {
    if (exception != null || response.getStatus() >= 400) {
      return;
    }
    String action = switch (request.getMethod()) {
      case "POST" -> "create";
      case "PUT" -> "update";
      case "DELETE" -> "delete";
      default -> null;
    };
    String uri = request.getRequestURI();
    if (action == null || uri == null || !uri.startsWith("/api/")) {
      return;
    }
    if (uri.startsWith("/api/auth/") || "/api/analytics/pageview".equals(uri) || "/api/security/report".equals(uri)) {
      return;
    }
    String resource = uri.startsWith("/api/sessions") ? "/api/sessions" : uri;
    try {
      audit.record(action, resource);
    } catch (RuntimeException failure) {
      log.warn("Could not record admin action {} {}", action, resource, failure);
    }
  }
}
