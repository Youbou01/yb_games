package com.ybgames.dto;

public class DashboardStats {
    private Double totalRevenue;
    private Long totalOrders;
    private Long totalGamesSold;
    private Long totalClients;
    private Long alertGamesCount;

    public DashboardStats() {}

    public DashboardStats(Double totalRevenue, Long totalOrders, Long totalGamesSold, Long totalClients, Long alertGamesCount) {
        this.totalRevenue = totalRevenue;
        this.totalOrders = totalOrders;
        this.totalGamesSold = totalGamesSold;
        this.totalClients = totalClients;
        this.alertGamesCount = alertGamesCount;
    }

    public Double getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(Double totalRevenue) { this.totalRevenue = totalRevenue; }

    public Long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(Long totalOrders) { this.totalOrders = totalOrders; }

    public Long getTotalGamesSold() { return totalGamesSold; }
    public void setTotalGamesSold(Long totalGamesSold) { this.totalGamesSold = totalGamesSold; }

    public Long getTotalClients() { return totalClients; }
    public void setTotalClients(Long totalClients) { this.totalClients = totalClients; }

    public Long getAlertGamesCount() { return alertGamesCount; }
    public void setAlertGamesCount(Long alertGamesCount) { this.alertGamesCount = alertGamesCount; }
}
