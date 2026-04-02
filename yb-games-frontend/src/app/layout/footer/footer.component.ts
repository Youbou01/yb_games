import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="footer-inner container">
        <div class="footer-brand">
          <span class="footer-logo">🎮 YB<span class="accent">Games</span></span>
          <p class="footer-desc">Votre boutique de jeux vidéo en ligne. Les meilleurs titres au meilleur prix.</p>
        </div>

        <div class="footer-links">
          <div class="footer-col">
            <h4>Navigation</h4>
            <a routerLink="/catalog">Catalogue</a>
            <a routerLink="/cart">Panier</a>
            <a routerLink="/orders">Commandes</a>
          </div>
          <div class="footer-col">
            <h4>Informations</h4>
            <a href="#">À propos</a>
            <a href="#">Contact</a>
            <a href="#">CGU</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom container">
        <span>© {{ currentYear }} YB Games. Tous droits réservés.</span>
        <span class="footer-tech">Angular 21 + Spring Boot</span>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--bg-secondary);
      border-top: 1px solid var(--border-subtle);
      margin-top: auto;
    }

    .footer-inner {
      display: flex;
      justify-content: space-between;
      gap: 3rem;
      padding-top: 3rem;
      padding-bottom: 2rem;
    }

    .footer-brand {
      max-width: 300px;
    }

    .footer-logo {
      font-family: var(--font-heading);
      font-size: 1.3rem;
      font-weight: 700;
      color: var(--text-primary);

      .accent {
        background: var(--gradient-primary);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    .footer-desc {
      margin-top: 0.75rem;
      font-size: 0.85rem;
      color: var(--text-muted);
      line-height: 1.6;
    }

    .footer-links {
      display: flex;
      gap: 3rem;
    }

    .footer-col {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;

      h4 {
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
      }

      a {
        font-size: 0.85rem;
        color: var(--text-muted);
        transition: color var(--transition-fast);

        &:hover { color: var(--text-primary); }
      }
    }

    .footer-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 1.5rem;
      padding-bottom: 1.5rem;
      border-top: 1px solid var(--border-subtle);
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .footer-tech {
      opacity: 0.5;
    }

    @media (max-width: 768px) {
      .footer-inner { flex-direction: column; gap: 2rem; }
      .footer-links { gap: 2rem; }
      .footer-bottom { flex-direction: column; gap: 0.5rem; text-align: center; }
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
