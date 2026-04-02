import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { GameService } from '../../core/services/game.service';
import { OrderService } from '../../core/services/order.service';
import { DashboardStats, Game } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="dashboard-page container">
      <div class="dashboard-header">
        <div>
          <h1 class="page-title">
            <span class="title-icon">📊</span>
            <span class="gradient-text">Dashboard</span> Manager
          </h1>
          <p class="page-subtitle">Vue d'ensemble de votre boutique</p>
        </div>

        <div class="period-selector">
          <button class="period-btn" [class.active]="selectedPeriod() === 'daily'" (click)="changePeriod('daily')">Jour</button>
          <button class="period-btn" [class.active]="selectedPeriod() === 'monthly'" (click)="changePeriod('monthly')">Mois</button>
          <button class="period-btn" [class.active]="selectedPeriod() === 'annual'" (click)="changePeriod('annual')">Année</button>
        </div>
      </div>

      <!-- Stats Cards -->
      @if (loading()) {
        <div class="stats-grid">
          @for (i of [1,2,3,4,5]; track i) {
            <div class="stat-card glass-card">
              <div class="skeleton" style="height:1rem;width:60%;margin-bottom:0.75rem"></div>
              <div class="skeleton" style="height:2rem;width:40%"></div>
            </div>
          }
        </div>
      } @else {
        <div class="stats-grid">
          <div class="stat-card glass-card stat-revenue">
            <div class="stat-icon-bg revenue">💰</div>
            <div class="stat-content">
              <span class="stat-label">Chiffre d'affaires</span>
              <span class="stat-value revenue-value">{{ stats()?.revenue | number:'1.2-2' }} €</span>
            </div>
            <div class="stat-glow revenue-glow"></div>
          </div>

          <div class="stat-card glass-card">
            <div class="stat-icon-bg orders">🛒</div>
            <div class="stat-content">
              <span class="stat-label">Commandes</span>
              <span class="stat-value">{{ stats()?.orders }}</span>
            </div>
          </div>

          <div class="stat-card glass-card">
            <div class="stat-icon-bg games">🎮</div>
            <div class="stat-content">
              <span class="stat-label">Jeux vendus</span>
              <span class="stat-value">{{ stats()?.gamesSold }}</span>
            </div>
          </div>

          <div class="stat-card glass-card">
            <div class="stat-icon-bg clients">👥</div>
            <div class="stat-content">
              <span class="stat-label">Clients</span>
              <span class="stat-value">{{ stats()?.totalClients }}</span>
            </div>
          </div>

          <div class="stat-card glass-card" [class.alert-card]="(stats()?.alertGames ?? 0) > 0">
            <div class="stat-icon-bg alerts">⚠️</div>
            <div class="stat-content">
              <span class="stat-label">Alertes stock</span>
              <span class="stat-value" [class.text-danger]="(stats()?.alertGames ?? 0) > 0">{{ stats()?.alertGames }}</span>
            </div>
          </div>
        </div>
      }

      <div class="dashboard-grid">
        <!-- Top Selling Games -->
        <section class="dashboard-section glass-card">
          <h2 class="section-title">
            🏆 Jeux les plus vendus
          </h2>
          @if (loadingTopGames()) {
            @for (i of [1,2,3,4,5]; track i) {
              <div class="skeleton" style="height:3rem;margin-bottom:0.5rem;border-radius:0.5rem"></div>
            }
          } @else {
            <div class="top-games-list">
              @for (game of topGames(); track $index; let i = $index) {
                <div class="top-game-row">
                  <span class="top-rank" [class]="'rank-' + (i + 1)">{{ i + 1 }}</span>
                  <div class="top-game-image">
                    <span class="tg-icon">🎮</span>
                  </div>
                  <div class="top-game-info">
                    <span class="top-game-name">{{ game.titre || game.jeuTitre || 'Jeu #' + (i + 1) }}</span>
                    <span class="top-game-sales">{{ game.totalVendu || game.quantiteVendue || 0 }} vendus</span>
                  </div>
                  <span class="top-game-revenue">{{ (game.totalRevenu || game.revenue || 0) | number:'1.2-2' }} €</span>
                </div>
              }
              @if (topGames().length === 0) {
                <p class="no-data">Aucune donnée disponible</p>
              }
            </div>
          }
        </section>

        <!-- Stock Alerts -->
        <section class="dashboard-section glass-card">
          <h2 class="section-title">
            ⚠️ Alertes de stock
          </h2>
          @if (loadingAlerts()) {
            @for (i of [1,2,3]; track i) {
              <div class="skeleton" style="height:3rem;margin-bottom:0.5rem;border-radius:0.5rem"></div>
            }
          } @else {
            <div class="alert-games-list">
              @for (game of alertGames(); track game.id) {
                <div class="alert-game-row">
                  <div class="alert-game-info">
                    <span class="alert-game-name">{{ game.titre }}</span>
                    <span class="alert-game-stock" [class.critical]="game.quantiteEnStock <= 2">
                      {{ game.quantiteEnStock }} en stock
                    </span>
                  </div>
                  <div class="alert-actions">
                    <div class="stock-bar">
                      <div class="stock-fill" [style.width]="getStockPercent(game) + '%'" [class.critical]="game.quantiteEnStock <= 2"></div>
                    </div>
                    <input
                      type="number"
                      class="form-input stock-input"
                      placeholder="+Qty"
                      min="1"
                      #stockInput
                    />
                    <button class="btn btn-primary btn-sm" (click)="restockGame(game, stockInput)">
                      Réapprov.
                    </button>
                  </div>
                </div>
              }
              @if (alertGames().length === 0) {
                <div class="no-alerts">
                  <span class="no-alerts-icon">✅</span>
                  <p>Tous les stocks sont suffisants</p>
                </div>
              }
            </div>
          }
        </section>

        <!-- Latest Games Added -->
        <section class="dashboard-section glass-card full-width">
          <h2 class="section-title">
            🆕 Derniers jeux ajoutés
          </h2>
          @if (loadingLatest()) {
            <div class="latest-grid">
              @for (i of [1,2,3,4,5,6]; track i) {
                <div class="skeleton" style="height:120px;border-radius:0.75rem"></div>
              }
            </div>
          } @else {
            <div class="latest-grid">
              @for (game of latestGames(); track game.id; let i = $index) {
                <a [routerLink]="['/game', game.id]" class="latest-card" [style.animation-delay]="i * 60 + 'ms'" style="animation: fadeIn 0.4s ease both">
                  <div class="latest-img">
                    <span class="latest-icon">🎮</span>
                  </div>
                  <div class="latest-info">
                    <span class="latest-name">{{ game.titre }}</span>
                    <span class="latest-publisher">{{ game.editeur }}</span>
                    <div class="latest-bottom">
                      <span class="latest-price">{{ game.prix | number:'1.2-2' }} €</span>
                      <span class="latest-stock" [class.text-danger]="game.enAlerte">
                        {{ game.quantiteEnStock }} en stock
                      </span>
                    </div>
                  </div>
                </a>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page {
      padding: 2.5rem 0 4rem;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .page-title {
      font-size: 2.2rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .title-icon { font-size: 1.8rem; }

    .gradient-text {
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .page-subtitle {
      color: var(--text-secondary);
      font-size: 0.92rem;
      margin-top: 0.3rem;
    }

    .period-selector {
      display: flex;
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    .period-btn {
      padding: 0.5rem 1.25rem;
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--text-secondary);
      transition: all var(--transition-fast);

      &:hover { color: var(--text-primary); }

      &.active {
        background: var(--gradient-primary);
        color: white;
      }
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      position: relative;
      overflow: hidden;
    }

    .stat-revenue {
      grid-column: span 1;
    }

    .stat-icon-bg {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.4rem;
      flex-shrink: 0;

      &.revenue { background: rgba(16, 185, 129, 0.15); }
      &.orders { background: rgba(124, 58, 237, 0.15); }
      &.games { background: rgba(6, 182, 212, 0.15); }
      &.clients { background: rgba(245, 158, 11, 0.15); }
      &.alerts { background: rgba(239, 68, 68, 0.15); }
    }

    .stat-content {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      min-width: 0;
    }

    .stat-label {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      font-weight: 500;
    }

    .stat-value {
      font-family: var(--font-heading);
      font-size: 1.4rem;
      font-weight: 800;
    }

    .revenue-value {
      color: var(--accent-success);
    }

    .text-danger { color: var(--accent-danger) !important; }

    .alert-card {
      border-color: rgba(239, 68, 68, 0.25) !important;
      animation: pulse-glow-danger 2s ease infinite;
    }

    @keyframes pulse-glow-danger {
      0%, 100% { box-shadow: 0 0 5px rgba(239, 68, 68, 0.1); }
      50% { box-shadow: 0 0 15px rgba(239, 68, 68, 0.2); }
    }

    .stat-glow {
      position: absolute;
      top: -50%;
      right: -30%;
      width: 100px;
      height: 100px;
      border-radius: 50%;
      filter: blur(40px);
      opacity: 0.15;
      pointer-events: none;

      &.revenue-glow { background: var(--accent-success); }
    }

    /* Dashboard Grid */
    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }

    .dashboard-section {
      padding: 1.5rem;

      &.full-width {
        grid-column: span 2;
      }
    }

    .section-title {
      font-size: 1.05rem;
      font-weight: 700;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    /* Top Games */
    .top-games-list {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .top-game-row {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 0.65rem 0.85rem;
      border-radius: var(--radius-md);
      background: var(--bg-glass);
      transition: background var(--transition-fast);

      &:hover { background: var(--bg-glass-hover); }
    }

    .top-rank {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 800;
      flex-shrink: 0;
      background: var(--bg-tertiary);
      color: var(--text-secondary);

      &.rank-1 { background: linear-gradient(135deg, #FFD700, #FFA500); color: #1a1a2e; }
      &.rank-2 { background: linear-gradient(135deg, #C0C0C0, #A0A0A0); color: #1a1a2e; }
      &.rank-3 { background: linear-gradient(135deg, #CD7F32, #B87333); color: #1a1a2e; }
    }

    .top-game-image {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
      background: var(--gradient-card);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .tg-icon { font-size: 1.1rem; opacity: 0.5; }

    .top-game-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.1rem;
      min-width: 0;
    }

    .top-game-name {
      font-size: 0.85rem;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .top-game-sales {
      font-size: 0.7rem;
      color: var(--text-muted);
    }

    .top-game-revenue {
      font-weight: 700;
      font-size: 0.88rem;
      color: var(--accent-secondary-light);
      flex-shrink: 0;
    }

    .no-data {
      text-align: center;
      color: var(--text-muted);
      font-size: 0.85rem;
      padding: 2rem;
    }

    /* Alert Games */
    .alert-games-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .alert-game-row {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      padding: 0.85rem;
      background: var(--bg-glass);
      border-radius: var(--radius-md);
      border-left: 3px solid var(--accent-danger);
    }

    .alert-game-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .alert-game-name {
      font-size: 0.88rem;
      font-weight: 600;
    }

    .alert-game-stock {
      font-size: 0.75rem;
      color: var(--accent-warning);
      font-weight: 500;

      &.critical { color: var(--accent-danger); font-weight: 700; }
    }

    .alert-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .stock-bar {
      flex: 1;
      height: 6px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    .stock-fill {
      height: 100%;
      background: var(--accent-warning);
      border-radius: var(--radius-full);
      transition: width var(--transition-slow);

      &.critical { background: var(--accent-danger); }
    }

    .stock-input {
      width: 64px;
      padding: 0.35rem 0.5rem;
      font-size: 0.78rem;
      text-align: center;
    }

    .no-alerts {
      text-align: center;
      padding: 2rem;

      p { color: var(--text-muted); font-size: 0.85rem; margin-top: 0.5rem; }
    }

    .no-alerts-icon { font-size: 2.5rem; }

    /* Latest Games */
    .latest-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }

    .latest-card {
      display: flex;
      flex-direction: column;
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      transition: all var(--transition-base);

      &:hover {
        transform: translateY(-3px);
        border-color: var(--border-accent);
        box-shadow: var(--shadow-glow);
      }
    }

    .latest-img {
      aspect-ratio: 16/9;
      background: var(--gradient-card);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .latest-icon { font-size: 2rem; opacity: 0.4; }

    .latest-info {
      padding: 0.85rem;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .latest-name {
      font-size: 0.82rem;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .latest-publisher {
      font-size: 0.7rem;
      color: var(--text-muted);
    }

    .latest-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.4rem;
    }

    .latest-price {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 0.88rem;
      color: var(--accent-secondary-light);
    }

    .latest-stock {
      font-size: 0.68rem;
      color: var(--text-muted);
    }

    @media (max-width: 1100px) {
      .stats-grid {
        grid-template-columns: repeat(3, 1fr);
      }

      .stat-revenue { grid-column: span 1; }
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .dashboard-grid {
        grid-template-columns: 1fr;
      }

      .dashboard-section.full-width {
        grid-column: span 1;
      }

      .page-title { font-size: 1.6rem; }
    }

    @media (max-width: 500px) {
      .stats-grid { grid-template-columns: 1fr; }
      .stat-value { font-size: 1.2rem; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private gameService = inject(GameService);

  stats = signal<DashboardStats | null>(null);
  topGames = signal<any[]>([]);
  alertGames = signal<Game[]>([]);
  latestGames = signal<Game[]>([]);

  loading = signal(true);
  loadingTopGames = signal(true);
  loadingAlerts = signal(true);
  loadingLatest = signal(true);

  selectedPeriod = signal('monthly');

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loadStats();
    this.loadTopGames();
    this.loadAlerts();
    this.loadLatest();
  }

  changePeriod(period: string): void {
    this.selectedPeriod.set(period);
    this.loadStats();
  }

  loadStats(): void {
    this.loading.set(true);
    this.dashboardService.getStats(this.selectedPeriod()).subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.loading.set(false);
      },
      error: () => {
        this.stats.set({ revenue: 0, orders: 0, gamesSold: 0, totalClients: 0, alertGames: 0 });
        this.loading.set(false);
      }
    });
  }

  loadTopGames(): void {
    this.loadingTopGames.set(true);
    this.dashboardService.getTopGames(5).subscribe({
      next: (games) => {
        this.topGames.set(games);
        this.loadingTopGames.set(false);
      },
      error: () => this.loadingTopGames.set(false)
    });
  }

  loadAlerts(): void {
    this.loadingAlerts.set(true);
    this.dashboardService.getAlertGames().subscribe({
      next: (games) => {
        this.alertGames.set(games);
        this.loadingAlerts.set(false);
      },
      error: () => this.loadingAlerts.set(false)
    });
  }

  loadLatest(): void {
    this.loadingLatest.set(true);
    this.dashboardService.getLatestGames(6).subscribe({
      next: (games) => {
        this.latestGames.set(games);
        this.loadingLatest.set(false);
      },
      error: () => this.loadingLatest.set(false)
    });
  }

  getStockPercent(game: Game): number {
    return Math.min(100, (game.quantiteEnStock / 10) * 100);
  }

  restockGame(game: Game, input: HTMLInputElement): void {
    const qty = parseInt(input.value, 10);
    if (!qty || qty <= 0) return;

    this.gameService.updateStock(game.id, game.quantiteEnStock + qty).subscribe({
      next: () => {
        input.value = '';
        this.loadAlerts();
        this.loadStats();
      }
    });
  }
}
