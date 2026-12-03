package com.shineaungkhant.portfolio.storage;

import com.shineaungkhant.portfolio.config.UploadProperties;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

  private static final long MAX_BYTES = 5L * 1024 * 1024;

  private final Path root;

  public FileStorageService(UploadProperties properties) throws IOException {
    String configured = properties.dir() == null || properties.dir().isBlank() ? "./data/uploads" : properties.dir();
    root = Path.of(configured).toAbsolutePath().normalize();
    Files.createDirectories(root);
  }

  public Path root() {
    return root;
  }

  public StoredFile store(MultipartFile file, UploadKind kind) {
    if (file == null || file.isEmpty()) {
      throw new IllegalArgumentException("Choose a file to upload");
    }
    if (file.getSize() > MAX_BYTES) {
      throw new IllegalArgumentException("File must be 5 MB or smaller");
    }

    String contentType = normalizeContentType(file);
    if (!kind.allowsContentType(contentType)) {
      throw new IllegalArgumentException(kind == UploadKind.PHOTO
          ? "Profile photo must be a JPG, PNG, or WebP image"
          : "Certificate must be a PDF, JPG, PNG, or WebP file");
    }

    String extension = extensionFor(file.getOriginalFilename(), contentType);
    if (!kind.allowsExtension(extension)) {
      throw new IllegalArgumentException("Unsupported file extension");
    }

    String filename = UUID.randomUUID().toString().replace("-", "") + "." + extension;
    Path folder = root.resolve(kind.folder()).normalize();
    if (!folder.startsWith(root)) {
      throw new IllegalArgumentException("Invalid upload path");
    }

    try {
      Files.createDirectories(folder);
      Path target = folder.resolve(filename).normalize();
      if (!target.startsWith(folder)) {
        throw new IllegalArgumentException("Invalid upload path");
      }
      try (InputStream input = file.getInputStream()) {
        Files.copy(input, target, StandardCopyOption.REPLACE_EXISTING);
      }
    } catch (IOException exception) {
      throw new IllegalStateException("Could not store the uploaded file");
    }

    return new StoredFile("/uploads/" + kind.folder() + "/" + filename, contentType, file.getSize());
  }

  private static String normalizeContentType(MultipartFile file) {
    String contentType = file.getContentType();
    if (contentType == null || contentType.isBlank() || MediaType.APPLICATION_OCTET_STREAM_VALUE.equals(contentType)) {
      return guessFromName(file.getOriginalFilename());
    }
    return contentType.toLowerCase(Locale.ROOT);
  }

  private static String guessFromName(String originalFilename) {
    String extension = extensionOf(originalFilename);
    return switch (extension) {
      case "jpg", "jpeg" -> "image/jpeg";
      case "png" -> "image/png";
      case "webp" -> "image/webp";
      case "pdf" -> "application/pdf";
      default -> "application/octet-stream";
    };
  }

  private static String extensionFor(String originalFilename, String contentType) {
    String fromName = extensionOf(originalFilename);
    if (!fromName.isBlank()) {
      return fromName;
    }
    return switch (contentType) {
      case "image/jpeg" -> "jpg";
      case "image/png" -> "png";
      case "image/webp" -> "webp";
      case "application/pdf" -> "pdf";
      default -> throw new IllegalArgumentException("Unsupported file type");
    };
  }

  private static String extensionOf(String originalFilename) {
    if (originalFilename == null) {
      return "";
    }
    String name = Path.of(originalFilename).getFileName().toString();
    int dot = name.lastIndexOf('.');
    if (dot < 0 || dot == name.length() - 1) {
      return "";
    }
    return name.substring(dot + 1).toLowerCase(Locale.ROOT);
  }
}
