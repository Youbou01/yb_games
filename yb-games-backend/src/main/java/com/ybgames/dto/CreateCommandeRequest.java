package com.ybgames.dto;

import java.util.List;

public class CreateCommandeRequest {
    private List<CartItemDto> items;
    private String adresseLivraison;

    public List<CartItemDto> getItems() { return items; }
    public void setItems(List<CartItemDto> items) { this.items = items; }

    public String getAdresseLivraison() { return adresseLivraison; }
    public void setAdresseLivraison(String adresseLivraison) { this.adresseLivraison = adresseLivraison; }

    public static class CartItemDto {
        private Long jeuId;
        private Integer quantite;

        public Long getJeuId() { return jeuId; }
        public void setJeuId(Long jeuId) { this.jeuId = jeuId; }

        public Integer getQuantite() { return quantite; }
        public void setQuantite(Integer quantite) { this.quantite = quantite; }
    }
}
