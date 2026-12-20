package com.shineaungkhant.portfolio.security;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "security_events")
public class SecurityEvent {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private Instant occurredAt;

  @Column(nullable = false, length = 80)
  private String attackType;

  @Column(nullable = false, length = 20)
  private String severity;

  @Column(length = 12)
  private String method;

  @Column(length = 500)
  private String path;

  @Column(length = 1000)
  private String query;

  private Integer status;

  @Column(length = 80)
  private String ip;

  @Column(length = 400)
  private String forwardedFor;

  @Column(length = 80)
  private String country;

  @Column(length = 80)
  private String region;

  @Column(length = 80)
  private String city;

  private Double latitude;

  private Double longitude;

  @Column(length = 160)
  private String isp;

  @Column(length = 160)
  private String org;

  @Column(length = 200)
  private String locationLabel;

  @Column(length = 500)
  private String userAgent;

  @Column(length = 40)
  private String deviceType;

  @Column(length = 80)
  private String deviceOs;

  @Column(length = 80)
  private String browser;

  @Column(length = 80)
  private String deviceFingerprint;

  @Column(length = 128)
  private String deviceId;

  @Column(length = 120)
  private String attemptedUsername;

  @Column(length = 120)
  private String acceptLanguage;

  @Column(length = 400)
  private String referer;

  @Column(length = 160)
  private String host;

  @Column(length = 200)
  private String originHeader;

  @Column(length = 40)
  private String source;

  @Column(length = 1000)
  private String detail;

  public Long getId() {
    return id;
  }

  public Instant getOccurredAt() {
    return occurredAt;
  }

  public void setOccurredAt(Instant occurredAt) {
    this.occurredAt = occurredAt;
  }

  public String getAttackType() {
    return attackType;
  }

  public void setAttackType(String attackType) {
    this.attackType = attackType;
  }

  public String getSeverity() {
    return severity;
  }

  public void setSeverity(String severity) {
    this.severity = severity;
  }

  public String getMethod() {
    return method;
  }

  public void setMethod(String method) {
    this.method = method;
  }

  public String getPath() {
    return path;
  }

  public void setPath(String path) {
    this.path = path;
  }

  public String getQuery() {
    return query;
  }

  public void setQuery(String query) {
    this.query = query;
  }

  public Integer getStatus() {
    return status;
  }

  public void setStatus(Integer status) {
    this.status = status;
  }

  public String getIp() {
    return ip;
  }

  public void setIp(String ip) {
    this.ip = ip;
  }

  public String getForwardedFor() {
    return forwardedFor;
  }

  public void setForwardedFor(String forwardedFor) {
    this.forwardedFor = forwardedFor;
  }

  public String getCountry() {
    return country;
  }

  public void setCountry(String country) {
    this.country = country;
  }

  public String getRegion() {
    return region;
  }

  public void setRegion(String region) {
    this.region = region;
  }

  public String getCity() {
    return city;
  }

  public void setCity(String city) {
    this.city = city;
  }

  public Double getLatitude() {
    return latitude;
  }

  public void setLatitude(Double latitude) {
    this.latitude = latitude;
  }

  public Double getLongitude() {
    return longitude;
  }

  public void setLongitude(Double longitude) {
    this.longitude = longitude;
  }

  public String getIsp() {
    return isp;
  }

  public void setIsp(String isp) {
    this.isp = isp;
  }

  public String getOrg() {
    return org;
  }

  public void setOrg(String org) {
    this.org = org;
  }

  public String getLocationLabel() {
    return locationLabel;
  }

  public void setLocationLabel(String locationLabel) {
    this.locationLabel = locationLabel;
  }

  public String getUserAgent() {
    return userAgent;
  }

  public void setUserAgent(String userAgent) {
    this.userAgent = userAgent;
  }

  public String getDeviceType() {
    return deviceType;
  }

  public void setDeviceType(String deviceType) {
    this.deviceType = deviceType;
  }

  public String getDeviceOs() {
    return deviceOs;
  }

  public void setDeviceOs(String deviceOs) {
    this.deviceOs = deviceOs;
  }

  public String getBrowser() {
    return browser;
  }

  public void setBrowser(String browser) {
    this.browser = browser;
  }

  public String getDeviceFingerprint() {
    return deviceFingerprint;
  }

  public void setDeviceFingerprint(String deviceFingerprint) {
    this.deviceFingerprint = deviceFingerprint;
  }

  public String getDeviceId() {
    return deviceId;
  }

  public void setDeviceId(String deviceId) {
    this.deviceId = deviceId;
  }

  public String getAttemptedUsername() {
    return attemptedUsername;
  }

  public void setAttemptedUsername(String attemptedUsername) {
    this.attemptedUsername = attemptedUsername;
  }

  public String getAcceptLanguage() {
    return acceptLanguage;
  }

  public void setAcceptLanguage(String acceptLanguage) {
    this.acceptLanguage = acceptLanguage;
  }

  public String getReferer() {
    return referer;
  }

  public void setReferer(String referer) {
    this.referer = referer;
  }

  public String getHost() {
    return host;
  }

  public void setHost(String host) {
    this.host = host;
  }

  public String getOriginHeader() {
    return originHeader;
  }

  public void setOriginHeader(String originHeader) {
    this.originHeader = originHeader;
  }

  public String getSource() {
    return source;
  }

  public void setSource(String source) {
    this.source = source;
  }

  public String getDetail() {
    return detail;
  }

  public void setDetail(String detail) {
    this.detail = detail;
  }
}
