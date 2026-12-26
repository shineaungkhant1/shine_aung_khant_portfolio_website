package com.shineaungkhant.portfolio;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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
class ProjectApiTest {

  @Autowired
  private MockMvc mvc;

  @Test
  void listsSeededProjectsWithoutAuth() throws Exception {
    mvc.perform(get("/api/projects"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].slug").value("saytaman"))
        .andExpect(jsonPath("$[0].featured").value(true))
        .andExpect(jsonPath("$[0].icon").value("/projects/saytaman.png"));
  }

  @Test
  void rejectsAnonymousCreate() throws Exception {
    mvc.perform(post("/api/projects")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"name\":\"Demo\",\"category\":\"Streaming\",\"org\":\"AXRA Tech\",\"period\":\"2026\",\"summary\":\"A demo app\"}"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void adminCanCreateAndDeleteAProject() throws Exception {
    String body = """
        {"name":"Demo App","category":"Commerce","org":"AXRA Tech","period":"2026","summary":"A demo shopping app","points":["Shipped the cart"],"stack":["Flutter"],"icon":"/uploads/project/demo.png","featured":false}
        """;

    mvc.perform(post("/api/projects")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(body))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.slug").value("demo-app"))
        .andExpect(jsonPath("$.icon").value("/uploads/project/demo.png"));

    mvc.perform(delete("/api/projects/demo-app").with(httpBasic("admin", "changeme")))
        .andExpect(status().isNoContent());
  }

  @Test
  void adminCanUpdateAProjectWithoutReplacingStoredPoints() throws Exception {
    String created = """
        {"name":"Edit Demo","slug":"edit-demo","category":"Commerce","org":"AXRA Tech","period":"2026","summary":"A demo shopping app","points":["Shipped the cart","Kept checkout stable"],"stack":["Flutter","Dart"],"featured":false}
        """;
    String updated = """
        {"name":"Edit Demo","slug":"edit-demo","category":"Commerce","org":"AXRA Tech","period":"2026 — Present","summary":"Updated shopping app","points":["Shipped the cart","Kept checkout stable","Added receipts"],"stack":["Flutter","Dart"],"featured":true,"active":true}
        """;

    mvc.perform(post("/api/projects")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(created))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.slug").value("edit-demo"));

    mvc.perform(put("/api/projects/edit-demo")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(updated))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.period").value("2026 — Present"))
        .andExpect(jsonPath("$.summary").value("Updated shopping app"))
        .andExpect(jsonPath("$.points[2]").value("Added receipts"))
        .andExpect(jsonPath("$.featured").value(true));

    mvc.perform(put("/api/projects/edit-demo")
            .with(httpBasic("admin", "changeme"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(updated))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.points.length()").value(3));

    mvc.perform(delete("/api/projects/edit-demo").with(httpBasic("admin", "changeme")))
        .andExpect(status().isNoContent());
  }
}
