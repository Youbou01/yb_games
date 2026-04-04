package com.ybgames.dto;

public class PaymentIntentResponse {
    private String clientSecret;
    private Long commandeId;

    public PaymentIntentResponse() {}

    public PaymentIntentResponse(String clientSecret, Long commandeId) {
        this.clientSecret = clientSecret;
        this.commandeId = commandeId;
    }

    public String getClientSecret() { return clientSecret; }
    public void setClientSecret(String clientSecret) { this.clientSecret = clientSecret; }

    public Long getCommandeId() { return commandeId; }
    public void setCommandeId(Long commandeId) { this.commandeId = commandeId; }
}
