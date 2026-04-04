package com.ybgames.dto;

public class PaymentIntentResponse {
    private String clientSecret;
    private Long commandeId;
    private String paymentIntentId;

    public PaymentIntentResponse() {}

    public PaymentIntentResponse(String clientSecret, Long commandeId) {
        this.clientSecret = clientSecret;
        this.commandeId = commandeId;
    }

    public PaymentIntentResponse(String clientSecret, Long commandeId, String paymentIntentId) {
        this.clientSecret = clientSecret;
        this.commandeId = commandeId;
        this.paymentIntentId = paymentIntentId;
    }

    public String getClientSecret() { return clientSecret; }
    public void setClientSecret(String clientSecret) { this.clientSecret = clientSecret; }

    public Long getCommandeId() { return commandeId; }
    public void setCommandeId(Long commandeId) { this.commandeId = commandeId; }

    public String getPaymentIntentId() { return paymentIntentId; }
    public void setPaymentIntentId(String paymentIntentId) { this.paymentIntentId = paymentIntentId; }
}
