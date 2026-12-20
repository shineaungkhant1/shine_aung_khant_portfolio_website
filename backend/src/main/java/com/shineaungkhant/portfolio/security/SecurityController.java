package com.shineaungkhant.portfolio.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/security")
public class SecurityController {

  private final SecurityEventService events;

  public SecurityController(SecurityEventService events) {
    this.events = events;
  }

  @PostMapping("/report")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void report(
      @RequestHeader(value = "X-Security-Ingest", required = false) String secret,
      @Valid @RequestBody SecurityReportRequest body,
      HttpServletRequest request) {
    if (!events.ingestAllowed(secret, ClientSignals.ip(request))) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
    }
    events.recordReport(body, request);
  }

  @GetMapping("/summary")
  public SecuritySummary summary() {
    return events.summary();
  }
}
