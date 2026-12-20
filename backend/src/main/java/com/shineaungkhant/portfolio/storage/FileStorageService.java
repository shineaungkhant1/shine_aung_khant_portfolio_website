package com.shineaungkhant.portfolio.storage;

import java.io.IOException;
import java.nio.file.Path;
import java.util.Locale;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

  private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);
  private static final long MAX_BYTES = 5L * 1024 * 1024;

  private final StoredObjectRepository objects;

  public FileStorageService(StoredObjectRepository objects) {
    this.objects = objects;
  }

  @Transactional
  public StoredFile store(MultipartFile file, UploadKind kind) {
    if (file == null || file.isEmpty()) {
      throw new IllegalArgumentException("Choose a file to upload");
    }
    if (file.getSize() > MAX_BYTES) {
      throw new IllegalArgumentException("File must be 5 MB or smaller");
    }

    byte[] bytes;
    try {
      bytes = file.getBytes();
    } catch (IOException exception) {
      throw new IllegalArgumentException("Could not read the uploaded file");
    }
    if (bytes.length == 0) {
      throw new IllegalArgumentException("Choose a file to upload");
    }
    if (bytes.length > MAX_BYTES) {
      throw new IllegalArgumentException("File must be 5 MB or smaller");
    }

    String contentType = detectContentType(bytes);
    if (contentType == null || !kind.allowsContentType(contentType)) {
      throw new IllegalArgumentException(switch (kind) {
        case PHOTO -> "Profile photo must be a JPG, PNG, or WebP image";
        case RESUME -> "Resume must be a PDF file";
        case CERTIFICATE -> "Certificate must be a PDF, JPG, PNG, or WebP file";
        case PROJECT -> "Project image must be a JPG, PNG, or WebP image";
      });
    }

    String extension = extensionFor(contentType);
    if (!kind.allowsExtension(extension)) {
      throw new IllegalArgumentException("Unsupported file extension");
    }

    String claimed = extensionOf(file.getOriginalFilename());
    if (!claimed.isBlank() && !compatibleExtension(claimed, contentType)) {
      throw new IllegalArgumentException("File extension does not match file contents");
    }

    String filename = UUID.randomUUID().toString().replace("-", "") + "." + extension;
    String id = kind.folder() + "/" + filename;
    objects.save(new StoredObject(id, contentType, bytes));
    return new StoredFile("/uploads/" + id, contentType, bytes.length);
  }

  @Transactional
  public void deleteManaged(String publicPath) {
    String id = managedId(publicPath);
    if (id == null) {
      return;
    }
    try {
      objects.deleteById(id);
    } catch (RuntimeException exception) {
      log.warn("Could not delete managed upload {}", publicPath, exception);
    }
  }

  private static String managedId(String publicPath) {
    if (publicPath == null || publicPath.isBlank()) {
      return null;
    }
    String value = publicPath.trim();
    if (!value.startsWith("/uploads/") || value.contains("..") || value.contains("//")) {
      return null;
    }
    String id = value.substring("/uploads/".length());
    if (!id.matches("[a-z]+/[a-z0-9._-]+")) {
      return null;
    }
    return id;
  }

  public static String detectContentType(byte[] bytes) {
    if (bytes == null || bytes.length < 4) {
      return null;
    }
    if (bytes[0] == (byte) 0xFF && bytes[1] == (byte) 0xD8 && bytes[2] == (byte) 0xFF) {
      return "image/jpeg";
    }
    if (bytes.length >= 8
        && bytes[0] == (byte) 0x89
        && bytes[1] == 0x50
        && bytes[2] == 0x4E
        && bytes[3] == 0x47
        && bytes[4] == 0x0D
        && bytes[5] == 0x0A
        && bytes[6] == 0x1A
        && bytes[7] == 0x0A) {
      return "image/png";
    }
    if (bytes.length >= 12
        && bytes[0] == 'R'
        && bytes[1] == 'I'
        && bytes[2] == 'F'
        && bytes[3] == 'F'
        && bytes[8] == 'W'
        && bytes[9] == 'E'
        && bytes[10] == 'B'
        && bytes[11] == 'P') {
      return "image/webp";
    }
    if (bytes[0] == '%' && bytes[1] == 'P' && bytes[2] == 'D' && bytes[3] == 'F') {
      return "application/pdf";
    }
    return null;
  }

  private static boolean compatibleExtension(String extension, String contentType) {
    String normalized = extension.toLowerCase(Locale.ROOT);
    return switch (contentType) {
      case "image/jpeg" -> normalized.equals("jpg") || normalized.equals("jpeg");
      case "image/png" -> normalized.equals("png");
      case "image/webp" -> normalized.equals("webp");
      case "application/pdf" -> normalized.equals("pdf");
      default -> false;
    };
  }

  private static String extensionFor(String contentType) {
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
