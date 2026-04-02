import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models/models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="cart-page container">
      <h1 class="page-title">
        <span class="title-icon">🛒</span>
        Mon <span class="gradient-text">Panier</span>
      </h1>

      @if (cart.isEmpty()) {
        <div class="empty-state animate-fade-in">
          <div class="empty-icon">🎮</div>
          <h2 class="empty-title">Votre panier est vide</h2>
          <p class="empty-desc">Explorez notre catalogue et trouvez votre prochain jeu préféré !</p>
          <a routerLink="/catalog" class="btn btn-primary btn-lg">Explorer le catalogue</a>
        </div>
      } @else {
        <div class="cart-layout">
          <div class="cart-items">
            @for (item of cart.items(); track item.jeu.id; let i = $index) {
              <div class="cart-item glass-card" [style.animation-delay]="i * 80 + 'ms'" style="animation: fadeIn 0.4s ease both">
                <div class="item-image">
                  <div class="item-img-placeholder">
                    <span class="item-img-icon">🎮</span>
                  </div>
                </div>

                <div class="item-info">
                  <a [routerLink]="['/game', item.jeu.id]" class="item-title">{{ item.jeu.titre }}</a>
                  <p class="item-publisher">{{ item.jeu.editeur }}</p>
                  <div class="item-platforms">
                    @for (plat of item.jeu.plateformes; track plat.id) {
                      <span class="platform-badge">{{ plat.nom }}</span>
                    }
                  </div>
                </div>

                <div class="item-quantity">
                  <button class="qty-btn" (click)="updateQty(item, item.quantite - 1)" [disabled]="item.quantite <= 1">−</button>
                  <span class="qty-value">{{ item.quantite }}</span>
                  <button class="qty-btn" (click)="updateQty(item, item.quantite + 1)" [disabled]="item.quantite >= item.jeu.quantiteEnStock">+</button>
                </div>

                <div class="item-price">
                  <span class="price-total">{{ item.jeu.prix * item.quantite | number:'1.2-2' }} €</span>
                  @if (item.quantite > 1) {
                    <span class="price-unit">{{ item.jeu.prix | number:'1.2-2' }} € × {{ item.quantite }}</span>
                  }
                </div>

                <button class="item-remove" (click)="removeItem(item.jeu.id)" title="Retirer du panier">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                  </svg>
                </button>
              </div>
            }
          </div>

          <aside class="cart-summary glass-card">
            <h2 class="summary-title">Récapitulatif</h2>

            <div class="summary-lines">
              <div class="summary-line">
                <span>Articles ({{ cart.itemCount() }})</span>
                <span>{{ cart.total() | number:'1.2-2' }} €</span>
              </div>
              <div class="summary-line">
                <span>Livraison</span>
                <span class="free-shipping">Gratuite</span>
              </div>
            </div>

            <div class="summary-divider"></div>

            <div class="summary-total">
              <span>Total</span>
              <span class="total-price">{{ cart.total() | number:'1.2-2' }} €</span>
            </div>

            <a routerLink="/checkout" class="btn btn-primary btn-lg checkout-btn">
              Passer la commande →
            </a>

            <a routerLink="/catalog" class="continue-shopping">
              ← Continuer mes achats
            </a>

            <button class="btn btn-danger btn-sm clear-btn" (click)="clearCart()">
              Vider le panier
            </button>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .cart-page {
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

    .empty-icon {
      font-size: 5rem;
      margin-bottom: 1.5rem;
      opacity: 0.4;
    }

    .empty-title {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .empty-desc {
      color: var(--text-secondary);
      margin-bottom: 2rem;
      max-width: 400px;
      margin-left: auto;
      margin-right: auto;
    }

    /* Cart Layout */
    .cart-layout {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 2rem;
      align-items: start;
    }

    /* Cart Items */
    .cart-items {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .cart-item {
      display: grid;
      grid-template-columns: 80px 1fr auto auto auto;
      gap: 1.25rem;
      align-items: center;
      padding: 1.25rem;
    }

    .item-image {
      width: 80px;
      height: 80px;
      border-radius: var(--radius-md);
      overflow: hidden;
      flex-shrink: 0;
    }

    .item-img-placeholder {
      width: 100%;
      height: 100%;
      background: var(--gradient-card);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .item-img-icon { font-size: 2rem; opacity: 0.5; }

    .item-info {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      min-width: 0;
    }

    .item-title {
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--text-primary);
      text-decoration: none;
      transition: color var(--transition-fast);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &:hover { color: var(--accent-primary-light); }
    }

    .item-publisher {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .item-platforms {
      display: flex;
      gap: 0.3rem;
      flex-wrap: wrap;
    }

    /* Quantity Controls */
    .item-quantity {
      display: flex;
      align-items: center;
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .qty-btn {
      width: 34px;
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      color: var(--text-secondary);
      transition: all var(--transition-fast);

      &:hover:not(:disabled) {
        background: var(--bg-glass-hover);
        color: var(--text-primary);
      }

      &:disabled { opacity: 0.3; }
    }

    .qty-value {
      width: 34px;
      text-align: center;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .item-price {
      text-align: right;
      min-width: 100px;
    }

    .price-total {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 1rem;
      color: var(--accent-secondary-light);
    }

    .price-unit {
      display: block;
      font-size: 0.7rem;
      color: var(--text-muted);
      margin-top: 0.15rem;
    }

    .item-remove {
      color: var(--text-muted);
      padding: 0.4rem;
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);

      &:hover {
        color: var(--accent-danger);
        background: rgba(239, 68, 68, 0.1);
      }
    }

    /* Summary */
    .cart-summary {
      position: sticky;
      top: calc(var(--navbar-height) + 1rem);
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .summary-title {
      font-size: 1.15rem;
      font-weight: 700;
    }

    .summary-lines {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .summary-line {
      display: flex;
      justify-content: space-between;
      font-size: 0.88rem;
      color: var(--text-secondary);
    }

    .free-shipping {
      color: var(--accent-success);
      font-weight: 500;
    }

    .summary-divider {
      height: 1px;
      background: var(--border-subtle);
    }

    .summary-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
    }

    .total-price {
      font-family: var(--font-heading);
      font-size: 1.6rem;
      font-weight: 800;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .checkout-btn {
      width: 100%;
      font-weight: 600;
    }

    .continue-shopping {
      text-align: center;
      font-size: 0.82rem;
      color: var(--text-secondary);
      transition: color var(--transition-fast);

      &:hover { color: var(--text-primary); }
    }

    .clear-btn {
      width: 100%;
      margin-top: 0.5rem;
    }

    @media (max-width: 900px) {
      .cart-layout {
        grid-template-columns: 1fr;
      }

      .cart-item {
        grid-template-columns: 64px 1fr auto;
        gap: 0.85rem;
      }

      .item-quantity { grid-column: 2; }
      .item-price { grid-column: 3; grid-row: 1 / 3; align-self: center; }
      .item-remove { grid-column: 3; grid-row: 1; justify-self: end; }

      .cart-summary {
        position: static;
      }
    }

    @media (max-width: 600px) {
      .page-title { font-size: 1.6rem; }

      .cart-item {
        grid-template-columns: 1fr auto;
        gap: 0.75rem;
      }

      .item-image { display: none; }
      .item-quantity { grid-column: 1; justify-self: start; }
      .item-price { grid-column: 2; grid-row: 1; }
      .item-remove { grid-column: 2; grid-row: 2; justify-self: end; }
    }
  `]
})
export class CartComponent {
  cart = inject(CartService);

  updateQty(item: CartItem, newQty: number): void {
    this.cart.updateQuantity(item.jeu.id, newQty);
  }

  removeItem(gameId: number): void {
    this.cart.removeItem(gameId);
  }

  clearCart(): void {
    this.cart.clear();
  }
}
