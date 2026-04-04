import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-manager-login',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-bg"></div>

      <div class="login-container animate-fade-in">
        <div class="login-card glass-card">
          <div class="login-header">
            <span class="login-logo">👑</span>
            <h1 class="login-title"><span class="gradient-text">Accès Manager</span></h1>
            <p class="login-subtitle">Connectez-vous à votre espace d'administration</p>
          </div>

          <form (ngSubmit)="onSubmit()" class="login-form">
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

          @if (error()) {
            <div class="error-msg animate-fade-in">
              ⚠️ {{ error() }}
            </div>
          }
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
  `]
})
export class ManagerLoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  error = signal('');

  email = '';
  password = '';

  onSubmit(): void {
    this.error.set('');

    if (!this.email || !this.password) {
      this.error.set('Veuillez remplir tous les champs');
      return;
    }

    this.auth.managerLogin({
      email: this.email,
      motDePasse: this.password
    }).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.error.set('Échec de la connexion');
      }
    });
  }
}
