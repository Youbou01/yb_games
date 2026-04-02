package com.ybgames.dto;

public class PaymentIntentResponse {
    private String clientSecret;
    private String publishableKey;
    private Long commandeId;

    public PaymentIntentResponse() {}

    public PaymentIntentResponse(String clientSecret, String publishableKey, Long commandeId) {
        this.clientSecret = clientSecret;
        this.publishableKey = publishableKey;
        this.commandeId = commandeId;
    }

    public String getClientSecret() { return clientSecret; }
    public void setClientSecret(String clientSecret) { this.clientSecret = clientSecret; }

    public String getPublishableKey() { return publishableKey; }
    public void setPublishableKey(String publishableKey) { this.publishableKey = publishableKey; }

    public Long getCommandeId() { return commandeId; }
    public void setCommandeId(Long commandeId) { this.commandeId = commandeId; }
}
