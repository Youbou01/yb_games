package com.ybgames.controller;

import com.ybgames.dto.JeuRequest;
import com.ybgames.entities.Jeu;
import com.ybgames.service.JeuService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jeux")
public class JeuController {

    private final JeuService jeuService;

    public JeuController(JeuService jeuService) {
        this.jeuService = jeuService;
    }

    @GetMapping
    public ResponseEntity<Page<Jeu>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long genreId,
            @RequestParam(required = false) Long plateformeId,
            @RequestParam(required = false) Double prixMin,
            @RequestParam(required = false) Double prixMax,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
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
