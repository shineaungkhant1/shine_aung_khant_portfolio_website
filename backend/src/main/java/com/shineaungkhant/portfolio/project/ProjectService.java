package com.shineaungkhant.portfolio.project;

import com.shineaungkhant.portfolio.category.CategoryService;
import com.shineaungkhant.portfolio.common.AdminAccess;
import com.shineaungkhant.portfolio.common.Clean;
import com.shineaungkhant.portfolio.common.NotFoundException;
import java.util.List;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectService {

  private final ProjectRepository projects;
  private final CategoryService categories;

  public ProjectService(ProjectRepository projects, CategoryService categories) {
    this.projects = projects;
    this.categories = categories;
  }

  @Transactional(readOnly = true)
  public List<Project> list() {
    List<Project> found = AdminAccess.isAdmin()
        ? projects.findAllByOrderBySortOrderAscIdAsc()
        : projects.findAllByActiveTrueOrderBySortOrderAscIdAsc();
    found.forEach(this::loadText);
    return found;
  }

  @Transactional(readOnly = true)
  public Project get(String slug) {
    Project project = projects.findBySlug(slug).orElseThrow(() -> new NotFoundException("Project not found"));
    if (!project.isActive() && !AdminAccess.isAdmin()) {
      throw new NotFoundException("Project not found");
    }
    loadText(project);
    return project;
  }

  @Transactional
  public Project create(ProjectRequest request) {
    Project project = new Project();
    project.apply(withCategory(request), uniqueSlug(Clean.slug(request.slug() == null || request.slug().isBlank() ? request.name() : request.slug()), null));
    project.setSortOrder(nextSortOrder());
    return projects.save(project);
  }

  @Transactional
  public Project update(String slug, ProjectRequest request) {
    Project project = projects.findBySlug(slug).orElseThrow(() -> new NotFoundException("Project not found"));
    loadText(project);
    String nextSlug = Clean.slug(request.slug() == null || request.slug().isBlank() ? request.name() : request.slug());
    project.apply(withCategory(request), uniqueSlug(nextSlug, project.getId()));
    return projects.save(project);
  }

  @Transactional
  public void delete(String slug) {
    Project project = projects.findBySlug(slug).orElseThrow(() -> new NotFoundException("Project not found"));
    projects.delete(project);
  }

  private ProjectRequest withCategory(ProjectRequest request) {
    return new ProjectRequest(
        request.slug(),
        request.name(),
        categories.requireName(request.category()),
        request.org(),
        request.period(),
        request.summary(),
        request.outcome(),
        request.points(),
        request.stack(),
        request.appStore(),
        request.playStore(),
        request.icon(),
        request.cover(),
        request.featured(),
        request.active());
  }

  private void loadText(Project project) {
    Hibernate.initialize(project.getPoints());
    Hibernate.initialize(project.getStack());
  }

  private int nextSortOrder() {
    return projects.findAll().stream().mapToInt(Project::getSortOrder).max().orElse(-1) + 1;
  }

  private String uniqueSlug(String base, Long currentId) {
    String candidate = base;
    int suffix = 2;
    while (conflicts(candidate, currentId)) {
      candidate = base + "-" + suffix;
      suffix += 1;
    }
    return candidate;
  }

  private boolean conflicts(String slug, Long currentId) {
    return projects.findBySlug(slug).filter(existing -> currentId == null || !existing.getId().equals(currentId)).isPresent();
  }
}
