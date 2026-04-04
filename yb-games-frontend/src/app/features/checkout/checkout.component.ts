import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="checkout-page container">
      <h1 class="page-title">
        <span class="title-icon">💳</span>
        <span class="gradient-text">Paiement</span>
      </h1>

      @if (cart.isEmpty()) {
        <div class="empty-state animate-fade-in">
          <div class="empty-icon">🛒</div>
          <h2>Panier vide</h2>
          <p class="empty-desc">Ajoutez des jeux à votre panier avant de passer commande.</p>
          <a routerLink="/catalog" class="btn btn-primary btn-lg">Explorer le catalogue</a>
        </div>
      } @else if (orderSuccess()) {
        <div class="success-state animate-fade-in">
          <div class="success-icon">✅</div>
          <h2 class="success-title">Commande confirmée !</h2>
          <p class="success-desc">Votre commande #{{ orderId() }} a été enregistrée avec succès.</p>
          <div class="success-actions">
            <a routerLink="/orders" class="btn btn-primary btn-lg">Voir mes commandes</a>
            <a routerLink="/catalog" class="btn btn-secondary">Continuer mes achats</a>
          </div>
        </div>
      } @else {
        <div class="checkout-layout">
          <!-- Order Summary -->
          <div class="checkout-summary">
            <div class="section-card glass-card">
              <h2 class="section-title">Récapitulatif de commande</h2>
              <div class="order-items">
                @for (item of cart.items(); track item.jeu.id) {
                  <div class="order-item">
                    <div class="order-item-image">
                      <span class="oi-icon">🎮</span>
                    </div>
                    <div class="order-item-info">
                      <span class="order-item-name">{{ item.jeu.titre }}</span>
                      <span class="order-item-qty">Qty: {{ item.quantite }}</span>
                    </div>
                    <span class="order-item-price">{{ item.jeu.prix * item.quantite | number:'1.2-2' }} €</span>
                  </div>
                }
              </div>

              <div class="order-totals">
                <div class="total-line">
                  <span>Sous-total</span>
                  <span>{{ cart.total() | number:'1.2-2' }} €</span>
                </div>
                <div class="total-line">
                  <span>Livraison</span>
                  <span class="free-badge">Gratuite</span>
                </div>
                <div class="total-line total-final">
                  <span>Total</span>
                  <span class="total-amount">{{ cart.total() | number:'1.2-2' }} €</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Payment Section -->
          <div class="checkout-payment">
            <div class="section-card glass-card">
              <h2 class="section-title">Informations de livraison</h2>

              <div class="form-group">
                <label class="form-label">Adresse de livraison</label>
                <textarea
                  class="form-input form-textarea"
                  placeholder="Entrez votre adresse complète..."
                  rows="3"
                  (input)="onAddressInput($event)"
                ></textarea>
              </div>
            </div>

            <div class="section-card glass-card">
              <h2 class="section-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                  <rect width="22" height="16" x="1" y="4" rx="2" ry="2"/>
                  <path d="M1 10h22"/>
                </svg>
                Paiement sécurisé
              </h2>

              <div class="stripe-info">
                <div class="stripe-badge">
                  <span class="stripe-logo">💳 Stripe</span>
                  <span class="stripe-text">Paiement sécurisé par Stripe</span>
                </div>
                <p class="stripe-note">
                  Le paiement sera traité de manière sécurisée via Stripe.
                  Vos informations bancaires ne sont jamais stockées sur nos serveurs.
                </p>
              </div>

              <!-- Simulated card form for demo -->
              <div class="card-form">
                <div class="form-group">
                  <label class="form-label">Numéro de carte</label>
                  <input type="text" class="form-input" placeholder="4242 4242 4242 4242" maxlength="19" />
                </div>
                <div class="card-row">
                  <div class="form-group">
                    <label class="form-label">Expiration</label>
                    <input type="text" class="form-input" placeholder="MM/AA" maxlength="5" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">CVC</label>
                    <input type="text" class="form-input" placeholder="123" maxlength="4" />
                  </div>
                </div>
              </div>
            </div>

            <button
              class="btn btn-primary btn-lg pay-btn"
              [disabled]="processing()"
              (click)="placeOrder()">
              @if (processing()) {
                <span class="spinner"></span>
                Traitement en cours...
              } @else {
                🔒 Payer {{ cart.total() | number:'1.2-2' }} €
              }
            </button>

            @if (error()) {
              <div class="error-msg animate-fade-in">
                ⚠️ {{ error() }}
              </div>
            }

            @if (successMessage()) {
              <div class="success-msg animate-fade-in">
                ✅ {{ successMessage() }}
              </div>
            }

            <p class="secure-note">
              🔐 Connexion chiffrée SSL/TLS — Vos données sont protégées
            </p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkout-page {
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

    /* Empty / Success States */
    .empty-state, .success-state {
      text-align: center;
      padding: 5rem 2rem;
    }

    .empty-icon, .success-icon { font-size: 4rem; margin-bottom: 1.5rem; }
    .empty-desc, .success-desc { color: var(--text-secondary); margin: 0.5rem auto 2rem; max-width: 400px; }

    .success-title { font-size: 1.8rem; margin-bottom: 0.5rem; }
    .success-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }

    /* Layout */
    .checkout-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      align-items: start;
    }

    .section-card {
      padding: 1.75rem;
      margin-bottom: 1.5rem;
    }

    .section-title {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    /* Order Items */
    .order-items {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .order-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid var(--border-subtle);
    }

    .order-item:last-child { border-bottom: none; }

    .order-item-image {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-sm);
      background: var(--gradient-card);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .oi-icon { font-size: 1.4rem; opacity: 0.5; }

    .order-item-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .order-item-name {
      font-size: 0.85rem;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .order-item-qty {
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .order-item-price {
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--accent-secondary-light);
      flex-shrink: 0;
    }

    /* Totals */
    .order-totals {
      margin-top: 1.25rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .total-line {
      display: flex;
      justify-content: space-between;
      font-size: 0.88rem;
      color: var(--text-secondary);
    }

    .total-final {
      font-weight: 700;
      font-size: 1rem;
      color: var(--text-primary);
      margin-top: 0.5rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--border-subtle);
    }

    .total-amount {
      font-family: var(--font-heading);
      font-size: 1.3rem;
      font-weight: 800;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .free-badge {
      color: var(--accent-success);
      font-weight: 500;
    }

    /* Form */
    .form-group {
      margin-bottom: 1rem;
    }

    .form-label {
      display: block;
      font-size: 0.78rem;
      font-weight: 500;
      color: var(--text-secondary);
      margin-bottom: 0.4rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .form-textarea {
      resize: vertical;
      min-height: 80px;
    }

    /* Stripe Section */
    .stripe-info {
      margin-bottom: 1.5rem;
    }

    .stripe-badge {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      background: rgba(99, 91, 255, 0.08);
      border: 1px solid rgba(99, 91, 255, 0.15);
      border-radius: var(--radius-md);
      margin-bottom: 0.75rem;
    }

    .stripe-logo {
      font-weight: 700;
      font-size: 0.95rem;
      color: #635bff;
    }

    .stripe-text {
      font-size: 0.78rem;
      color: var(--text-secondary);
    }

    .stripe-note {
      font-size: 0.78rem;
      color: var(--text-muted);
      line-height: 1.6;
    }

    /* Card Form */
    .card-form {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .card-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    /* Pay Button */
    .pay-btn {
      width: 100%;
      font-weight: 700;
      font-size: 1.05rem;
      padding: 1rem;
      margin-bottom: 0.75rem;

      &:disabled {
        opacity: 0.7;
        cursor: wait;
      }
    }

    .spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .error-msg {
      padding: 0.85rem 1rem;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: var(--radius-md);
      color: var(--accent-danger);
      font-size: 0.85rem;
      margin-bottom: 0.75rem;
    }

    .success-msg {
      padding: 0.85rem 1rem;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      border-radius: var(--radius-md);
      color: var(--accent-success);
      font-size: 0.85rem;
      margin-bottom: 0.75rem;
    }

    .secure-note {
      text-align: center;
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    @media (max-width: 768px) {
      .checkout-layout {
        grid-template-columns: 1fr;
      }

      .page-title { font-size: 1.6rem; }
    }
  `]
})
export class CheckoutComponent implements OnInit {
  cart = inject(CartService);
  private orderService = inject(OrderService);
  private paymentService = inject(PaymentService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  processing = signal(false);
  error = signal('');
  successMessage = signal('');
  orderSuccess = signal(false);
  orderId = signal<number | null>(null);
  deliveryAddress = signal('');

  ngOnInit(): void {
    // Check if we're returning from a successful payment
    this.route.queryParams.subscribe(params => {
      const orderIdParam = params['orderId'];
      const sessionId = params['session_id'];
      const isSuccess = params['success'] === 'true';
      const isCanceled = params['canceled'] === 'true';

      if (isSuccess && orderIdParam && sessionId) {
        const orderId = +orderIdParam;
        this.processing.set(true);
        this.paymentService.verifyCheckoutSession(orderId, sessionId).subscribe({
          next: (statusResponse) => {
            if (statusResponse.status === 'succeeded') {
              this.orderId.set(orderId);
              this.orderSuccess.set(true);
              this.successMessage.set('Paiement validé avec succès via Stripe.');
              this.cart.clear();
            } else {
              this.error.set(statusResponse.message || 'Paiement non confirmé.');
            }
            this.processing.set(false);
            this.clearQueryParams();
          },
          error: (err) => {
            this.processing.set(false);
            this.error.set(err.error?.message || 'Erreur lors de la validation du paiement Stripe.');
            this.clearQueryParams();
          }
        });
      } else if (isCanceled) {
        this.error.set('Paiement annulé. Vous pouvez réessayer.');
        this.clearQueryParams();
      }
    });
  }

  onAddressInput(event: Event): void {
    this.deliveryAddress.set((event.target as HTMLTextAreaElement).value);
  }

  placeOrder(): void {
    if (this.cart.isEmpty()) return;
    if (!this.deliveryAddress()) {
      this.error.set('Veuillez entrer une adresse de livraison');
      return;
    }

    this.processing.set(true);
    this.error.set('');

    const items = this.cart.items().map(item => ({
      jeuId: item.jeu.id,
      quantite: item.quantite
    }));

    // Step 1: Create the order
    this.orderService.createOrder(items).subscribe({
      next: (order) => {
        // Step 2: Create checkout session and redirect to Stripe hosted page
        this.paymentService.createCheckoutSession(order.id).subscribe({
          next: (checkoutSession) => {
            if (!checkoutSession.checkoutUrl) {
              this.processing.set(false);
              this.error.set('URL Stripe Checkout manquante.');
              return;
            }
            window.location.href = checkoutSession.checkoutUrl;
          },
          error: (err) => {
            this.processing.set(false);
            this.error.set(err.error?.message || 'Erreur lors de la redirection vers Stripe');
          }
        });
      },
      error: (err) => {
        this.processing.set(false);
        this.error.set(err.error?.message || 'Une erreur est survenue lors du traitement de votre commande.');
      }
    });
  }

  private clearQueryParams(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true
    });
  }
}
