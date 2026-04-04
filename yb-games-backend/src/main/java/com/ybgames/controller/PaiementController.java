package com.ybgames.controller;

import com.ybgames.dto.PaymentIntentResponse;
import com.ybgames.dto.PaymentStatusResponse;
import com.ybgames.service.PaiementService;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/paiements")
public class PaiementController {

    private final PaiementService paiementService;

    @Value("${stripe.webhook-secret}")
    private String webhookSecret;

    public PaiementController(PaiementService paiementService) {
        this.paiementService = paiementService;
    }

    @PostMapping("/create-intent")
    public ResponseEntity<PaymentIntentResponse> createPaymentIntent(@RequestParam Long commandeId) throws StripeException {
        return ResponseEntity.ok(paiementService.createPaymentIntent(commandeId));
    }

    /**
     * Check payment status without webhook (alternative to webhook)
     * Call this from frontend after payment completion to verify status
     */
    @GetMapping("/verify/{commandeId}")
    public ResponseEntity<PaymentStatusResponse> verifyPayment(@PathVariable Long commandeId) throws StripeException {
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
}
