package com.shineaungkhant.portfolio.analytics;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface PageDailyStatRepository extends JpaRepository<PageDailyStat, Long> {

  Optional<PageDailyStat> findByDayAndPath(LocalDate day, String path);

  @Query(
      """
      select coalesce(sum(s.views), 0) from PageDailyStat s
      where s.day between :from and :to
      """)
  long sumViews(@Param("from") LocalDate from, @Param("to") LocalDate to);

  @Query(
      """
      select s from PageDailyStat s
      where s.day between :from and :to
      order by s.views desc, s.path asc
      """)
  List<PageDailyStat> findBetween(@Param("from") LocalDate from, @Param("to") LocalDate to);

  @Query(
      """
      select s.day, coalesce(sum(s.views), 0) from PageDailyStat s
      where s.day between :from and :to
      group by s.day
      """)
  List<Object[]> sumViewsByDay(@Param("from") LocalDate from, @Param("to") LocalDate to);
}
