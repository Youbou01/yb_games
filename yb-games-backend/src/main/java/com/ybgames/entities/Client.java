package com.ybgames.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.ybgames.entities.enums.Role;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "clients")
public class Client extends Utilisateur {

    @Column(length = 500)
    private String adresseLivraison;

    public Client() {}

    public Client(String nom, String prenom, String email, String motDePasse, String adresseLivraison) {
        super(nom, prenom, email, motDePasse, Role.CLIENT);
        this.adresseLivraison = adresseLivraison;
    }

    @OneToMany(mappedBy = "client", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Commande> commandes = new ArrayList<>();

    public String getAdresseLivraison() { return adresseLivraison; }
    public void setAdresseLivraison(String adresseLivraison) { this.adresseLivraison = adresseLivraison; }

    public List<Commande> getCommandes() { return commandes; }
    public void setCommandes(List<Commande> commandes) { this.commandes = commandes; }
}
