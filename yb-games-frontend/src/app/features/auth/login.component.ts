import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="login-page">
      <div class="login-bg"></div>

      <div class="login-container animate-fade-in">
        <div class="login-card glass-card">
          <div class="login-header">
            <span class="login-logo">🎮</span>
            <h1 class="login-title">Bienvenue sur <span class="gradient-text">YB Games</span></h1>
            <p class="login-subtitle">Connectez-vous pour accéder à votre compte</p>
          </div>

          @if (!isRegistering) {
            <form (ngSubmit)="onLoginSubmit()" class="login-form">
              <div class="form-group">
                <label for="email">Email</label>
                <input id="email" name="email" type="email" [(ngModel)]="email" required class="form-control">
              </div>
              <div class="form-group">
                <label for="password">Mot de passe</label>
                <input id="password" name="password" type="password" [(ngModel)]="password" required class="form-control">
              </div>

              <button type="submit" class="submit-btn btn-primary">
                Se connecter
              </button>
            </form>
            <div class="mode-switch">
              Pas encore de compte ? <a (click)="isRegistering = true">S'inscrire</a>
            </div>
          } @else {
            <form (ngSubmit)="onRegisterSubmit()" class="login-form">
              <div class="form-group">
                <label for="regNom">Nom</label>
                <input id="regNom" name="regNom" type="text" [(ngModel)]="regNom" required class="form-control">
              </div>
              <div class="form-group">
                <label for="regPrenom">Prénom</label>
                <input id="regPrenom" name="regPrenom" type="text" [(ngModel)]="regPrenom" required class="form-control">
              </div>
              <div class="form-group">
                <label for="regEmail">Email</label>
                <input id="regEmail" name="regEmail" type="email" [(ngModel)]="email" required class="form-control">
              </div>
              <div class="form-group">
                <label for="regPassword">Mot de passe</label>
                <input id="regPassword" name="regPassword" type="password" [(ngModel)]="password" required class="form-control">
              </div>

              <button type="submit" class="submit-btn btn-primary">
                S'inscrire
              </button>
            </form>
            <div class="mode-switch">
               Déjà un compte ? <a (click)="isRegistering = false">Se connecter</a>
            </div>
          }

          @if (error()) {
            <div class="error-msg animate-fade-in">
              ⚠️ {{ error() }}
            </div>
          }

          <p class="login-footer">
            En vous connectant, vous acceptez nos
            <a href="#">Conditions d'utilisation</a> et notre
            <a href="#">Politique de confidentialité</a>.
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: calc(100dvh - var(--navbar-height));
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      padding: 2rem;
    }

    .login-bg {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse at 30% 20%, rgba(124, 58, 237, 0.15) 0%, transparent 50%),
        radial-gradient(ellipse at 70% 80%, rgba(6, 182, 212, 0.1) 0%, transparent 50%);
      pointer-events: none;
    }

    .login-container {
      position: relative;
      width: 100%;
      max-width: 440px;
    }

    .login-card {
      padding: 2.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .login-header {
      text-align: center;
    }

    .login-logo {
      font-size: 3rem;
      display: block;
      margin-bottom: 1rem;
    }

    .login-title {
      font-size: 1.6rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 0.4rem;
    }

    .gradient-text {
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .login-subtitle {
      color: var(--text-secondary);
      font-size: 0.88rem;
    }

    /* Form Styles */
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .form-group label {
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .form-control {
      padding: 0.6rem 0.8rem;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      background: var(--bg-component);
      color: var(--text-primary);
    }

    .submit-btn {
      margin-top: 0.5rem;
      padding: 0.75rem;
      border-radius: var(--radius-sm);
      font-weight: 600;
      border: none;
      background: var(--accent-primary);
      color: white;
      cursor: pointer;
    }

    .mode-switch {
      text-align: center;
      margin-top: 1rem;
      font-size: 0.9rem;
    }

    .mode-switch a {
      color: var(--accent-primary);
      cursor: pointer;
      text-decoration: underline;
    }

    /* Google Button */
    .google-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      width: 100%;
      padding: 0.85rem 1.5rem;
      background: white;
      color: #1f1f1f;
      border-radius: var(--radius-md);
      font-weight: 600;
      font-size: 0.9rem;
      transition: all var(--transition-fast);
      box-shadow: 0 1px 3px rgba(0,0,0,0.3);

      &:hover {
        background: #f8f9fa;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        transform: translateY(-1px);
      }

      &:active { transform: translateY(0); }
    }

    /* Divider */
    .divider {
      display: flex;
      align-items: center;
      gap: 1rem;
      color: var(--text-muted);
      font-size: 0.78rem;

      &::before, &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--border-subtle);
      }
    }

    /* Dev Login */
    .dev-login {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .dev-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-align: center;
    }

    .dev-accounts {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .dev-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 0.75rem 1rem;
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);

      &:hover {
        border-color: var(--border-accent);
        background: var(--bg-glass-hover);
        transform: translateY(-1px);
      }
    }

    .dev-btn-inner {
      display: flex;
      align-items: center;
      gap: 0.65rem;
    }

    .dev-avatar { font-size: 1.4rem; }

    .dev-info {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.1rem;
    }

    .dev-name {
      font-size: 0.85rem;
      font-weight: 600;
    }

    .dev-email {
      font-size: 0.7rem;
      color: var(--text-muted);
    }

    .dev-role {
      flex-shrink: 0;
    }

    /* Error */
    .error-msg {
      padding: 0.85rem 1rem;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: var(--radius-md);
      color: var(--accent-danger);
      font-size: 0.85rem;
      text-align: center;
    }

    /* Footer */
    .login-footer {
      text-align: center;
      font-size: 0.72rem;
      color: var(--text-muted);
      line-height: 1.6;

      a {
        color: var(--accent-primary-light);
        &:hover { text-decoration: underline; }
      }
    }

    @media (max-width: 500px) {
      .login-card { padding: 1.75rem; }
      .login-title { font-size: 1.3rem; }
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  error = signal('');

  isRegistering = false;
  email = '';
  password = '';
  regNom = '';
  regPrenom = '';

  onLoginSubmit(): void {
    this.error.set('');

    if (!this.email || !this.password) {
      this.error.set('Veuillez remplir tous les champs');
      return;
    }

    this.auth.login({
      email: this.email,
      motDePasse: this.password
    }).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: () => {
        this.error.set('Échec de la connexion');
      }
    });
  }

  onRegisterSubmit(): void {
    this.error.set('');

    if (!this.email || !this.password || !this.regNom || !this.regPrenom) {
      this.error.set('Veuillez remplir tous les champs');
      return;
    }

    this.auth.signup({
      nom: this.regNom,
      prenom: this.regPrenom,
      email: this.email,
      motDePasse: this.password
    }).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: () => {
        this.error.set("Échec de l'inscription");
      }
    });
  }

  loginWithGoogle(): void {
    this.error.set('');
    // In production, this would use Google Identity Services
    // For demo, show a message
    this.error.set('Google OAuth nécessite une configuration. Utilisez les comptes de test ci-dessous.');
  }

  devLogin(email: string): void {
    this.error.set('');
    this.auth.devLogin(email);

    // Wait a bit for the auth to complete, then redirect
    setTimeout(() => {
      if (this.auth.isLoggedIn()) {
        this.router.navigate(['/']);
      }
    }, 1000);
  }
}
