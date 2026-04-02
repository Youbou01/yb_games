package com.ybgames.service;

import com.ybgames.dto.CreateCommandeRequest;
import com.ybgames.entities.*;
import com.ybgames.entities.enums.StatutCommande;
import com.ybgames.exceptions.*;
import com.ybgames.repository.CommandeRepository;
import com.ybgames.repository.JeuRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommandeService {

    private final CommandeRepository commandeRepository;
    private final JeuRepository jeuRepository;
    private final FactureService factureService;

    public CommandeService(CommandeRepository commandeRepository, JeuRepository jeuRepository, FactureService factureService) {
        this.commandeRepository = commandeRepository;
        this.jeuRepository = jeuRepository;
        this.factureService = factureService;
    }

    @Transactional
    public Commande createCommande(Client client, CreateCommandeRequest request) {
        Commande commande = new Commande();
        commande.setClient(client);
        commande.setDateCommande(LocalDateTime.now());
        commande.setStatut(StatutCommande.EN_ATTENTE);

        // Save first to get the ID for composite keys
        commande = commandeRepository.save(commande);

        double total = 0.0;

        for (CreateCommandeRequest.CartItemDto item : request.getItems()) {
            Jeu jeu = jeuRepository.findById(item.getJeuId())
                .orElseThrow(() -> new ResourceNotFoundException("Jeu not found: " + item.getJeuId()));

            if (jeu.getQuantiteEnStock() < item.getQuantite()) {
                throw new InsufficientStockException(
                    "Insufficient stock for '" + jeu.getTitre() + "': available=" + jeu.getQuantiteEnStock() + ", requested=" + item.getQuantite());
            }

            LigneCommande ligne = new LigneCommande();
            ligne.setCommande(commande);
            ligne.setJeu(jeu);
            ligne.setQuantite(item.getQuantite());
            ligne.setPrixUnitaire(jeu.getPrix());
            ligne.setId(new LigneCommande.LigneCommandeId(commande.getId(), jeu.getId()));

            commande.getLignesCommande().add(ligne);
            total += jeu.getPrix() * item.getQuantite();
        }

        commande.setTotal(total);
        return commandeRepository.save(commande);
    }

    @Transactional
    public Commande validateAndPay(Long commandeId) {
        Commande commande = getById(commandeId);

        if (commande.getStatut() != StatutCommande.EN_ATTENTE) {
            throw new ImmutableOrderException("Only EN_ATTENTE orders can be validated");
        }

        // Decrement stock
        for (LigneCommande ligne : commande.getLignesCommande()) {
            Jeu jeu = ligne.getJeu();
            int newStock = jeu.getQuantiteEnStock() - ligne.getQuantite();
            if (newStock < 0) {
                throw new InsufficientStockException("Insufficient stock for: " + jeu.getTitre());
            }
            jeu.setQuantiteEnStock(newStock);
            jeuRepository.save(jeu);
        }

        commande.setStatut(StatutCommande.PAYEE);

        // Generate invoice
        Facture facture = factureService.generateFacture(commande);
        commande.setFacture(facture);

        return commandeRepository.save(commande);
    }

    @Transactional
    public Commande updateStatut(Long commandeId, StatutCommande newStatut) {
        Commande commande = getById(commandeId);

        if (commande.getStatut() == StatutCommande.PAYEE && newStatut != StatutCommande.RETOURNEE) {
            throw new ImmutableOrderException("Paid orders can only be changed to RETOURNEE");
        }

        commande.setStatut(newStatut);
        return commandeRepository.save(commande);
    }

    public Commande getById(Long id) {
        return commandeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Commande not found: " + id));
    }

    public Page<Commande> getClientOrders(Long clientId, int page, int size) {
        return commandeRepository.findByClientIdOrderByDateCommandeDesc(
            clientId, PageRequest.of(page, size));
    }

    public List<Commande> getAllOrders() {
        return commandeRepository.findAll(Sort.by(Sort.Direction.DESC, "dateCommande"));
    }
}
