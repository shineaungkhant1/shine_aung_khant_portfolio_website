package com.shineaungkhant.portfolio.seed;

import com.shineaungkhant.portfolio.category.CategoryService;
import com.shineaungkhant.portfolio.project.Project;
import com.shineaungkhant.portfolio.project.ProjectRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(5)
public class CategorySeeder implements ApplicationRunner {

  private final CategoryService categories;
  private final ProjectRepository projects;

  public CategorySeeder(CategoryService categories, ProjectRepository projects) {
    this.categories = categories;
    this.projects = projects;
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    categories.ensureDefaults();
    for (Project project : projects.findAll()) {
      categories.importName(project.getCategory());
    }
  }
}
