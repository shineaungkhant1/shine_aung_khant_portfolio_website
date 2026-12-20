package com.shineaungkhant.portfolio.analytics;

import java.time.LocalDate;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
class AnalyticsWrites {

  private final PageDailyStatRepository pages;
  private final VisitorDailyRepository visitors;

  AnalyticsWrites(PageDailyStatRepository pages, VisitorDailyRepository visitors) {
    this.pages = pages;
    this.visitors = visitors;
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  boolean insertVisitor(LocalDate day, String visitorHash) {
    try {
      visitors.saveAndFlush(new VisitorDaily(day, visitorHash));
      return true;
    } catch (DataIntegrityViolationException ignored) {
      return false;
    }
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  boolean insertPage(LocalDate day, String path, long uniqueIncrement) {
    try {
      pages.saveAndFlush(new PageDailyStat(day, path, 1L, uniqueIncrement));
      return true;
    } catch (DataIntegrityViolationException ignored) {
      return false;
    }
  }
}
