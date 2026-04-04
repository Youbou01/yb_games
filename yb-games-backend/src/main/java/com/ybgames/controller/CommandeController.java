package com.ybgames.controller;

import com.ybgames.dto.CreateCommandeRequest;
import com.ybgames.entities.Client;
import com.ybgames.entities.Commande;
import com.ybgames.entities.enums.StatutCommande;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.repository.ClientRepository;
import com.ybgames.service.CommandeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpSession;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/commandes")
@Tag(name = "Commandes", description = "API de gestion des commandes")
public class CommandeController {

    private final CommandeService commandeService;
    private final ClientRepository clientRepository;

    public CommandeController(CommandeService commandeService, ClientRepository clientRepository) {
        this.commandeService = commandeService;
        this.clientRepository = clientRepository;
    }

    @PostMapping
    @Operation(summary = "Créer une commande", description = "Créer une nouvelle commande pour le client authentifié")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Commande créée avec succès"),
        @ApiResponse(responseCode = "400", description = "Stock insuffisant ou client non trouvé"),
        @ApiResponse(responseCode = "401", description = "Non authentifié")
    })
    public ResponseEntity<Commande> create(@RequestBody CreateCommandeRequest request, HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            throw new BadRequestException("You must be logged in to place an order");
        }

        Client client = clientRepository.findById(userId)
            .orElseThrow(() -> new BadRequestException("Client not found"));

        return ResponseEntity.ok(commandeService.createCommande(client, request));
    }

    @GetMapping
    public ResponseEntity<Page<Commande>> getMyOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            throw new BadRequestException("You must be logged in");
        }
        return ResponseEntity.ok(commandeService.getClientOrders(userId, page, size));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Commande>> getAllOrders() {
        // Spring Security enforces MANAGER role via SecurityConfig
        return ResponseEntity.ok(commandeService.getAllOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Commande> getById(@PathVariable Long id) {
        return ResponseEntity.ok(commandeService.getById(id));
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<Commande> updateStatut(@PathVariable Long id, @RequestParam StatutCommande statut) {
        // Spring Security enforces MANAGER role via SecurityConfig
        return ResponseEntity.ok(commandeService.updateStatut(id, statut));
    }
}
