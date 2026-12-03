package com.shineaungkhant.portfolio;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.shineaungkhant.portfolio.storage.FileStorageService;
import org.junit.jupiter.api.Test;

class FileStorageMagicTest {

  @Test
  void detectsCommonUploadSignatures() {
    assertEquals("image/jpeg", FileStorageService.detectContentType(new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x01}));
    assertEquals(
        "image/png",
        FileStorageService.detectContentType(new byte[] {(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A}));
    assertEquals(
        "image/webp",
        FileStorageService.detectContentType(new byte[] {'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P'}));
    assertEquals("application/pdf", FileStorageService.detectContentType(new byte[] {'%', 'P', 'D', 'F', '-'}));
    assertNull(FileStorageService.detectContentType(new byte[] {'<', 'h', 't', 'm', 'l'}));
  }
}
