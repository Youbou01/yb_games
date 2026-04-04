package com.ybgames.controller;

import com.ybgames.dto.PaymentIntentResponse;
import com.ybgames.dto.PaymentStatusResponse;
import com.ybgames.entities.Commande;
import com.ybgames.entities.enums.Role;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.service.CommandeService;
import com.ybgames.service.PaiementService;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/paiements")
public class PaiementController {

    private final PaiementService paiementService;
    private final CommandeService commandeService;

    @Value("${stripe.webhook-secret}")
    private String webhookSecret;

    public PaiementController(PaiementService paiementService, CommandeService commandeService) {
        this.paiementService = paiementService;
        this.commandeService = commandeService;
    }

    @PostMapping("/create-intent")
    public ResponseEntity<PaymentIntentResponse> createPaymentIntent(@RequestParam Long commandeId, HttpSession session) throws StripeException {
        validateCommandeOwnership(commandeId, session);
        return ResponseEntity.ok(paiementService.createPaymentIntent(commandeId));
    }

    @GetMapping("/verify/{commandeId}")
    public ResponseEntity<PaymentStatusResponse> verifyPayment(@PathVariable Long commandeId, HttpSession session) throws StripeException {
        validateCommandeOwnership(commandeId, session);
        return ResponseEntity.ok(paiementService.verifyPaymentStatus(commandeId));
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody String payload,
                                                  @RequestHeader("Stripe-Signature") String sigHeader) {
        try {
            Event event = Webhook.constructEvent(payload, sigHeader, webhookSecret);

            if ("payment_intent.succeeded".equals(event.getType())) {
                PaymentIntent pi = (PaymentIntent) event.getDataObjectDeserializer()
                    .getObject().orElse(null);
                if (pi != null) {
                    paiementService.handlePaymentSuccess(pi.getId(), pi.getAmount());
                }
            } else if ("payment_intent.payment_failed".equals(event.getType())) {
                PaymentIntent pi = (PaymentIntent) event.getDataObjectDeserializer()
                    .getObject().orElse(null);
                if (pi != null) {
                    paiementService.handlePaymentFailure(pi.getId());
                }
            }

            return ResponseEntity.ok("OK");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Webhook error: " + e.getMessage());
        }
    }

    /**
     * Ensures the logged-in CLIENT owns the order.
     * Managers can access any order (enforced by Spring Security role check).
     */
    private void validateCommandeOwnership(Long commandeId, HttpSession session) {
        Long sessionUserId = (Long) session.getAttribute("userId");
        String role = (String) session.getAttribute("userRole");

        if (sessionUserId == null || role == null) {
            throw new BadRequestException("You must be logged in");
        }

        // Managers can access any order
        if (Role.MANAGER.name().equals(role)) {
            return;
        }

        // Clients can only access their own orders
        Commande commande = commandeService.getById(commandeId);
        Long ownerId = commande.getClient() != null ? commande.getClient().getId() : null;
        if (ownerId == null || !ownerId.equals(sessionUserId)) {
            throw new BadRequestException("Access denied for this order");
        }
    }
}
