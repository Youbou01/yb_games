package com.ybgames.entities;

import com.ybgames.entities.enums.Role;
import jakarta.persistence.*;

@Entity
@Table(name = "managers")
public class Manager extends Utilisateur {

    @Column(nullable = false, unique = true, length = 50)
    private String matricule;

    public Manager() {}

    public Manager(String nom, String prenom, String email, String motDePasse, String matricule) {
        super(nom, prenom, email, motDePasse, Role.MANAGER);
        this.matricule = matricule;
    }

    public String getMatricule() { return matricule; }
    public void setMatricule(String matricule) { this.matricule = matricule; }
}
