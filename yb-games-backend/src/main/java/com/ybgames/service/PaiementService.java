package com.ybgames.service;

import com.ybgames.entities.Commande;
import com.ybgames.entities.Paiement;
import com.ybgames.entities.enums.StatutCommande;
import com.ybgames.entities.enums.StatutPaiement;
import com.ybgames.dto.PaymentIntentResponse;
import com.ybgames.dto.PaymentStatusResponse;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.repository.PaiementRepository;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.net.RequestOptions;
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

        // Validate order status
        if (commande.getStatut() != StatutCommande.EN_ATTENTE) {
            throw new IllegalStateException("Order already processed");
        }

        if (commande.getTotal() == null || commande.getTotal() <= 0) {
            throw new BadRequestException("Order total must be greater than zero");
        }

        Paiement existingPayment = paiementRepository.findByCommande(commande).orElse(null);
        if (existingPayment != null) {
            PaymentIntent existingIntent = PaymentIntent.retrieve(existingPayment.getStripePaymentId());
            String existingStatus = existingIntent.getStatus();

            if ("succeeded".equals(existingStatus)) {
                if (existingPayment.getStatut() != StatutPaiement.VALIDE) {
                    handlePaymentSuccess(existingPayment.getStripePaymentId(), existingIntent.getAmount());
                }
                throw new IllegalStateException("Order already paid");
            }

            if (!"canceled".equals(existingStatus) && !"requires_payment_method".equals(existingStatus)) {
                return new PaymentIntentResponse(existingIntent.getClientSecret(), stripePublishableKey, commandeId);
            }
        }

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

        // Create RequestOptions with idempotency key to prevent duplicate charges
        RequestOptions requestOptions = RequestOptions.builder()
            .setIdempotencyKey("order_" + commandeId)
            .build();

        PaymentIntent paymentIntent = PaymentIntent.create(params, requestOptions);

        if (existingPayment == null) {
            // Create payment record
            Paiement paiement = new Paiement(paymentIntent.getId(), commande.getTotal(), commande);
            paiement.setStatut(StatutPaiement.EN_ATTENTE);
            commande.setPaiement(paiement);
            paiementRepository.save(paiement);
        } else {
            // Reuse existing payment row and update Stripe reference
            existingPayment.setStripePaymentId(paymentIntent.getId());
            existingPayment.setMontant(commande.getTotal());
            existingPayment.setStatut(StatutPaiement.EN_ATTENTE);
            paiementRepository.save(existingPayment);
        }

        return new PaymentIntentResponse(paymentIntent.getClientSecret(), stripePublishableKey, commandeId);
    }

    @Transactional
    public void handlePaymentSuccess(String stripePaymentId, Long amount) {
        Paiement paiement = paiementRepository.findByStripePaymentId(stripePaymentId)
            .orElseThrow(() -> new BadRequestException("Payment not found"));

        // Validate payment amount matches order total
        long expectedAmount = Math.round(paiement.getMontant() * 100);
        if (amount != null && !amount.equals(expectedAmount)) {
            throw new IllegalStateException("Payment amount mismatch");
        }

        if (paiement.getStatut() != StatutPaiement.VALIDE) {
            paiement.setStatut(StatutPaiement.VALIDE);
            paiementRepository.save(paiement);

            // Validate the order (decrement stock, generate invoice)
            commandeService.validateAndPay(paiement.getCommande().getId());
        }
    }

    @Transactional
    public void handlePaymentFailure(String stripePaymentId) {
        Paiement paiement = paiementRepository.findByStripePaymentId(stripePaymentId)
            .orElseThrow(() -> new BadRequestException("Payment not found"));
        paiement.setStatut(StatutPaiement.ECHOUE);
        paiementRepository.save(paiement);
    }

    /**
     * Verify payment status by checking with Stripe API directly
     * This is an alternative to webhooks - call this from frontend after payment completion
     */
    @Transactional
    public PaymentStatusResponse verifyPaymentStatus(Long commandeId) throws StripeException {
        Commande commande = commandeService.getById(commandeId);

        // Find the payment record for this order
        Paiement paiement = paiementRepository.findByCommande(commande)
            .orElseThrow(() -> new IllegalStateException("Payment not found for order"));

        // Retrieve the latest status from Stripe
        PaymentIntent paymentIntent = PaymentIntent.retrieve(paiement.getStripePaymentId());

        String status = paymentIntent.getStatus();
        String message;

        // Update local payment status based on Stripe status
        switch (status) {
            case "succeeded":
                if (paiement.getStatut() != StatutPaiement.VALIDE) {
                    handlePaymentSuccess(paiement.getStripePaymentId(), paymentIntent.getAmount());
                }
                message = "Payment successful";
                break;
            case "processing":
                message = "Payment is being processed";
                break;
            case "requires_payment_method":
                if (paiement.getStatut() != StatutPaiement.ECHOUE) {
                    handlePaymentFailure(paiement.getStripePaymentId());
                }
                message = "Payment failed - please try again";
                break;
            case "requires_action":
                message = "Payment requires additional action";
                break;
            default:
                message = "Payment status: " + status;
        }

        return new PaymentStatusResponse(
            status,
            paiement.getStripePaymentId(),
            commandeId,
            paiement.getMontant(),
            message
        );
    }
}
