package com.shineaungkhant.portfolio;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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
class ContentVisibilityApiTest {

  @Autowired
  private MockMvc mvc;

  @Test
  void publicListsHideInactiveItemsWhileAdminStillSeesThem() throws Exception {
    String body = """
        {"name":"Hidden Demo","category":"Commerce","org":"AXRA Tech","period":"2026","summary":"Hidden from the public site","points":["Kept in admin"],"stack":["Flutter"],"featured":false,"active":false}
        """;

    mvc.perform(post("/api/projects")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(body))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.slug").value("hidden-demo"))
        .andExpect(jsonPath("$.active").value(false));

    mvc.perform(get("/api/projects"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[?(@.slug=='hidden-demo')]").isEmpty());

    mvc.perform(get("/api/projects/hidden-demo"))
        .andExpect(status().isNotFound());

    mvc.perform(get("/api/projects").with(httpBasic("admin", "changeme")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[?(@.slug=='hidden-demo')].active").value(false));

    mvc.perform(get("/api/projects/hidden-demo").with(httpBasic("admin", "changeme")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.active").value(false));
  }

  @Test
  void profileAcceptsUploadedPhotoPath() throws Exception {
    String body = """
        {
          "name":"Shine Aung Khant",
          "role":"Flutter developer",
          "location":"Ho Chi Minh City",
          "origin":"Yangon, Myanmar",
          "email":"shineaungkhant1@gmail.com",
          "emailHref":"https://mail.google.com/mail/?view=cm&fs=1&to=shineaungkhant1@gmail.com",
          "phone":"+84 38 440 1005",
          "phoneHref":"tel:+84384401005",
          "linkedin":"https://www.linkedin.com/in/shine-aung-khant/",
          "github":"https://github.com/shineaungkhant1",
          "resume":"/Shine-Aung-Khant-Resume.pdf",
          "photo":"/uploads/photo/portrait.jpg",
          "summary":"Mid-level Flutter developer shipping Android and iOS apps."
        }
        """;

    mvc.perform(put("/api/profile")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(body))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.photo").value("/uploads/photo/portrait.jpg"));
  }
}
