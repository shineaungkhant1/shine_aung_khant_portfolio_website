package com.shineaungkhant.portfolio.storage;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

  private final FileStorageService storage;

  public UploadController(FileStorageService storage) {
    this.storage = storage;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public StoredFile upload(
      @RequestParam("file") MultipartFile file,
      @RequestParam(value = "kind", defaultValue = "photo") String kind) {
    return storage.store(file, UploadKind.from(kind));
  }
}
