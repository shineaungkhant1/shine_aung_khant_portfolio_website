package com.shineaungkhant.portfolio.certification;

import com.shineaungkhant.portfolio.common.AdminAccess;
import com.shineaungkhant.portfolio.common.NotFoundException;
import com.shineaungkhant.portfolio.storage.FileStorageService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CertificationService {

  private final CertificationRepository certifications;
  private final FileStorageService storage;

  public CertificationService(CertificationRepository certifications, FileStorageService storage) {
    this.certifications = certifications;
    this.storage = storage;
  }

  @Transactional(readOnly = true)
  public List<Certification> list() {
    return AdminAccess.isAdmin()
        ? certifications.findAllByOrderBySortOrderAscIdAsc()
        : certifications.findAllByActiveTrueOrderBySortOrderAscIdAsc();
  }

  @Transactional
  public Certification create(CertificationRequest request) {
    Certification certification = new Certification();
    certification.apply(request);
    certification.setSortOrder(certifications.findAll().stream().mapToInt(Certification::getSortOrder).max().orElse(-1) + 1);
    return certifications.save(certification);
  }

  @Transactional
  public Certification update(Long id, CertificationRequest request) {
    Certification certification = certifications.findById(id).orElseThrow(() -> new NotFoundException("Certification not found"));
    String previousHref = certification.getHref();
    certification.apply(request);
    Certification saved = certifications.save(certification);
    if (previousHref != null && !previousHref.equals(saved.getHref())) {
      storage.deleteManaged(previousHref);
    }
    return saved;
  }

  @Transactional
  public void delete(Long id) {
    Certification certification = certifications.findById(id).orElseThrow(() -> new NotFoundException("Certification not found"));
    String href = certification.getHref();
    certifications.delete(certification);
    storage.deleteManaged(href);
  }
}
