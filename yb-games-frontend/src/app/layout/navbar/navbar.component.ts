import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-inner container">
        <a routerLink="/" class="logo">
          <span class="logo-icon">🎮</span>
          <span class="logo-text">YB<span class="logo-accent">Games</span></span>
        </a>

        <div class="nav-search">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Rechercher un jeu..."
            class="search-input"
            (keydown.enter)="onSearch($event)"
          />
        </div>

        <div class="nav-actions">
          <a routerLink="/catalog" routerLinkActive="active" class="nav-link">Catalogue</a>

          @if (auth.isManager()) {
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">Dashboard</a>
          }

          <button class="cart-btn" routerLink="/cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
              <path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            @if (cart.itemCount() > 0) {
              <span class="cart-badge">{{ cart.itemCount() }}</span>
            }
          </button>

          @if (auth.isLoggedIn()) {
            <div class="user-menu">
              <button class="user-btn" (click)="toggleMenu()">
                @if (auth.currentUser()?.avatarUrl) {
                  <img [src]="auth.currentUser()!.avatarUrl" class="user-avatar" alt="Avatar" />
                } @else {
                  <div class="user-avatar-placeholder">
                    {{ auth.currentUser()!.prenom?.charAt(0) || 'U' }}
                  </div>
                }
              </button>
              @if (menuOpen()) {
                <div class="dropdown-menu">
                  <div class="dropdown-header">
                    <strong>{{ auth.currentUser()!.prenom }} {{ auth.currentUser()!.nom }}</strong>
                    <span class="dropdown-email">{{ auth.currentUser()!.email }}</span>
                  </div>
                  <div class="dropdown-divider"></div>
                  <a routerLink="/orders" class="dropdown-item" (click)="menuOpen.set(false)">
                    📦 Mes commandes
                  </a>
                  <button class="dropdown-item" (click)="onLogout()">
                    🚪 Déconnexion
                  </button>
                </div>
              }
            </div>
          } @else {
            <a routerLink="/login" class="btn btn-primary btn-sm">Connexion</a>
          }
        </div>

        <button class="mobile-toggle" (click)="mobileMenuOpen.set(!mobileMenuOpen())">
          <span></span><span></span><span></span>
        </button>
      </div>

      @if (mobileMenuOpen()) {
        <div class="mobile-menu">
          <a routerLink="/catalog" class="mobile-link" (click)="mobileMenuOpen.set(false)">Catalogue</a>
          <a routerLink="/cart" class="mobile-link" (click)="mobileMenuOpen.set(false)">Panier ({{ cart.itemCount() }})</a>
          @if (auth.isManager()) {
            <a routerLink="/dashboard" class="mobile-link" (click)="mobileMenuOpen.set(false)">Dashboard</a>
          }
          @if (auth.isLoggedIn()) {
            <a routerLink="/orders" class="mobile-link" (click)="mobileMenuOpen.set(false)">Mes commandes</a>
            <button class="mobile-link" (click)="onLogout()">Déconnexion</button>
          } @else {
            <a routerLink="/login" class="mobile-link" (click)="mobileMenuOpen.set(false)">Connexion</a>
          }
        </div>
      }
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      background: rgba(10, 14, 39, 0.85);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border-subtle);
      height: var(--navbar-height);
    }

    .navbar-inner {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      height: 100%;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      flex-shrink: 0;
    }

    .logo-icon {
      font-size: 1.75rem;
    }

    .logo-text {
      font-family: var(--font-heading);
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }

    .logo-accent {
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .nav-search {
      flex: 1;
      max-width: 420px;
      position: relative;
    }

    .search-icon {
      position: absolute;
      left: 0.85rem;
      top: 50%;
      transform: translateY(-50%);
      width: 16px;
      height: 16px;
      color: var(--text-muted);
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      padding: 0.55rem 1rem 0.55rem 2.5rem;
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-full);
      color: var(--text-primary);
      font-size: 0.85rem;
      transition: all var(--transition-fast);

      &::placeholder { color: var(--text-muted); }
      &:focus {
        border-color: var(--accent-primary);
        box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
      }
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-shrink: 0;
    }

    .nav-link {
      color: var(--text-secondary);
      font-size: 0.875rem;
      font-weight: 500;
      padding: 0.4rem 0.75rem;
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
      text-decoration: none;

      &:hover, &.active {
        color: var(--text-primary);
        background: var(--bg-glass);
      }
    }

    .cart-btn {
      position: relative;
      color: var(--text-secondary);
      padding: 0.4rem;
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);

      &:hover {
        color: var(--text-primary);
        background: var(--bg-glass);
      }
    }

    .cart-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      background: var(--gradient-primary);
      color: white;
      font-size: 0.6rem;
      font-weight: 700;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-menu { position: relative; }

    .user-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      overflow: hidden;
      border: 2px solid var(--border-subtle);
      transition: border-color var(--transition-fast);
      padding: 0;

      &:hover { border-color: var(--accent-primary); }
    }

    .user-avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .user-avatar-placeholder {
      width: 100%;
      height: 100%;
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.85rem;
      color: white;
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 220px;
      background: var(--bg-secondary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      overflow: hidden;
      animation: fadeIn 0.2s ease;
    }

    .dropdown-header {
      padding: 0.85rem 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;

      strong {
        font-size: 0.85rem;
        color: var(--text-primary);
      }
    }

    .dropdown-email {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .dropdown-divider {
      height: 1px;
      background: var(--border-subtle);
    }

    .dropdown-item {
      display: block;
      width: 100%;
      padding: 0.65rem 1rem;
      font-size: 0.85rem;
      color: var(--text-secondary);
      text-align: left;
      text-decoration: none;
      transition: all var(--transition-fast);
      border: none;
      background: none;
      cursor: pointer;

      &:hover {
        background: var(--bg-glass);
        color: var(--text-primary);
      }
    }

    .mobile-toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      padding: 0.5rem;

      span {
        display: block;
        width: 20px;
        height: 2px;
        background: var(--text-secondary);
        border-radius: 2px;
        transition: all var(--transition-fast);
      }
    }

    .mobile-menu {
      display: none;
      flex-direction: column;
      padding: 1rem var(--space-lg);
      border-top: 1px solid var(--border-subtle);
      animation: slideInUp 0.2s ease;
    }

    .mobile-link {
      padding: 0.75rem 0;
      color: var(--text-secondary);
      font-size: 0.9rem;
      text-decoration: none;
      border: none;
      background: none;
      text-align: left;
      cursor: pointer;
      transition: color var(--transition-fast);
      border-bottom: 1px solid var(--border-subtle);

      &:hover { color: var(--text-primary); }
    }

    @media (max-width: 768px) {
      .nav-search { display: none; }
      .nav-actions { display: none; }
      .mobile-toggle { display: flex; }
      .mobile-menu { display: flex; }
    }
  `]
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  private router = inject(Router);

  menuOpen = signal(false);
  mobileMenuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.set(!this.menuOpen());
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value.trim()) {
      this.router.navigate(['/catalog'], { queryParams: { search: input.value.trim() } });
      input.value = '';
    }
  }

  onLogout(): void {
    this.auth.logout();
    this.menuOpen.set(false);
    this.mobileMenuOpen.set(false);
    this.router.navigate(['/']);
  }
}
