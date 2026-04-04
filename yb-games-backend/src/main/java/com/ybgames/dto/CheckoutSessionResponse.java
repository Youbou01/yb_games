package com.ybgames.dto;

public class CheckoutSessionResponse {
    private String checkoutUrl;
    private String sessionId;
    private Long commandeId;

    public CheckoutSessionResponse() {}

    public CheckoutSessionResponse(String checkoutUrl, String sessionId, Long commandeId) {
        this.checkoutUrl = checkoutUrl;
        this.sessionId = sessionId;
        this.commandeId = commandeId;
    }

    public String getCheckoutUrl() { return checkoutUrl; }
    public void setCheckoutUrl(String checkoutUrl) { this.checkoutUrl = checkoutUrl; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public Long getCommandeId() { return commandeId; }
    public void setCommandeId(Long commandeId) { this.commandeId = commandeId; }
}
