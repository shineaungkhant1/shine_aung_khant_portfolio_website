package com.shineaungkhant.portfolio.storage;

import java.time.Duration;
import java.util.Locale;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MediaController {

  private final StoredObjectRepository objects;

  public MediaController(StoredObjectRepository objects) {
    this.objects = objects;
  }

  @GetMapping("/uploads/{kind}/{filename}")
  public ResponseEntity<byte[]> get(@PathVariable String kind, @PathVariable String filename) {
    String normalizedKind = kind == null ? "" : kind.trim().toLowerCase(Locale.ROOT);
    String normalizedName = filename == null ? "" : filename.trim().toLowerCase(Locale.ROOT);
    if (!normalizedKind.matches("[a-z]+") || !normalizedName.matches("[a-z0-9._-]+") || normalizedName.contains("..")) {
      return ResponseEntity.notFound().build();
    }
    return objects.findById(normalizedKind + "/" + normalizedName)
        .map(object -> ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(object.getContentType()))
            .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
            .body(object.getData()))
        .orElseGet(() -> ResponseEntity.notFound().build());
  }
}
