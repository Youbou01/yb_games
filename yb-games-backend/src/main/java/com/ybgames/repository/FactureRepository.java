package com.ybgames.repository;

import com.ybgames.entities.Facture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface FactureRepository extends JpaRepository<Facture, Long> {

    @Query("SELECT MAX(CAST(SUBSTRING(f.numero, 5) AS integer)) FROM Facture f")
    Integer findMaxSequenceNumber();
}
