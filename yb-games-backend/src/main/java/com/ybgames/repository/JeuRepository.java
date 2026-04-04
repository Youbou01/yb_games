package com.ybgames.repository;

import com.ybgames.entities.Jeu;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface JeuRepository extends JpaRepository<Jeu, Long>, JpaSpecificationExecutor<Jeu> {

    List<Jeu> findByEnAlerteTrue();

    long countByEnAlerteTrue();

    @Query("SELECT j FROM Jeu j ORDER BY j.dateDeParution DESC")
    List<Jeu> findLatestGames(Pageable pageable);

    Page<Jeu> findByTitreContainingIgnoreCase(String titre, Pageable pageable);
}
