package com.ybgames.service;

import com.ybgames.dto.DashboardStats;
import com.ybgames.entities.Jeu;
import com.ybgames.repository.ClientRepository;
import com.ybgames.repository.CommandeRepository;
import com.ybgames.repository.JeuRepository;
import com.ybgames.repository.LigneCommandeRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
public class DashboardService {

    private final CommandeRepository commandeRepository;
    private final JeuRepository jeuRepository;
    private final LigneCommandeRepository ligneCommandeRepository;
    private final ClientRepository clientRepository;

    public DashboardService(CommandeRepository commandeRepository, JeuRepository jeuRepository,
                            LigneCommandeRepository ligneCommandeRepository, ClientRepository clientRepository) {
        this.commandeRepository = commandeRepository;
        this.jeuRepository = jeuRepository;
        this.ligneCommandeRepository = ligneCommandeRepository;
        this.clientRepository = clientRepository;
    }

    public DashboardStats getStats(String period) {
        LocalDateTime from;
        LocalDateTime to = LocalDateTime.now();

        switch (period != null ? period.toLowerCase() : "monthly") {
            case "daily":
                from = LocalDate.now().atStartOfDay();
                break;
            case "annual":
                from = LocalDate.now().withDayOfYear(1).atStartOfDay();
                break;
            case "monthly":
            default:
                from = LocalDate.now().withDayOfMonth(1).atStartOfDay();
                break;
        }

        Double revenue = commandeRepository.calculateRevenue(from, to);
        Long orders = commandeRepository.countPaidOrders(from, to);
        Long gamesSold = commandeRepository.countGamesSold(from, to);
        Long totalClients = clientRepository.count();
        Long alertGames = (long) jeuRepository.findByEnAlerteTrue().size();

        return new DashboardStats(revenue, orders, gamesSold, totalClients, alertGames);
    }

    public List<Map<String, Object>> getTopSellingGames(int limit) {
        List<Object[]> results = ligneCommandeRepository.findTopSellingGames(PageRequest.of(0, limit));
        List<Map<String, Object>> topGames = new ArrayList<>();

        for (Object[] row : results) {
            Map<String, Object> game = new HashMap<>();
            game.put("jeuId", row[0]);
            game.put("titre", row[1]);
            game.put("totalSold", row[2]);
            topGames.add(game);
        }

        return topGames;
    }

    public List<Jeu> getAlertGames() {
        return jeuRepository.findByEnAlerteTrue();
    }

    public List<Jeu> getLatestGames(int count) {
        return jeuRepository.findLatestGames(PageRequest.of(0, count));
    }
}
