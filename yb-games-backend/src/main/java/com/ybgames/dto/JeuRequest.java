package com.ybgames.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.Set;

public class JeuRequest {
    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 255, message = "Le titre ne peut pas dépasser 255 caractères")
    private String titre;

    @NotBlank(message = "La description est obligatoire")
    private String description;

    @Size(max = 500, message = "L'URL de l'image ne peut pas dépasser 500 caractères")
    private String imageUrl;

    @NotNull(message = "Le prix est obligatoire")
    @Positive(message = "Le prix doit être positif")
    private Double prix;

    @NotBlank(message = "La date de parution est obligatoire")
    private String dateDeParution;

    @Size(max = 150, message = "Le nom de l'éditeur ne peut pas dépasser 150 caractères")
    private String editeur;

    @NotNull(message = "La quantité en stock est obligatoire")
    @PositiveOrZero(message = "La quantité en stock doit être positive ou zéro")
    private Integer quantiteEnStock;

    @NotNull(message = "Les genres sont obligatoires")
    private Set<Long> genreIds;

    @NotNull(message = "Les plateformes sont obligatoires")
    private Set<Long> plateformeIds;

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Double getPrix() { return prix; }
    public void setPrix(Double prix) { this.prix = prix; }

    public String getDateDeParution() { return dateDeParution; }
    public void setDateDeParution(String dateDeParution) { this.dateDeParution = dateDeParution; }

    public String getEditeur() { return editeur; }
    public void setEditeur(String editeur) { this.editeur = editeur; }

    public Integer getQuantiteEnStock() { return quantiteEnStock; }
    public void setQuantiteEnStock(Integer quantiteEnStock) { this.quantiteEnStock = quantiteEnStock; }

    public Set<Long> getGenreIds() { return genreIds; }
    public void setGenreIds(Set<Long> genreIds) { this.genreIds = genreIds; }

    public Set<Long> getPlateformeIds() { return plateformeIds; }
    public void setPlateformeIds(Set<Long> plateformeIds) { this.plateformeIds = plateformeIds; }
}
