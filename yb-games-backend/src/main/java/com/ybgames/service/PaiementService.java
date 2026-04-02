package com.ybgames.service;

import com.ybgames.entities.Commande;
import com.ybgames.entities.Paiement;
import com.ybgames.entities.enums.StatutPaiement;
import com.ybgames.dto.PaymentIntentResponse;
import com.ybgames.repository.PaiementRepository;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaiementService {

    private final PaiementRepository paiementRepository;
    private final CommandeService commandeService;

    @Value("${stripe.secret-key}")
    private String stripeSecretKey;

    @Value("${stripe.publishable-key}")
    private String stripePublishableKey;

    public PaiementService(PaiementRepository paiementRepository, CommandeService commandeService) {
        this.paiementRepository = paiementRepository;
        this.commandeService = commandeService;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    @Transactional
    public PaymentIntentResponse createPaymentIntent(Long commandeId) throws StripeException {
        Commande commande = commandeService.getById(commandeId);

        // Amount in cents
        long amountInCents = Math.round(commande.getTotal() * 100);

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
            .setAmount(amountInCents)
            .setCurrency("eur")
            .putMetadata("commande_id", commandeId.toString())
            .setAutomaticPaymentMethods(
                PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                    .setEnabled(true)
                    .build()
            )
            .build();

        PaymentIntent paymentIntent = PaymentIntent.create(params);

        // Create payment record
        Paiement paiement = new Paiement(paymentIntent.getId(), commande.getTotal(), commande);
        paiement.setStatut(StatutPaiement.EN_ATTENTE);
        paiementRepository.save(paiement);

        return new PaymentIntentResponse(paymentIntent.getClientSecret(), stripePublishableKey, commandeId);
    }

    @Transactional
    public void handlePaymentSuccess(String stripePaymentId) {
        paiementRepository.findByStripePaymentId(stripePaymentId).ifPresent(paiement -> {
            paiement.setStatut(StatutPaiement.VALIDE);
            paiementRepository.save(paiement);

            // Validate the order (decrement stock, generate invoice)
            commandeService.validateAndPay(paiement.getCommande().getId());
        });
    }

    @Transactional
    public void handlePaymentFailure(String stripePaymentId) {
        paiementRepository.findByStripePaymentId(stripePaymentId).ifPresent(paiement -> {
            paiement.setStatut(StatutPaiement.ECHOUE);
            paiementRepository.save(paiement);
        });
    }
}
