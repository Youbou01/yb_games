package com.ybgames.repository;

import com.ybgames.entities.Commande;
import com.ybgames.entities.enums.StatutCommande;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface CommandeRepository extends JpaRepository<Commande, Long> {

    Page<Commande> findByClientIdOrderByDateCommandeDesc(Long clientId, Pageable pageable);

    List<Commande> findByStatut(StatutCommande statut);

    @Query("SELECT COALESCE(SUM(c.total), 0) FROM Commande c WHERE c.statut = 'PAYEE' AND c.dateCommande >= :from AND c.dateCommande <= :to")
    Double calculateRevenue(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT COUNT(c) FROM Commande c WHERE c.statut = 'PAYEE' AND c.dateCommande >= :from AND c.dateCommande <= :to")
    Long countPaidOrders(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT COALESCE(SUM(lc.quantite), 0) FROM Commande c JOIN c.lignesCommande lc WHERE c.statut = 'PAYEE' AND c.dateCommande >= :from AND c.dateCommande <= :to")
    Long countGamesSold(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);
}
