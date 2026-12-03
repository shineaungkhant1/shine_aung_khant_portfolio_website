package com.shineaungkhant.portfolio.storage;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StoredObjectRepository extends JpaRepository<StoredObject, String> {}
