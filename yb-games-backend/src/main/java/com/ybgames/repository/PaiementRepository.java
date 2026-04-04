package com.ybgames.repository;

import com.ybgames.entities.Commande;
import com.ybgames.entities.Paiement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PaiementRepository extends JpaRepository<Paiement, Long> {
    Optional<Paiement> findByStripePaymentId(String stripePaymentId);
    Optional<Paiement> findByCommande(Commande commande);
}
