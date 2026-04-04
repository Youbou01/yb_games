package com.ybgames.controller;

import com.ybgames.dto.JeuRequest;
import com.ybgames.entities.Jeu;
import com.ybgames.service.JeuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jeux")
@Tag(name = "Jeux", description = "API de gestion du catalogue de jeux")
public class JeuController {

    private final JeuService jeuService;

    public JeuController(JeuService jeuService) {
        this.jeuService = jeuService;
    }

    @GetMapping
    @Operation(summary = "Rechercher des jeux", description = "Rechercher et filtrer le catalogue de jeux")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Liste de jeux retournée avec succès")
    })
    public ResponseEntity<Page<Jeu>> getAll(
            @Parameter(description = "Terme de recherche") @RequestParam(required = false) String search,
            @Parameter(description = "ID du genre") @RequestParam(required = false) Long genreId,
            @Parameter(description = "ID de la plateforme") @RequestParam(required = false) Long plateformeId,
            @Parameter(description = "Prix minimum") @RequestParam(required = false) Double prixMin,
            @Parameter(description = "Prix maximum") @RequestParam(required = false) Double prixMax,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(jeuService.searchGames(search, genreId, plateformeId, prixMin, prixMax, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Jeu> getById(@PathVariable Long id) {
        return ResponseEntity.ok(jeuService.getById(id));
    }

    @PostMapping
    public ResponseEntity<Jeu> create(@Valid @RequestBody JeuRequest request) {
        return ResponseEntity.ok(jeuService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Jeu> update(@PathVariable Long id, @Valid @RequestBody JeuRequest request) {
        return ResponseEntity.ok(jeuService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jeuService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<Jeu> updateStock(@PathVariable Long id, @RequestParam Integer quantity) {
        return ResponseEntity.ok(jeuService.updateStock(id, quantity));
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<Jeu>> getAlerts() {
        return ResponseEntity.ok(jeuService.getAlertGames());
    }

    @GetMapping("/latest")
    public ResponseEntity<List<Jeu>> getLatest(@RequestParam(defaultValue = "6") int count) {
        return ResponseEntity.ok(jeuService.getLatestGames(count));
    }
}
