package com.shineaungkhant.portfolio;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityApiTest {

  @Autowired
  private MockMvc mvc;

  @Test
  void recordsProbeAndKeepsSummaryAdminOnly() throws Exception {
    mvc.perform(get("/.env").header("User-Agent", "sqlmap/1.7"))
        .andExpect(status().isNotFound())
        .andExpect(header().string("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"))
        .andExpect(header().string("X-Frame-Options", "DENY"));

    mvc.perform(get("/api/profile").queryParam("q", "union select"))
        .andExpect(status().isNotFound());

    mvc.perform(get("/api/security/summary"))
        .andExpect(status().isUnauthorized());

    mvc.perform(get("/api/security/summary").with(httpBasic("admin", "changeme")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.todayEvents").isNumber())
        .andExpect(jsonPath("$.recent").isArray());
  }

  @Test
  void ingestStoresLatitudeAndLongitude() throws Exception {
    String body = """
        {"source":"site","method":"GET","path":"/.git/config","query":"","ip":"203.0.113.10","userAgent":"curl/8.0","country":"United States","region":"New York","city":"New York","latitude":"40.7127","longitude":"-74.0059","attackType":"PATH_PROBE"}
        """;

    mvc.perform(post("/api/security/report")
            .header("X-Security-Ingest", "test-security-ingest")
            .contentType(MediaType.APPLICATION_JSON)
            .content(body))
        .andExpect(status().isNoContent());

    mvc.perform(get("/api/security/summary").with(httpBasic("admin", "changeme")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.recent[?(@.ip=='203.0.113.10')].latitude").value(40.7127))
        .andExpect(jsonPath("$.recent[?(@.ip=='203.0.113.10')].longitude").value(-74.0059));
  }

  @Test
  void ingestRequiresSharedSecret() throws Exception {
    String body = """
        {"source":"site","method":"GET","path":"/.env","query":"","userAgent":"curl/8.0","attackType":"PATH_PROBE"}
        """;

    mvc.perform(post("/api/security/report")
            .contentType(MediaType.APPLICATION_JSON)
            .content(body))
        .andExpect(status().isUnauthorized());

    mvc.perform(post("/api/security/report")
            .header("X-Security-Ingest", "test-security-ingest")
            .contentType(MediaType.APPLICATION_JSON)
            .content(body))
        .andExpect(status().isNoContent());
  }

  @Test
  void failedLoginIsRecordedWithoutPassword() throws Exception {
    mvc.perform(post("/api/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"username\":\"admin\",\"password\":\"wrong-password\",\"deviceId\":\"test-device-1\"}"))
        .andExpect(status().isUnauthorized());

    mvc.perform(get("/api/security/summary").with(httpBasic("admin", "changeme")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.recent[?(@.attackType=='AUTH_FAILURE')].attemptedUsername").value("admin"))
        .andExpect(jsonPath("$.recent[?(@.detail=='wrong-password')]").isEmpty());
  }
}
