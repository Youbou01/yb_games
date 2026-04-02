import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { GameService } from '../../core/services/game.service';
import { CartService } from '../../core/services/cart.service';
import { Game } from '../../core/models/models';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-game-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    @if (loading()) {
      <div class="detail-page container">
        <div class="detail-skeleton">
          <div class="skeleton" style="aspect-ratio:1;max-width:400px;border-radius:1rem"></div>
          <div>
            <div class="skeleton" style="height:2rem;width:60%;margin-bottom:1rem"></div>
            <div class="skeleton" style="height:1rem;width:40%;margin-bottom:2rem"></div>
            <div class="skeleton" style="height:4rem;width:100%"></div>
          </div>
        </div>
      </div>
    } @else if (game()) {
      <div class="detail-page container">
        <a routerLink="/catalog" class="back-link">← Retour au catalogue</a>

        <div class="detail-grid">
          <div class="detail-image">
            <div class="image-placeholder">
              <span class="img-icon">🎮</span>
              <span class="img-title">{{ game()!.titre }}</span>
            </div>
            @if (game()!.enAlerte) {
              <div class="alert-badge badge-danger">⚠️ Stock limité — Plus que {{ game()!.quantiteEnStock }} en stock</div>
            }
          </div>

          <div class="detail-info">
            <div class="detail-genres">
              @for (genre of game()!.genres; track genre.id) {
                <span class="badge badge-purple">{{ genre.nom }}</span>
              }
            </div>

            <h1 class="detail-title">{{ game()!.titre }}</h1>
            <p class="detail-publisher">par <strong>{{ game()!.editeur }}</strong></p>

            <div class="detail-platforms">
              @for (plat of game()!.plateformes; track plat.id) {
                <span class="platform-badge">{{ plat.nom }}</span>
              }
            </div>

            <p class="detail-description">{{ game()!.description }}</p>

            <div class="detail-meta">
              @if (game()!.dateDeParution) {
                <div class="meta-item">
                  <span class="meta-label">Date de sortie</span>
                  <span class="meta-value">{{ game()!.dateDeParution }}</span>
                </div>
              }
              <div class="meta-item">
                <span class="meta-label">Stock</span>
                <span class="meta-value" [class.text-danger]="game()!.enAlerte">
                  {{ game()!.quantiteEnStock }} unités
                </span>
              </div>
            </div>

            <div class="purchase-section">
              <div class="detail-price">
                {{ game()!.prix | number:'1.2-2' }}
                <span class="currency">€</span>
              </div>

              <div class="purchase-actions">
                <div class="quantity-control">
                  <button class="qty-btn" (click)="decrementQty()" [disabled]="quantity() <= 1">−</button>
                  <span class="qty-value">{{ quantity() }}</span>
                  <button class="qty-btn" (click)="incrementQty()" [disabled]="quantity() >= game()!.quantiteEnStock">+</button>
                </div>
                <button
                  class="btn btn-primary btn-lg add-to-cart-btn"
                  (click)="addToCart()"
                  [disabled]="game()!.quantiteEnStock === 0">
                  @if (game()!.quantiteEnStock === 0) {
                    Rupture de stock
                  } @else {
                    🛒 Ajouter au panier
                  }
                </button>
              </div>

              @if (addedToCart()) {
                <div class="added-notice animate-fade-in">
                  ✅ Ajouté au panier !
                  <a routerLink="/cart">Voir le panier →</a>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .detail-page {
      padding: 2rem 0 4rem;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      color: var(--text-secondary);
      font-size: 0.85rem;
      margin-bottom: 2rem;
      transition: color var(--transition-fast);

      &:hover { color: var(--text-primary); }
    }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3rem;
      animation: fadeIn 0.5s ease;
    }

    .detail-image {
      position: relative;
    }

    .image-placeholder {
      aspect-ratio: 3/4;
      border-radius: var(--radius-xl);
      background: var(--gradient-card);
      border: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
    }

    .img-icon { font-size: 5rem; opacity: 0.4; }
    .img-title {
      font-size: 1.1rem;
      color: var(--text-muted);
      text-align: center;
      padding: 0 2rem;
    }

    .alert-badge {
      margin-top: 1rem;
      padding: 0.6rem 1rem;
      border-radius: var(--radius-md);
      text-align: center;
      font-size: 0.85rem;
    }

    .detail-info {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .detail-genres {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }

    .detail-title {
      font-size: 2.2rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.15;
    }

    .detail-publisher {
      color: var(--text-secondary);
      font-size: 0.95rem;

      strong { color: var(--text-primary); }
    }

    .detail-platforms {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }

    .detail-description {
      color: var(--text-secondary);
      line-height: 1.75;
      font-size: 0.95rem;
    }

    .detail-meta {
      display: flex;
      gap: 2rem;
      padding: 1rem 0;
      border-top: 1px solid var(--border-subtle);
      border-bottom: 1px solid var(--border-subtle);
    }

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .meta-label {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }

    .meta-value {
      font-size: 0.9rem;
      font-weight: 500;
    }

    .text-danger { color: var(--accent-danger); }

    .purchase-section {
      margin-top: auto;
    }

    .detail-price {
      font-family: var(--font-heading);
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--accent-secondary-light);
      margin-bottom: 1rem;
    }

    .purchase-actions {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .quantity-control {
      display: flex;
      align-items: center;
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .qty-btn {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      color: var(--text-secondary);
      transition: all var(--transition-fast);

      &:hover:not(:disabled) {
        background: var(--bg-glass-hover);
        color: var(--text-primary);
      }

      &:disabled { opacity: 0.3; }
    }

    .qty-value {
      width: 40px;
      text-align: center;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .add-to-cart-btn {
      flex: 1;

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .added-notice {
      margin-top: 1rem;
      padding: 0.75rem 1rem;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      color: var(--accent-success);
      display: flex;
      align-items: center;
      gap: 0.75rem;

      a {
        margin-left: auto;
        color: var(--accent-success);
        font-weight: 500;
      }
    }

    .detail-skeleton {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3rem;
    }

    @media (max-width: 768px) {
      .detail-grid, .detail-skeleton {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .detail-title { font-size: 1.6rem; }
      .detail-price { font-size: 2rem; }

      .purchase-actions {
        flex-direction: column;
      }

      .add-to-cart-btn { width: 100%; }
    }
  `]
})
export class GameDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private gameService = inject(GameService);
  private cartService = inject(CartService);

  game = signal<Game | null>(null);
  loading = signal(true);
  quantity = signal(1);
  addedToCart = signal(false);

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      this.gameService.getById(id).subscribe({
        next: (game) => {
          this.game.set(game);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    });
  }

  incrementQty(): void {
    if (this.game() && this.quantity() < this.game()!.quantiteEnStock) {
      this.quantity.set(this.quantity() + 1);
    }
  }

  decrementQty(): void {
    if (this.quantity() > 1) {
      this.quantity.set(this.quantity() - 1);
    }
  }

  addToCart(): void {
    if (this.game()) {
      this.cartService.addItem(this.game()!, this.quantity());
      this.addedToCart.set(true);
      setTimeout(() => this.addedToCart.set(false), 3000);
    }
  }
}
