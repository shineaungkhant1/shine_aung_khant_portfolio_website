package com.shineaungkhant.portfolio.config;

import com.shineaungkhant.portfolio.audit.AdminAudit;
import com.shineaungkhant.portfolio.storage.FileStorageService;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

  private final AdminAudit audit;
  private final FileStorageService storage;

  public WebConfig(AdminAudit audit, FileStorageService storage) {
    this.audit = audit;
    this.storage = storage;
  }

  @Override
  public void addInterceptors(InterceptorRegistry registry) {
    registry.addInterceptor(new AdminAuditInterceptor(audit));
  }

  @Override
  public void addResourceHandlers(ResourceHandlerRegistry registry) {
    String location = storage.root().toUri().toString();
    if (!location.endsWith("/")) {
      location = location + "/";
    }
    registry.addResourceHandler("/uploads/**").addResourceLocations(location);
  }
}
