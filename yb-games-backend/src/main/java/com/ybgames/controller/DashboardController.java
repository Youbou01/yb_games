package com.ybgames.controller;

import com.ybgames.dto.DashboardStats;
import com.ybgames.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getStats(@RequestParam(defaultValue = "monthly") String period) {
        return ResponseEntity.ok(dashboardService.getStats(period));
    }

    @GetMapping("/top-games")
    public ResponseEntity<List<Map<String, Object>>> getTopGames(@RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(dashboardService.getTopSellingGames(limit));
    }
}
