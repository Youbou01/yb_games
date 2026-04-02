import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/models';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="orders-page container">
      <h1 class="page-title">
        <span class="title-icon">📦</span>
        Mes <span class="gradient-text">Commandes</span>
      </h1>

      @if (loading()) {
        <div class="orders-list">
          @for (i of [1,2,3]; track i) {
            <div class="order-skeleton glass-card">
              <div class="skeleton" style="height:1.2rem;width:30%"></div>
              <div class="skeleton" style="height:0.9rem;width:50%;margin-top:0.75rem"></div>
              <div class="skeleton" style="height:3rem;width:100%;margin-top:1rem"></div>
            </div>
          }
        </div>
      } @else if (orders().length === 0) {
        <div class="empty-state animate-fade-in">
          <div class="empty-icon">📦</div>
          <h2 class="empty-title">Aucune commande</h2>
          <p class="empty-desc">Vous n'avez pas encore passé de commande. Explorez notre catalogue !</p>
          <a routerLink="/catalog" class="btn btn-primary btn-lg">Explorer le catalogue</a>
        </div>
      } @else {
        <div class="orders-list">
          @for (order of orders(); track order.id; let i = $index) {
            <div class="order-card glass-card" [style.animation-delay]="i * 80 + 'ms'" style="animation: fadeIn 0.4s ease both">
              <div class="order-header">
                <div class="order-id-section">
                  <span class="order-id">Commande #{{ order.id }}</span>
                  <span class="order-date">{{ order.dateCommande }}</span>
                </div>
                <div class="order-status-section">
                  <span class="badge" [class]="getStatusBadgeClass(order.statut)">
                    {{ getStatusLabel(order.statut) }}
                  </span>
                </div>
              </div>

              <div class="order-items">
                @for (line of order.lignesCommande; track $index) {
                  <div class="order-line">
                    <div class="line-image">
                      <span class="line-icon">🎮</span>
                    </div>
                    <div class="line-info">
                      <span class="line-name">{{ line.jeu?.titre || 'Jeu' }}</span>
                      <span class="line-meta">{{ line.quantite }} × {{ line.prixUnitaire | number:'1.2-2' }} €</span>
                    </div>
                    <span class="line-total">{{ line.quantite * line.prixUnitaire | number:'1.2-2' }} €</span>
                  </div>
                }
              </div>

              <div class="order-footer">
                <div class="order-invoice">
                  @if (order.facture) {
                    <span class="invoice-number">
                      📄 Facture {{ order.facture.numero }}
                    </span>
                  }
                </div>
                <div class="order-total">
                  <span class="total-label">Total</span>
                  <span class="total-amount">{{ order.total | number:'1.2-2' }} €</span>
                </div>
              </div>

              @if (expandedOrder() === order.id) {
                <div class="order-details animate-fade-in">
                  <div class="detail-section">
                    <h4 class="detail-label">Détails</h4>
                    <div class="detail-grid">
                      <div class="detail-item">
                        <span class="dl">Statut</span>
                        <span class="dv">{{ getStatusLabel(order.statut) }}</span>
                      </div>
                      <div class="detail-item">
                        <span class="dl">Date</span>
                        <span class="dv">{{ order.dateCommande }}</span>
                      </div>
                      @if (order.facture) {
                        <div class="detail-item">
                          <span class="dl">Facture</span>
                          <span class="dv">{{ order.facture.numero }}</span>
                        </div>
                        <div class="detail-item">
                          <span class="dl">Date facture</span>
                          <span class="dv">{{ order.facture.dateEmission }}</span>
                        </div>
                      }
                    </div>
                  </div>
                </div>
              }

              <button class="expand-btn" (click)="toggleExpand(order.id)">
                {{ expandedOrder() === order.id ? 'Masquer les détails ▲' : 'Voir les détails ▼' }}
              </button>
            </div>
          }
        </div>

        <!-- Pagination -->
        @if (totalPages() > 1) {
          <div class="pagination">
            <button class="btn btn-secondary btn-sm" [disabled]="currentPage() === 0" (click)="goToPage(currentPage() - 1)">
              ← Précédent
            </button>
            <span class="page-info">Page {{ currentPage() + 1 }} / {{ totalPages() }}</span>
            <button class="btn btn-secondary btn-sm" [disabled]="currentPage() === totalPages() - 1" (click)="goToPage(currentPage() + 1)">
              Suivant →
            </button>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .orders-page {
      padding: 2.5rem 0 4rem;
    }

    .page-title {
      font-size: 2.2rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      margin-bottom: 2rem;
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

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 5rem 2rem;
    }

    .empty-icon { font-size: 4rem; margin-bottom: 1.5rem; opacity: 0.5; }
    .empty-title { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem; }
    .empty-desc { color: var(--text-secondary); margin-bottom: 2rem; max-width: 400px; margin-left: auto; margin-right: auto; }

    /* Orders List */
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .order-card {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .order-skeleton {
      padding: 1.5rem;
    }

    /* Order Header */
    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .order-id-section {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .order-id {
      font-weight: 700;
      font-size: 1rem;
    }

    .order-date {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    /* Order Items */
    .order-items {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      padding: 1rem 0;
      border-top: 1px solid var(--border-subtle);
      border-bottom: 1px solid var(--border-subtle);
    }

    .order-line {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .line-image {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-sm);
      background: var(--gradient-card);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .line-icon { font-size: 1.2rem; opacity: 0.5; }

    .line-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.1rem;
      min-width: 0;
    }

    .line-name {
      font-size: 0.88rem;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .line-meta {
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .line-total {
      font-weight: 600;
      font-size: 0.88rem;
      color: var(--accent-secondary-light);
      flex-shrink: 0;
    }

    /* Order Footer */
    .order-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .invoice-number {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .order-total {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
    }

    .total-label {
      font-size: 0.82rem;
      color: var(--text-secondary);
    }

    .total-amount {
      font-family: var(--font-heading);
      font-size: 1.25rem;
      font-weight: 800;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    /* Expand Details */
    .expand-btn {
      text-align: center;
      font-size: 0.78rem;
      color: var(--text-muted);
      padding: 0.4rem;
      border-radius: var(--radius-sm);
      transition: all var(--transition-fast);

      &:hover {
        color: var(--text-primary);
        background: var(--bg-glass);
      }
    }

    .order-details {
      padding: 1rem;
      background: var(--bg-glass);
      border-radius: var(--radius-md);
    }

    .detail-label {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-secondary);
      margin-bottom: 0.75rem;
    }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .dl {
      font-size: 0.7rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .dv {
      font-size: 0.85rem;
      font-weight: 500;
    }

    /* Pagination */
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      margin-top: 2rem;
    }

    .page-info {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    @media (max-width: 600px) {
      .page-title { font-size: 1.6rem; }

      .order-line {
        .line-image { display: none; }
      }

      .detail-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class OrderHistoryComponent implements OnInit {
  private orderService = inject(OrderService);

  orders = signal<Order[]>([]);
  loading = signal(true);
  currentPage = signal(0);
  totalPages = signal(0);
  expandedOrder = signal<number | null>(null);

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.orderService.getMyOrders(this.currentPage(), 10).subscribe({
      next: (response) => {
        this.orders.set(response.content);
        this.totalPages.set(response.totalPages);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadOrders();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleExpand(orderId: number): void {
    this.expandedOrder.set(this.expandedOrder() === orderId ? null : orderId);
  }

  getStatusLabel(statut: string): string {
    const labels: Record<string, string> = {
      'EN_ATTENTE': 'En attente',
      'PAYEE': 'Payée',
      'ANNULEE': 'Annulée',
      'RETOURNEE': 'Retournée'
    };
    return labels[statut] || statut;
  }

  getStatusBadgeClass(statut: string): string {
    const classes: Record<string, string> = {
      'EN_ATTENTE': 'badge-warning',
      'PAYEE': 'badge-success',
      'ANNULEE': 'badge-danger',
      'RETOURNEE': 'badge-info'
    };
    return classes[statut] || 'badge-info';
  }
}
