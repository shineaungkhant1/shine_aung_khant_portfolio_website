package com.shineaungkhant.portfolio.security;

import jakarta.validation.constraints.Size;

public record SecurityReportRequest(
    @Size(max = 40) String source,
    @Size(max = 12) String method,
    @Size(max = 500) String path,
    @Size(max = 1000) String query,
    @Size(max = 80) String ip,
    @Size(max = 400) String forwardedFor,
    @Size(max = 500) String userAgent,
    @Size(max = 120) String acceptLanguage,
    @Size(max = 400) String referer,
    @Size(max = 160) String host,
    @Size(max = 200) String originHeader,
    @Size(max = 80) String country,
    @Size(max = 80) String region,
    @Size(max = 80) String city,
    @Size(max = 32) String latitude,
    @Size(max = 32) String longitude,
    @Size(max = 80) String attackType,
    @Size(max = 20) String severity,
    @Size(max = 1000) String detail) {}
