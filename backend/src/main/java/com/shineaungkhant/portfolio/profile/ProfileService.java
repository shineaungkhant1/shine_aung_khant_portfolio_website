package com.shineaungkhant.portfolio.profile;

import com.shineaungkhant.portfolio.common.NotFoundException;
import com.shineaungkhant.portfolio.storage.FileStorageService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

  private final ProfileRepository profiles;
  private final FileStorageService storage;

  public ProfileService(ProfileRepository profiles, FileStorageService storage) {
    this.profiles = profiles;
    this.storage = storage;
  }

  @Transactional(readOnly = true)
  public Profile get() {
    return profiles.findAll().stream().findFirst().orElseThrow(() -> new NotFoundException("Profile not found"));
  }

  @Transactional
  public Profile save(ProfileRequest request) {
    Profile profile = profiles.findAll().stream().findFirst().orElseGet(Profile::new);
    String previousPhoto = profile.getPhoto();
    String previousResume = profile.getResume();
    profile.apply(request);
    Profile saved = profiles.save(profile);
    if (previousPhoto != null && !previousPhoto.equals(saved.getPhoto())) {
      storage.deleteManaged(previousPhoto);
    }
    if (previousResume != null && !previousResume.equals(saved.getResume())) {
      storage.deleteManaged(previousResume);
    }
    return saved;
  }
}
