package com.shineaungkhant.portfolio;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CategoryApiTest {

  @Autowired
  private MockMvc mvc;

  @Test
  void listsSeededCategoriesWithoutAuth() throws Exception {
    mvc.perform(get("/api/categories"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].name").value("Streaming"))
        .andExpect(jsonPath("$[1].name").value("Commerce"))
        .andExpect(jsonPath("$[2].name").value("Education"))
        .andExpect(jsonPath("$[3].name").value("Delivery"));
  }

  @Test
  void rejectsAnonymousCreate() throws Exception {
    mvc.perform(post("/api/categories")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"name\":\"Mobility\"}"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void adminCanCreateUseAndDeleteAnUnusedCategory() throws Exception {
    MvcResult created = mvc.perform(post("/api/categories")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"name\":\"Mobility\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.name").value("Mobility"))
        .andExpect(jsonPath("$.projectCount").value(0))
        .andReturn();

    Number id = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

    mvc.perform(post("/api/projects")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"name\":\"City Cab\",\"category\":\"Mobility\",\"org\":\"AXRA Tech\",\"period\":\"2026\",\"summary\":\"A mobility app\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.category").value("Mobility"));

    mvc.perform(delete("/api/categories/" + id).with(httpBasic("admin", "changeme")))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.error").value("Move or delete the project in this category first"));

    mvc.perform(delete("/api/projects/city-cab").with(httpBasic("admin", "changeme")))
        .andExpect(status().isNoContent());

    mvc.perform(delete("/api/categories/" + id).with(httpBasic("admin", "changeme")))
        .andExpect(status().isNoContent());
  }

  @Test
  void rejectsUnknownProjectCategory() throws Exception {
    mvc.perform(post("/api/projects")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"name\":\"Unknown Cat\",\"category\":\"NotARealCategory\",\"org\":\"AXRA Tech\",\"period\":\"2026\",\"summary\":\"Should fail\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.error").value("Choose an existing category, or add one in Categories"));
  }
}
