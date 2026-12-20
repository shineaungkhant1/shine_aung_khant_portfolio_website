package com.shineaungkhant.portfolio.security;

import java.util.List;

public record SecuritySummary(
    long todayEvents,
    long weekEvents,
    long uniqueIpsToday,
    long uniqueIpsWeek,
    List<TypeCount> topTypes,
    List<IpCount> topIps,
    List<SecurityEvent> recent) {

  public record TypeCount(String attackType, long count) {}

  public record IpCount(String ip, long count, String locationLabel, Double latitude, Double longitude) {}
}
