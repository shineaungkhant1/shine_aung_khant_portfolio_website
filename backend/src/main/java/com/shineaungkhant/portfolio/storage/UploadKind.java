package com.shineaungkhant.portfolio.storage;

import java.util.Locale;
import java.util.Set;

public enum UploadKind {
  PHOTO(Set.of("image/jpeg", "image/png", "image/webp"), Set.of("jpg", "jpeg", "png", "webp")),
  CERTIFICATE(
      Set.of("application/pdf", "image/jpeg", "image/png", "image/webp"),
      Set.of("pdf", "jpg", "jpeg", "png", "webp")),
  RESUME(Set.of("application/pdf"), Set.of("pdf")),
  PROJECT(Set.of("image/jpeg", "image/png", "image/webp"), Set.of("jpg", "jpeg", "png", "webp"));

  private final Set<String> contentTypes;
  private final Set<String> extensions;

  UploadKind(Set<String> contentTypes, Set<String> extensions) {
    this.contentTypes = contentTypes;
    this.extensions = extensions;
  }

  public boolean allowsContentType(String contentType) {
    return contentType != null && contentTypes.contains(contentType.toLowerCase(Locale.ROOT));
  }

  public boolean allowsExtension(String extension) {
    return extension != null && extensions.contains(extension.toLowerCase(Locale.ROOT));
  }

  public String folder() {
    return name().toLowerCase(Locale.ROOT);
  }

  public static UploadKind from(String value) {
    if (value == null || value.isBlank()) {
      return PHOTO;
    }
    try {
      return UploadKind.valueOf(value.trim().toUpperCase(Locale.ROOT));
    } catch (IllegalArgumentException exception) {
      throw new IllegalArgumentException("Upload kind must be photo, certificate, resume, or project");
    }
  }
}
