import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink],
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

          <!-- Google Sign-In -->
          <button class="google-btn" (click)="loginWithGoogle()">
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continuer avec Google
          </button>

          <div class="divider">
            <span>ou</span>
          </div>

          <!-- Dev Login for testing -->
          <div class="dev-login">
            <p class="dev-label">🧪 Mode développement</p>
            <div class="dev-accounts">
              <button class="dev-btn" (click)="devLogin('client@ybgames.com')">
                <div class="dev-btn-inner">
                  <span class="dev-avatar">👤</span>
                  <div class="dev-info">
                    <span class="dev-name">Client Test</span>
                    <span class="dev-email">client&#64;ybgames.com</span>
                  </div>
                </div>
                <span class="dev-role badge badge-info">Client</span>
              </button>

              <button class="dev-btn" (click)="devLogin('manager@ybgames.com')">
                <div class="dev-btn-inner">
                  <span class="dev-avatar">👑</span>
                  <div class="dev-info">
                    <span class="dev-name">Manager Test</span>
                    <span class="dev-email">manager&#64;ybgames.com</span>
                  </div>
                </div>
                <span class="dev-role badge badge-purple">Manager</span>
              </button>
            </div>
          </div>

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
