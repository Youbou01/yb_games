package com.ybgames.controller;

import com.ybgames.dto.CreateCommandeRequest;
import com.ybgames.entities.Client;
import com.ybgames.entities.Commande;
import com.ybgames.entities.enums.StatutCommande;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.repository.ClientRepository;
import com.ybgames.service.CommandeService;
import jakarta.servlet.http.HttpSession;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/commandes")
public class CommandeController {

    private final CommandeService commandeService;
    private final ClientRepository clientRepository;

    public CommandeController(CommandeService commandeService, ClientRepository clientRepository) {
        this.commandeService = commandeService;
        this.clientRepository = clientRepository;
    }

    @PostMapping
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
    public ResponseEntity<List<Commande>> getAllOrders(HttpSession session) {
        String role = (String) session.getAttribute("userRole");
        if (!"MANAGER".equals(role)) {
            throw new BadRequestException("Manager access required");
        }
        return ResponseEntity.ok(commandeService.getAllOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Commande> getById(@PathVariable Long id) {
        return ResponseEntity.ok(commandeService.getById(id));
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<Commande> updateStatut(@PathVariable Long id, @RequestParam StatutCommande statut, HttpSession session) {
        String role = (String) session.getAttribute("userRole");
        if (!"MANAGER".equals(role)) {
            throw new BadRequestException("Manager access required");
        }
        return ResponseEntity.ok(commandeService.updateStatut(id, statut));
    }
}
