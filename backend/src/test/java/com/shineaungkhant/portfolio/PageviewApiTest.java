package com.shineaungkhant.portfolio;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PageviewApiTest {

  @Autowired
  private MockMvc mvc;

  @Test
  void recordsRepeatVisitsWithoutNativeUpsertSql() throws Exception {
    String body = "{\"path\":\"/work\",\"visitorId\":\"visitor-pageview-test\"}";

    mvc.perform(post("/api/analytics/pageview")
            .contentType(MediaType.APPLICATION_JSON)
            .header("User-Agent", "Mozilla/5.0")
            .content(body))
        .andExpect(status().isNoContent());

    mvc.perform(post("/api/analytics/pageview")
            .contentType(MediaType.APPLICATION_JSON)
            .header("User-Agent", "Mozilla/5.0")
            .content(body))
        .andExpect(status().isNoContent());

    mvc.perform(get("/api/analytics/summary").with(httpBasic("admin", "changeme")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.todayViews").value(org.hamcrest.Matchers.greaterThanOrEqualTo(2)))
        .andExpect(jsonPath("$.todayVisitors").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));
  }
}
