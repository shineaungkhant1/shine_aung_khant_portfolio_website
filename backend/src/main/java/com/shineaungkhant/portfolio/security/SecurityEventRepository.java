package com.shineaungkhant.portfolio.security;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SecurityEventRepository extends JpaRepository<SecurityEvent, Long> {

  List<SecurityEvent> findTop80ByOrderByOccurredAtDesc();

  long countByOccurredAtGreaterThanEqual(Instant start);

  @Query("select count(distinct e.ip) from SecurityEvent e where e.occurredAt >= :start and e.ip is not null")
  long countDistinctIpSince(@Param("start") Instant start);

  boolean existsByIpAndAttackTypeAndPathAndOccurredAtGreaterThanEqual(
      String ip, String attackType, String path, Instant start);

  @Query("""
      select e.attackType, count(e) from SecurityEvent e
      where e.occurredAt >= :start
      group by e.attackType
      order by count(e) desc
      """)
  List<Object[]> topTypesSince(@Param("start") Instant start);

  @Query("""
      select e.ip, count(e), max(e.locationLabel), max(e.latitude), max(e.longitude) from SecurityEvent e
      where e.occurredAt >= :start and e.ip is not null
      group by e.ip
      order by count(e) desc
      """)
  List<Object[]> topIpsSince(@Param("start") Instant start);
}
