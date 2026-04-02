package com.ybgames.service;

import com.ybgames.entities.Commande;
import com.ybgames.entities.Facture;
import com.ybgames.repository.FactureRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FactureService {

    private final FactureRepository factureRepository;

    public FactureService(FactureRepository factureRepository) {
        this.factureRepository = factureRepository;
    }

    @Transactional
    public Facture generateFacture(Commande commande) {
        String numero = generateNextNumero();
        Facture facture = new Facture(numero, commande.getTotal(), commande);
        return factureRepository.save(facture);
    }

    private synchronized String generateNextNumero() {
        Integer maxSeq = factureRepository.findMaxSequenceNumber();
        int next = (maxSeq != null) ? maxSeq + 1 : 1;
        return String.format("FAC-%06d", next);
    }
}
