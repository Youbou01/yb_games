package com.ybgames.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "jeux")
public class Jeu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 255)
    private String titre;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(length = 500)
    private String imageUrl;

    @Positive
    @Column(nullable = false)
    private Double prix;

    @Column(nullable = false)
    private LocalDate dateDeParution;

    @Column(length = 150)
    private String editeur;

    @PositiveOrZero
    @Column(nullable = false)
    private Integer quantiteEnStock = 0;

    @Column(nullable = false)
    private Boolean enAlerte = false;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "jeu_genre",
        joinColumns = @JoinColumn(name = "jeu_id"),
        inverseJoinColumns = @JoinColumn(name = "genre_id")
    )
    private Set<Genre> genres = new HashSet<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "jeu_plateforme",
        joinColumns = @JoinColumn(name = "jeu_id"),
        inverseJoinColumns = @JoinColumn(name = "plateforme_id")
    )
    private Set<Plateforme> plateformes = new HashSet<>();

    public Jeu() {}

    public Jeu(String titre, String description, String imageUrl, Double prix,
               LocalDate dateDeParution, String editeur, Integer quantiteEnStock) {
        this.titre = titre;
        this.description = description;
        this.imageUrl = imageUrl;
        this.prix = prix;
        this.dateDeParution = dateDeParution;
        this.editeur = editeur;
        this.quantiteEnStock = quantiteEnStock;
        this.enAlerte = quantiteEnStock < 5;
    }

    @PrePersist
    @PreUpdate
    public void checkAlerte() {
        this.enAlerte = this.quantiteEnStock != null && this.quantiteEnStock < 5;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Double getPrix() { return prix; }
    public void setPrix(Double prix) { this.prix = prix; }

    public LocalDate getDateDeParution() { return dateDeParution; }
    public void setDateDeParution(LocalDate dateDeParution) { this.dateDeParution = dateDeParution; }

    public String getEditeur() { return editeur; }
    public void setEditeur(String editeur) { this.editeur = editeur; }

    public Integer getQuantiteEnStock() { return quantiteEnStock; }
    public void setQuantiteEnStock(Integer quantiteEnStock) {
        this.quantiteEnStock = quantiteEnStock;
        this.enAlerte = quantiteEnStock != null && quantiteEnStock < 5;
    }

    public Boolean getEnAlerte() { return enAlerte; }
    public void setEnAlerte(Boolean enAlerte) { this.enAlerte = enAlerte; }

    public Set<Genre> getGenres() { return genres; }
    public void setGenres(Set<Genre> genres) { this.genres = genres; }

    public Set<Plateforme> getPlateformes() { return plateformes; }
    public void setPlateformes(Set<Plateforme> plateformes) { this.plateformes = plateformes; }
}
