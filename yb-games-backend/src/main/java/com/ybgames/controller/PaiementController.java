package com.ybgames.controller;

import com.ybgames.dto.PaymentIntentResponse;
import com.ybgames.dto.PaymentStatusResponse;
import com.ybgames.dto.CheckoutSessionResponse;
import com.ybgames.entities.Commande;
import com.ybgames.entities.enums.Role;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.service.CommandeService;
import com.ybgames.service.PaiementService;
import com.stripe.exception.StripeException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/paiements")
@Tag(name = "Paiements", description = "API de gestion des paiements Stripe")
public class PaiementController {

    private final PaiementService paiementService;
    private final CommandeService commandeService;

    public PaiementController(PaiementService paiementService, CommandeService commandeService) {
        this.paiementService = paiementService;
        this.commandeService = commandeService;
    }

    @PostMapping("/create-intent")
    @Operation(summary = "Créer un PaymentIntent Stripe", description = "Crée un PaymentIntent Stripe pour une commande donnée")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "PaymentIntent créé avec succès"),
        @ApiResponse(responseCode = "400", description = "Commande invalide ou déjà payée"),
        @ApiResponse(responseCode = "401", description = "Non authentifié")
    })
    public ResponseEntity<PaymentIntentResponse> createPaymentIntent(
            @Parameter(description = "ID de la commande") @RequestParam Long commandeId,
            HttpSession session) throws StripeException {
        validateCommandeOwnership(commandeId, session);
        return ResponseEntity.ok(paiementService.createPaymentIntent(commandeId));
    }

    @PostMapping("/create-checkout-session")
    @Operation(summary = "Créer une session Stripe Checkout", description = "Crée une session Stripe Checkout et retourne l'URL de redirection")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Session checkout créée avec succès"),
        @ApiResponse(responseCode = "400", description = "Commande invalide ou déjà payée"),
        @ApiResponse(responseCode = "401", description = "Non authentifié")
    })
    public ResponseEntity<CheckoutSessionResponse> createCheckoutSession(
            @Parameter(description = "ID de la commande") @RequestParam Long commandeId,
            HttpSession session) throws StripeException {
        validateCommandeOwnership(commandeId, session);
        return ResponseEntity.ok(paiementService.createCheckoutSession(commandeId));
    }

    @GetMapping("/verify/{commandeId}")
    @Operation(summary = "Vérifier le statut du paiement", description = "Vérifie le statut d'un paiement auprès de Stripe")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Statut récupéré avec succès"),
        @ApiResponse(responseCode = "400", description = "Paiement non trouvé"),
        @ApiResponse(responseCode = "401", description = "Non authentifié")
    })
    public ResponseEntity<PaymentStatusResponse> verifyPayment(
            @Parameter(description = "ID de la commande") @PathVariable Long commandeId,
            HttpSession session) throws StripeException {
        validateCommandeOwnership(commandeId, session);
        return ResponseEntity.ok(paiementService.verifyPaymentStatus(commandeId));
    }

    @GetMapping("/verify-checkout-session")
    @Operation(summary = "Vérifier une session Stripe Checkout", description = "Vérifie le paiement à partir de l'ID de session Stripe Checkout")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Session vérifiée avec succès"),
        @ApiResponse(responseCode = "400", description = "Session invalide"),
        @ApiResponse(responseCode = "401", description = "Non authentifié")
    })
    public ResponseEntity<PaymentStatusResponse> verifyCheckoutSession(
            @RequestParam Long commandeId,
            @RequestParam String sessionId,
            HttpSession session) throws StripeException {
        validateCommandeOwnership(commandeId, session);
        return ResponseEntity.ok(paiementService.verifyCheckoutSession(sessionId, commandeId));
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
