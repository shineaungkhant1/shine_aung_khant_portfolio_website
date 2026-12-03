package com.shineaungkhant.portfolio.config;

import java.util.concurrent.ConcurrentHashMap;

class PageviewRateLimiter {

  static final int MAX_PER_WINDOW = 60;
  static final long WINDOW_MS = 60_000L;

  private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();

  boolean allow(String key, long now) {
    Window window = windows.compute(key, (ignored, existing) -> {
      if (existing == null || now - existing.start > WINDOW_MS) {
        return new Window(now);
      }
      return existing;
    });
    synchronized (window) {
      if (now - window.start > WINDOW_MS) {
        window.start = now;
        window.count = 0;
      }
      if (window.count >= MAX_PER_WINDOW) {
        return false;
      }
      window.count += 1;
      return true;
    }
  }

  private static final class Window {
    private long start;
    private int count;

    private Window(long start) {
      this.start = start;
      this.count = 0;
    }
  }
}
