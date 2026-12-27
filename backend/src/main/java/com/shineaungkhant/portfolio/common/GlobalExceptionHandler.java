package com.shineaungkhant.portfolio.common;

import com.shineaungkhant.portfolio.auth.AuthRejectedException;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  @ExceptionHandler(AuthRejectedException.class)
  ResponseEntity<Map<String, String>> unauthorized(AuthRejectedException exception) {
    return ResponseEntity.status(401).body(Map.of("error", exception.getMessage()));
  }

  @ExceptionHandler(NotFoundException.class)
  ResponseEntity<Map<String, String>> notFound(NotFoundException exception) {
    return ResponseEntity.status(404).body(Map.of("error", exception.getMessage()));
  }

  @ExceptionHandler(IllegalArgumentException.class)
  ResponseEntity<Map<String, String>> badRequest(IllegalArgumentException exception) {
    return ResponseEntity.badRequest().body(Map.of("error", exception.getMessage()));
  }

  @ExceptionHandler(IllegalStateException.class)
  ResponseEntity<Map<String, String>> conflictState() {
    return ResponseEntity.status(500).body(Map.of("error", "The request could not be completed"));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<Map<String, String>> invalid(MethodArgumentNotValidException exception) {
    String message = exception.getBindingResult().getFieldErrors().stream()
        .findFirst()
        .map(error -> error.getField() + " " + error.getDefaultMessage())
        .orElse("Invalid request");
    return ResponseEntity.badRequest().body(Map.of("error", message));
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ResponseEntity<Map<String, String>> conflict(DataIntegrityViolationException exception) {
    String detail = String.valueOf(exception.getMostSpecificCause().getMessage()).toLowerCase();
    log.warn("Save rejected by the database: {}", exception.getMostSpecificCause().getMessage());
    if (detail.contains("too long") || detail.contains("value too long") || detail.contains("character varying")) {
      return ResponseEntity.badRequest().body(Map.of("error", "One of the fields is too long to save"));
    }
    if (detail.contains("duplicate") || detail.contains("unique") || detail.contains("already exists")) {
      return ResponseEntity.status(409).body(Map.of("error", "That value is already in use"));
    }
    return ResponseEntity.status(409).body(Map.of("error", "Could not save that change"));
  }
}
