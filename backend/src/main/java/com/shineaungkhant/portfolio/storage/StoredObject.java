package com.shineaungkhant.portfolio.storage;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "stored_objects")
public class StoredObject {

  @Id
  @Column(length = 220)
  private String id;

  @Column(name = "content_type", nullable = false, length = 120)
  private String contentType;

  @Column(name = "size_bytes", nullable = false)
  private long sizeBytes;

  @Lob
  @JdbcTypeCode(SqlTypes.VARBINARY)
  @Column(nullable = false)
  private byte[] data;

  protected StoredObject() {}

  public StoredObject(String id, String contentType, byte[] data) {
    this.id = id;
    this.contentType = contentType;
    this.data = data;
    this.sizeBytes = data == null ? 0 : data.length;
  }

  public String getId() {
    return id;
  }

  public String getContentType() {
    return contentType;
  }

  public long getSizeBytes() {
    return sizeBytes;
  }

  public byte[] getData() {
    return data;
  }
}
