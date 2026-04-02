package com.ybgames.repository;

import com.ybgames.entities.LigneCommande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface LigneCommandeRepository extends JpaRepository<LigneCommande, LigneCommande.LigneCommandeId> {

    @Query("SELECT lc.jeu.id, lc.jeu.titre, SUM(lc.quantite) as totalSold FROM LigneCommande lc " +
           "WHERE lc.commande.statut = 'PAYEE' GROUP BY lc.jeu.id, lc.jeu.titre ORDER BY totalSold DESC")
    List<Object[]> findTopSellingGames(Pageable pageable);
}
