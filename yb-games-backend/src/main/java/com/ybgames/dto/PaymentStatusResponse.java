package com.ybgames.dto;

public class PaymentStatusResponse {
    private String status; // succeeded, processing, requires_payment_method, requires_action
    private String stripePaymentId;
    private Long commandeId;
    private Double amount;
    private String message;

    public PaymentStatusResponse() {}

    public PaymentStatusResponse(String status, String stripePaymentId, Long commandeId, Double amount, String message) {
        this.status = status;
        this.stripePaymentId = stripePaymentId;
        this.commandeId = commandeId;
        this.amount = amount;
        this.message = message;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getStripePaymentId() { return stripePaymentId; }
    public void setStripePaymentId(String stripePaymentId) { this.stripePaymentId = stripePaymentId; }

    public Long getCommandeId() { return commandeId; }
    public void setCommandeId(Long commandeId) { this.commandeId = commandeId; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
