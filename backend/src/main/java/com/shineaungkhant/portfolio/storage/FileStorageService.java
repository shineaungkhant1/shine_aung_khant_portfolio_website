package com.shineaungkhant.portfolio.storage;

import com.shineaungkhant.portfolio.config.UploadProperties;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

  private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);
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

    byte[] header = readHeader(file);
    String contentType = detectContentType(header);
    if (contentType == null || !kind.allowsContentType(contentType)) {
      throw new IllegalArgumentException(switch (kind) {
        case PHOTO -> "Profile photo must be a JPG, PNG, or WebP image";
        case RESUME -> "Resume must be a PDF file";
        case CERTIFICATE -> "Certificate must be a PDF, JPG, PNG, or WebP file";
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

  public void deleteManaged(String publicPath) {
    Path target = resolveManaged(publicPath);
    if (target == null) {
      return;
    }
    try {
      Files.deleteIfExists(target);
    } catch (IOException exception) {
      log.warn("Could not delete managed upload {}", publicPath, exception);
    }
  }

  private Path resolveManaged(String publicPath) {
    if (publicPath == null || publicPath.isBlank()) {
      return null;
    }
    String value = publicPath.trim();
    if (!value.startsWith("/uploads/") || value.contains("..") || value.contains("//")) {
      return null;
    }
    Path target = root.resolve(value.substring("/uploads/".length())).normalize();
    if (!target.startsWith(root) || target.equals(root)) {
      return null;
    }
    return target;
  }

  private static byte[] readHeader(MultipartFile file) {
    try (InputStream input = file.getInputStream()) {
      return input.readNBytes(16);
    } catch (IOException exception) {
      throw new IllegalArgumentException("Could not read the uploaded file");
    }
  }

  public static String detectContentType(byte[] header) {
    if (header == null || header.length < 4) {
      return null;
    }
    if (header[0] == (byte) 0xFF && header[1] == (byte) 0xD8 && header[2] == (byte) 0xFF) {
      return "image/jpeg";
    }
    if (header.length >= 8
        && header[0] == (byte) 0x89
        && header[1] == 0x50
        && header[2] == 0x4E
        && header[3] == 0x47
        && header[4] == 0x0D
        && header[5] == 0x0A
        && header[6] == 0x1A
        && header[7] == 0x0A) {
      return "image/png";
    }
    if (header.length >= 12
        && header[0] == 'R'
        && header[1] == 'I'
        && header[2] == 'F'
        && header[3] == 'F'
        && header[8] == 'W'
        && header[9] == 'E'
        && header[10] == 'B'
        && header[11] == 'P') {
      return "image/webp";
    }
    if (header[0] == '%' && header[1] == 'P' && header[2] == 'D' && header[3] == 'F') {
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
