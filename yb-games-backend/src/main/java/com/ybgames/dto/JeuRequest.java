package com.ybgames.dto;

import java.util.Set;

public class JeuRequest {
    private String titre;
    private String description;
    private String imageUrl;
    private Double prix;
    private String dateDeParution;
    private String editeur;
    private Integer quantiteEnStock;
    private Set<Long> genreIds;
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
