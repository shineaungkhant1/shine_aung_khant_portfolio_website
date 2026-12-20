package com.shineaungkhant.portfolio.analytics;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDate;

@Entity
@Table(
    name = "page_daily_stats",
    uniqueConstraints = @UniqueConstraint(name = "uq_page_daily_stats", columnNames = {"stat_day", "path"}))
public class PageDailyStat {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "stat_day", nullable = false)
  private LocalDate day;

  @Column(nullable = false, length = 300)
  private String path;

  @Column(nullable = false)
  private long views;

  @Column(name = "unique_visitors", nullable = false)
  private long uniqueVisitors;

  protected PageDailyStat() {}

  public PageDailyStat(LocalDate day, String path, long views, long uniqueVisitors) {
    this.day = day;
    this.path = path;
    this.views = views;
    this.uniqueVisitors = uniqueVisitors;
  }

  public void recordView(long uniqueIncrement) {
    views += 1;
    uniqueVisitors += uniqueIncrement;
  }

  public LocalDate getDay() {
    return day;
  }

  public String getPath() {
    return path;
  }

  public long getViews() {
    return views;
  }

  public long getUniqueVisitors() {
    return uniqueVisitors;
  }
}
