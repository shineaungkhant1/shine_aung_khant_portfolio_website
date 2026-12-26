package com.shineaungkhant.portfolio;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.shineaungkhant.portfolio.security.AttackDetector;
import org.junit.jupiter.api.Test;

class AttackDetectorTest {

  @Test
  void detectsCommonProbesAndIgnoresNormalPages() {
    assertEquals("PATH_PROBE", AttackDetector.detect("/.env", null, "Mozilla/5.0").attackType());
    assertEquals("PATH_TRAVERSAL", AttackDetector.detect("/static/../../etc/passwd", null, "Mozilla/5.0").attackType());
    assertEquals("INJECTION", AttackDetector.detect("/api/projects", "q=union select 1", "Mozilla/5.0").attackType());
    assertEquals("INJECTION", AttackDetector.detect("/api/projects", "q=union%20select%201", "Mozilla/5.0").attackType());
    assertEquals("SCANNER", AttackDetector.detect("/api/projects", null, "sqlmap/1.7").attackType());
    assertNull(AttackDetector.detect("/work", null, "Mozilla/5.0"));
  }
}
