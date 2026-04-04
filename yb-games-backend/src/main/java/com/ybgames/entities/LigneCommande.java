package com.ybgames.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Objects;

@Entity
@Table(name = "lignes_commande")
public class LigneCommande {

    @EmbeddedId
    private LigneCommandeId id = new LigneCommandeId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("commandeId")
    @JoinColumn(name = "commande_id")
    @JsonIgnore
    private Commande commande;

    @ManyToOne(fetch = FetchType.EAGER)
    @MapsId("jeuId")
    @JoinColumn(name = "jeu_id")
    private Jeu jeu;

    @Column(nullable = false)
    private Integer quantite;

    @Column(nullable = false)
    private Double prixUnitaire;

    public LigneCommande() {}

    public LigneCommande(Commande commande, Jeu jeu, Integer quantite, Double prixUnitaire) {
        this.commande = commande;
        this.jeu = jeu;
        this.quantite = quantite;
        this.prixUnitaire = prixUnitaire;
        this.id = new LigneCommandeId(commande.getId(), jeu.getId());
    }

    public LigneCommandeId getId() { return id; }
    public void setId(LigneCommandeId id) { this.id = id; }

    public Commande getCommande() { return commande; }
    public void setCommande(Commande commande) { this.commande = commande; }

    public Jeu getJeu() { return jeu; }
    public void setJeu(Jeu jeu) { this.jeu = jeu; }

    public Integer getQuantite() { return quantite; }
    public void setQuantite(Integer quantite) { this.quantite = quantite; }

    public Double getPrixUnitaire() { return prixUnitaire; }
    public void setPrixUnitaire(Double prixUnitaire) { this.prixUnitaire = prixUnitaire; }

    @Embeddable
    public static class LigneCommandeId implements Serializable {
        private Long commandeId;
        private Long jeuId;

        public LigneCommandeId() {}

        public LigneCommandeId(Long commandeId, Long jeuId) {
            this.commandeId = commandeId;
            this.jeuId = jeuId;
        }

        public Long getCommandeId() { return commandeId; }
        public void setCommandeId(Long commandeId) { this.commandeId = commandeId; }

        public Long getJeuId() { return jeuId; }
        public void setJeuId(Long jeuId) { this.jeuId = jeuId; }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (o == null || getClass() != o.getClass()) return false;
            LigneCommandeId that = (LigneCommandeId) o;
            return Objects.equals(commandeId, that.commandeId) && Objects.equals(jeuId, that.jeuId);
        }

        @Override
        public int hashCode() {
            return Objects.hash(commandeId, jeuId);
        }
    }
}
