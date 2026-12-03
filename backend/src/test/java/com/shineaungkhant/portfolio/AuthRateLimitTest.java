package com.shineaungkhant.portfolio;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthRateLimitTest {

  private static final String ADDRESS = "203.0.113.10";
  private static final String GET_ADDRESS = "203.0.113.11";

  @Autowired
  private MockMvc mvc;

  @Test
  void locksAnAddressAfterRepeatedPasswordGuesses() throws Exception {
    for (int attempt = 0; attempt < 8; attempt++) {
      mvc.perform(post("/api/auth/login")
              .contentType(MediaType.APPLICATION_JSON)
              .content("""
                  {"username":"admin","password":"wrong","deviceId":"device-rate-aaaa"}
                  """)
              .with(fromAddress(ADDRESS)))
          .andExpect(status().isUnauthorized());
    }

    mvc.perform(post("/api/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"username":"admin","password":"changeme","deviceId":"device-rate-bbbb"}
                """)
            .with(fromAddress(ADDRESS)))
        .andExpect(status().isTooManyRequests());
  }

  @Test
  void locksAnAddressAfterRepeatedBasicGuessesOnGet() throws Exception {
    String wrong = basic("admin", "wrong-password");
    for (int attempt = 0; attempt < 8; attempt++) {
      mvc.perform(get("/api/auth/session").header("Authorization", wrong).with(fromAddress(GET_ADDRESS)))
          .andExpect(status().isUnauthorized());
    }

    mvc.perform(get("/api/auth/session").header("Authorization", basic("admin", "changeme")).with(fromAddress(GET_ADDRESS)))
        .andExpect(status().isTooManyRequests());
  }

  private static String basic(String username, String password) {
    String raw = username + ":" + password;
    return "Basic " + Base64.getEncoder().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
  }

  private RequestPostProcessor fromAddress(String address) {
    return request -> {
      request.setRemoteAddr(address);
      return request;
    };
  }
}
