package com.ybgames.controller;

import com.ybgames.entities.Plateforme;
import com.ybgames.repository.PlateformeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/plateformes")
public class PlateformeController {

    private final PlateformeRepository plateformeRepository;

    public PlateformeController(PlateformeRepository plateformeRepository) {
        this.plateformeRepository = plateformeRepository;
    }

    @GetMapping
    public ResponseEntity<List<Plateforme>> getAll() {
        return ResponseEntity.ok(plateformeRepository.findAll());
    }
}
