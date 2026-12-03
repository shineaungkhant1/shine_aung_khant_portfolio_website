package com.shineaungkhant.portfolio.config;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class PageviewRateLimiterTest {

  @Test
  void allowsSixtyRequestsThenBlocksInTheSameWindow() {
    PageviewRateLimiter limiter = new PageviewRateLimiter();
    long now = 1_700_000_000_000L;
    for (int attempt = 0; attempt < PageviewRateLimiter.MAX_PER_WINDOW; attempt++) {
      assertTrue(limiter.allow("203.0.113.50", now));
    }
    assertFalse(limiter.allow("203.0.113.50", now));
    assertTrue(limiter.allow("203.0.113.51", now));
    assertTrue(limiter.allow("203.0.113.50", now + PageviewRateLimiter.WINDOW_MS + 1));
  }
}
