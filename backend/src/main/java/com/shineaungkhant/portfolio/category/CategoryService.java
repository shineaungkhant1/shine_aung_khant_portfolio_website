package com.shineaungkhant.portfolio.category;

import com.shineaungkhant.portfolio.common.Clean;
import com.shineaungkhant.portfolio.common.NotFoundException;
import com.shineaungkhant.portfolio.project.ProjectRepository;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

  static final List<String> DEFAULTS = List.of("Streaming", "Commerce", "Education", "Delivery");
  private static final Pattern NAME = Pattern.compile("[\\p{L}\\p{N}][\\p{L}\\p{N} &/'\\-]{0,39}");

  private final CategoryRepository categories;
  private final ProjectRepository projects;

  public CategoryService(CategoryRepository categories, ProjectRepository projects) {
    this.categories = categories;
    this.projects = projects;
  }

  @Transactional(readOnly = true)
  public List<CategoryView> list() {
    return categories.findAllByOrderBySortOrderAscIdAsc().stream().map(this::view).toList();
  }

  @Transactional
  public CategoryView create(CategoryRequest request) {
    String name = normalize(request.name());
    if (categories.existsByNameIgnoreCase(name)) {
      throw new IllegalArgumentException("That category already exists");
    }
    Category category = new Category();
    category.setName(name);
    category.setSortOrder(nextSortOrder());
    return view(categories.save(category));
  }

  @Transactional
  public void delete(Long id) {
    Category category = categories.findById(id).orElseThrow(() -> new NotFoundException("Category not found"));
    if (categories.count() <= 1) {
      throw new IllegalArgumentException("Keep at least one category");
    }
    long used = projects.countByCategory(category.getName());
    if (used > 0) {
      throw new IllegalArgumentException(
          used == 1
              ? "Move or delete the project in this category first"
              : "Move or delete the " + used + " projects in this category first");
    }
    categories.delete(category);
  }

  @Transactional(readOnly = true)
  public String requireName(String value) {
    String name = Clean.required(value);
    return categories
        .findByNameIgnoreCase(name)
        .map(Category::getName)
        .orElseThrow(() -> new IllegalArgumentException("Choose an existing category, or add one in Categories"));
  }

  @Transactional
  public void ensureDefaults() {
    for (String name : DEFAULTS) {
      if (!categories.existsByNameIgnoreCase(name)) {
        Category category = new Category();
        category.setName(name);
        category.setSortOrder(nextSortOrder());
        categories.save(category);
      }
    }
  }

  @Transactional
  public void importName(String value) {
    String name = Clean.text(value);
    if (name == null || categories.existsByNameIgnoreCase(name)) {
      return;
    }
    if (name.length() > 40) {
      name = name.substring(0, 40);
    }
    Category category = new Category();
    category.setName(name);
    category.setSortOrder(nextSortOrder());
    categories.save(category);
  }

  private CategoryView view(Category category) {
    return new CategoryView(
        category.getId(), category.getName(), category.getSortOrder(), projects.countByCategory(category.getName()));
  }

  private int nextSortOrder() {
    return categories.findAll().stream().mapToInt(Category::getSortOrder).max().orElse(-1) + 1;
  }

  static String normalize(String value) {
    String name = Clean.required(value).replaceAll("\\s+", " ");
    if (name.isEmpty()) {
      throw new IllegalArgumentException("Enter a category name");
    }
    if (name.equalsIgnoreCase("All")) {
      throw new IllegalArgumentException("All is reserved for the work filter");
    }
    if (name.length() > 40 || !NAME.matcher(name).matches()) {
      throw new IllegalArgumentException("Use letters, numbers, spaces, or & / ' -");
    }
    return name;
  }
}
