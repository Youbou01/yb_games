package com.ybgames.service;

import com.ybgames.entities.Commande;
import com.ybgames.entities.Paiement;
import com.ybgames.entities.enums.StatutCommande;
import com.ybgames.entities.enums.StatutPaiement;
import com.ybgames.dto.CheckoutSessionResponse;
import com.ybgames.dto.PaymentIntentResponse;
import com.ybgames.dto.PaymentStatusResponse;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.repository.PaiementRepository;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.model.PaymentIntent;
import com.stripe.param.checkout.SessionCreateParams;
import com.stripe.param.PaymentIntentCreateParams;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Objects;

@Service
public class PaiementService {

    private final PaiementRepository paiementRepository;
    private final CommandeService commandeService;

    @Value("${stripe.secret-key}")
    private String stripeSecretKey;

    @Value("${stripe.checkout.success-url}")
    private String checkoutSuccessUrl;

    @Value("${stripe.checkout.cancel-url}")
    private String checkoutCancelUrl;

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

        if (commande.getStatut() != StatutCommande.EN_ATTENTE) {
            throw new BadRequestException("Order already processed");
        }

        if (commande.getTotal() == null || commande.getTotal() <= 0) {
            throw new BadRequestException("Order total must be greater than zero");
        }

        // Check for existing payment record
        Paiement existingPayment = paiementRepository.findByCommande(commande).orElse(null);
        if (existingPayment != null && existingPayment.getStripePaymentId() != null) {
            PaymentIntent existingIntent = PaymentIntent.retrieve(existingPayment.getStripePaymentId());
            String existingStatus = existingIntent.getStatus();

            // Already paid — block duplicate payment
            if ("succeeded".equals(existingStatus)) {
                if (existingPayment.getStatut() != StatutPaiement.VALIDE) {
                    handlePaymentSuccess(existingPayment.getStripePaymentId(), existingIntent.getAmount());
                }
                throw new BadRequestException("Order already paid");
            }

            // Still in progress — return existing client secret
            if ("requires_payment_method".equals(existingStatus)
                    || "requires_confirmation".equals(existingStatus)
                    || "requires_action".equals(existingStatus)) {
                return new PaymentIntentResponse(existingIntent.getClientSecret(), commandeId, existingIntent.getId());
            }

            // Canceled or terminal state — will create a new intent below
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

        PaymentIntent paymentIntent = PaymentIntent.create(params);

        if (existingPayment == null) {
            Paiement paiement = new Paiement(paymentIntent.getId(), commande.getTotal(), commande);
            paiement.setStatut(StatutPaiement.EN_ATTENTE);
            commande.setPaiement(paiement);
            paiementRepository.save(paiement);
        } else {
            existingPayment.setStripePaymentId(paymentIntent.getId());
            existingPayment.setMontant(commande.getTotal());
            existingPayment.setStatut(StatutPaiement.EN_ATTENTE);
            paiementRepository.save(existingPayment);
        }

        return new PaymentIntentResponse(paymentIntent.getClientSecret(), commandeId, paymentIntent.getId());
    }

    @Transactional
    public CheckoutSessionResponse createCheckoutSession(Long commandeId) throws StripeException {
        Commande commande = commandeService.getById(commandeId);
        if (commande.getStatut() != StatutCommande.EN_ATTENTE) {
            throw new BadRequestException("Order already processed");
        }
        if (commande.getTotal() == null || commande.getTotal() <= 0) {
            throw new BadRequestException("Order total must be greater than zero");
        }

        SessionCreateParams params = SessionCreateParams.builder()
            .setMode(SessionCreateParams.Mode.PAYMENT)
            .setSuccessUrl(checkoutSuccessUrl + "?success=true&orderId=" + commandeId + "&session_id={CHECKOUT_SESSION_ID}")
            .setCancelUrl(checkoutCancelUrl + "?canceled=true&orderId=" + commandeId)
            .addLineItem(
                SessionCreateParams.LineItem.builder()
                    .setQuantity(1L)
                    .setPriceData(
                        SessionCreateParams.LineItem.PriceData.builder()
                            .setCurrency("eur")
                            .setUnitAmount(Math.round(commande.getTotal() * 100))
                            .setProductData(
                                SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                    .setName("Order #" + commandeId)
                                    .build()
                            )
                            .build()
                    )
                    .build()
            )
            .setPaymentIntentData(
                SessionCreateParams.PaymentIntentData.builder()
                    .putMetadata("commande_id", commandeId.toString())
                    .build()
            )
            .build();

        Session session = Session.create(params);
        if (session.getPaymentIntent() != null) {
            syncPaymentIntentForCommande(commandeId, session.getPaymentIntent());
        }
        return new CheckoutSessionResponse(session.getUrl(), session.getId(), commandeId);
    }

    @Transactional
    public PaymentStatusResponse verifyCheckoutSession(String sessionId, Long commandeId) throws StripeException {
        if (sessionId == null || sessionId.trim().isEmpty()) {
            throw new BadRequestException("Checkout session id is required");
        }

        Session session = Session.retrieve(sessionId);
        if (session.getPaymentIntent() == null) {
            throw new BadRequestException("No payment intent linked to checkout session");
        }

        syncPaymentIntentForCommande(commandeId, session.getPaymentIntent());
        PaymentIntent intent = PaymentIntent.retrieve(session.getPaymentIntent());
        return verifyPaymentStatusInternal(commandeId, intent);
    }

    @Transactional
    public void handlePaymentSuccess(String stripePaymentId, Long amountInCents) {
        Paiement paiement = paiementRepository.findByStripePaymentId(stripePaymentId)
            .orElseThrow(() -> new BadRequestException("Payment not found"));

        // Validate payment amount matches order total (cents)
        long expectedCents = Math.round(paiement.getMontant() * 100);
        if (amountInCents != null && amountInCents != expectedCents) {
            throw new BadRequestException("Payment amount mismatch");
        }

        if (paiement.getStatut() != StatutPaiement.VALIDE) {
            paiement.setStatut(StatutPaiement.VALIDE);
            paiementRepository.save(paiement);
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

    @Transactional
    public PaymentStatusResponse verifyPaymentStatus(Long commandeId) throws StripeException {
        Commande commande = commandeService.getById(commandeId);

        Paiement paiement = paiementRepository.findByCommande(commande)
            .orElseThrow(() -> new BadRequestException("Payment not found for order"));

        PaymentIntent paymentIntent = PaymentIntent.retrieve(paiement.getStripePaymentId());
        return verifyPaymentStatusInternal(commandeId, paymentIntent);
    }

    private PaymentStatusResponse verifyPaymentStatusInternal(Long commandeId, PaymentIntent paymentIntent) {
        Commande commande = commandeService.getById(commandeId);
        Paiement paiement = paiementRepository.findByCommande(commande)
            .orElseThrow(() -> new BadRequestException("Payment not found for order"));

        String status = paymentIntent.getStatus();
        String message;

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

        return new PaymentStatusResponse(status, paiement.getStripePaymentId(), commandeId, paiement.getMontant(), message);
    }

    private void syncPaymentIntentForCommande(Long commandeId, String stripePaymentId) {
        Commande commande = commandeService.getById(commandeId);
        Paiement paiement = paiementRepository.findByCommande(commande).orElse(null);

        if (paiement == null) {
            paiement = new Paiement(stripePaymentId, commande.getTotal(), commande);
            paiement.setStatut(StatutPaiement.EN_ATTENTE);
            commande.setPaiement(paiement);
            paiementRepository.save(paiement);
            return;
        }

        if (!Objects.equals(stripePaymentId, paiement.getStripePaymentId())) {
            paiement.setStripePaymentId(stripePaymentId);
            paiement.setMontant(commande.getTotal());
            if (paiement.getStatut() == null) {
                paiement.setStatut(StatutPaiement.EN_ATTENTE);
            }
            paiementRepository.save(paiement);
        }
    }
}
