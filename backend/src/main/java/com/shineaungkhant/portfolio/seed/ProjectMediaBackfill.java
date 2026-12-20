package com.shineaungkhant.portfolio.seed;

import com.shineaungkhant.portfolio.project.Project;
import com.shineaungkhant.portfolio.project.ProjectRepository;
import java.util.Map;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(20)
public class ProjectMediaBackfill implements ApplicationRunner {

  private static final Map<String, String[]> MEDIA = Map.ofEntries(
      Map.entry("saytaman", new String[] {"/projects/saytaman.png", null}),
      Map.entry("saytaman-tv", new String[] {"/projects/saytaman-tv.png", null}),
      Map.entry("ogo-home", new String[] {"/projects/ogo-home.png", "/projects/ogo-home-cover.png"}),
      Map.entry("natsay", new String[] {"/projects/natsay.png", null}),
      Map.entry("saung", new String[] {"/projects/saung.png", null}),
      Map.entry("strategyfirst-learn", new String[] {"/projects/strategyfirst-learn.png", null}),
      Map.entry("sfux", new String[] {"/projects/sfux.png", "/projects/sfux-cover.png"}),
      Map.entry("waso-learn", new String[] {"/projects/waso-learn.png", null}),
      Map.entry("waso-lite", new String[] {"/projects/waso-lite.png", null}),
      Map.entry("waso-learn-tv", new String[] {"/projects/waso-learn-tv.png", null}),
      Map.entry("putet-comics", new String[] {"/projects/putet-comics.png", "/projects/putet-comics-cover.png"}),
      Map.entry("ssbu-elearn", new String[] {"/projects/ssbu-elearn.png", null}),
      Map.entry("matali-food-express", new String[] {"/projects/matali-food-express.png", null}),
      Map.entry("matali-business-delivery", new String[] {"/projects/matali-business-delivery.png", null}),
      Map.entry("harvest-box", new String[] {"/projects/harvest-box.png", "/projects/harvest-box-cover.png"}),
      Map.entry("harvest-share", new String[] {"/projects/harvest-share.png", null}),
      Map.entry("citi-cab-partner", new String[] {"/projects/citi-cab-partner.png", null}));

  private final ProjectRepository projects;

  public ProjectMediaBackfill(ProjectRepository projects) {
    this.projects = projects;
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    for (Project project : projects.findAll()) {
      String[] media = MEDIA.get(project.getSlug());
      if (media == null) {
        continue;
      }
      boolean changed = false;
      if (blank(project.getIcon()) && media[0] != null) {
        project.setMedia(media[0], project.getCover());
        changed = true;
      }
      if (blank(project.getCover()) && media[1] != null) {
        project.setMedia(project.getIcon(), media[1]);
        changed = true;
      }
      if (changed) {
        projects.save(project);
      }
    }
  }

  private static boolean blank(String value) {
    return value == null || value.isBlank();
  }
}
