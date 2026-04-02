import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { GameService } from '../../core/services/game.service';
import { CartService } from '../../core/services/cart.service';
import { Game, Genre, Plateforme } from '../../core/models/models';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="catalog-page">
      <!-- Hero Section -->
      <section class="hero">
        <div class="hero-bg"></div>
        <div class="container hero-content">
          <h1 class="hero-title">
            Découvrez les <span class="gradient-text">meilleurs jeux</span>
          </h1>
          <p class="hero-subtitle">Explorez notre catalogue de jeux vidéo premium pour toutes les plateformes</p>
        </div>
      </section>

      <div class="catalog-body container">
        <!-- Filters Sidebar -->
        <aside class="filters-sidebar">
          <div class="filter-section">
            <h3 class="filter-title">Rechercher</h3>
            <input
              type="text"
              class="form-input"
              placeholder="Nom du jeu..."
              [value]="searchTerm()"
              (input)="onSearchInput($event)"
            />
          </div>

          <div class="filter-section">
            <h3 class="filter-title">Genres</h3>
            <div class="filter-chips">
              <button
                class="chip"
                [class.active]="!selectedGenreId()"
                (click)="selectGenre(undefined)">
                Tous
              </button>
              @for (genre of gameService.genres(); track genre.id) {
                <button
                  class="chip"
                  [class.active]="selectedGenreId() === genre.id"
                  (click)="selectGenre(genre.id)">
                  {{ genre.nom }}
                </button>
              }
            </div>
          </div>

          <div class="filter-section">
            <h3 class="filter-title">Plateformes</h3>
            <div class="filter-chips">
              <button
                class="chip"
                [class.active]="!selectedPlatformeId()"
                (click)="selectPlateforme(undefined)">
                Toutes
              </button>
              @for (plat of gameService.plateformes(); track plat.id) {
                <button
                  class="chip"
                  [class.active]="selectedPlatformeId() === plat.id"
                  (click)="selectPlateforme(plat.id)">
                  {{ plat.nom }}
                </button>
              }
            </div>
          </div>

          <div class="filter-section">
            <h3 class="filter-title">Prix</h3>
            <div class="price-range">
              <input type="number" class="form-input price-input" placeholder="Min" min="0"
                (change)="onPriceChange('min', $event)" />
              <span class="price-separator">—</span>
              <input type="number" class="form-input price-input" placeholder="Max" min="0"
                (change)="onPriceChange('max', $event)" />
            </div>
          </div>
        </aside>

        <!-- Games Grid -->
        <section class="games-section">
          <div class="games-header">
            <p class="results-count">
              @if (totalElements() > 0) {
                {{ totalElements() }} jeux trouvés
              } @else if (!loading()) {
                Aucun jeu trouvé
              }
            </p>
          </div>

          @if (loading()) {
            <div class="games-grid">
              @for (i of [1,2,3,4,5,6,7,8]; track i) {
                <div class="game-card-skeleton">
                  <div class="skeleton skeleton-img"></div>
                  <div class="skeleton skeleton-title"></div>
                  <div class="skeleton skeleton-price"></div>
                </div>
              }
            </div>
          } @else {
            <div class="games-grid">
              @for (game of games(); track game.id; let i = $index) {
                <a [routerLink]="['/game', game.id]" class="game-card" [style.animation-delay]="i * 50 + 'ms'">
                  <div class="card-image">
                    <div class="card-img-placeholder">
                      <span class="card-img-icon">🎮</span>
                      <span class="card-img-text">{{ game.titre }}</span>
                    </div>
                    <div class="card-overlay">
                      <div class="card-platforms">
                        @for (plat of game.plateformes; track plat.id) {
                          <span class="platform-badge">{{ plat.nom }}</span>
                        }
                      </div>
                    </div>
                    @if (game.enAlerte) {
                      <span class="stock-alert">Stock bas</span>
                    }
                  </div>
                  <div class="card-body">
                    <div class="card-genres">
                      @for (genre of game.genres; track genre.id) {
                        <span class="genre-tag">{{ genre.nom }}</span>
                      }
                    </div>
                    <h3 class="card-title">{{ game.titre }}</h3>
                    <p class="card-publisher">{{ game.editeur }}</p>
                    <div class="card-footer">
                      <span class="card-price">{{ game.prix | number:'1.2-2' }} <span class="currency">€</span></span>
                      <button class="btn-add-cart" (click)="addToCart($event, game)" title="Ajouter au panier">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
                          <path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </a>
              }
            </div>

            <!-- Pagination -->
            @if (totalPages() > 1) {
              <div class="pagination">
                <button class="btn btn-secondary btn-sm" [disabled]="currentPage() === 0" (click)="goToPage(currentPage() - 1)">
                  ← Précédent
                </button>
                <div class="page-numbers">
                  @for (p of pageNumbers(); track p) {
                    <button class="page-btn" [class.active]="p === currentPage()" (click)="goToPage(p)">
                      {{ p + 1 }}
                    </button>
                  }
                </div>
                <button class="btn btn-secondary btn-sm" [disabled]="currentPage() === totalPages() - 1" (click)="goToPage(currentPage() + 1)">
                  Suivant →
                </button>
              </div>
            }
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .catalog-page { padding-bottom: 3rem; }

    /* Hero */
    .hero {
      position: relative;
      padding: 4rem 0 3rem;
      overflow: hidden;
    }

    .hero-bg {
      position: absolute;
      inset: 0;
      background: var(--gradient-hero);
      pointer-events: none;
    }

    .hero-content {
      position: relative;
      text-align: center;
    }

    .hero-title {
      font-size: 2.8rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      margin-bottom: 0.75rem;
    }

    .gradient-text {
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-subtitle {
      color: var(--text-secondary);
      font-size: 1.1rem;
      max-width: 500px;
      margin: 0 auto;
    }

    /* Catalog Body */
    .catalog-body {
      display: grid;
      grid-template-columns: var(--sidebar-width) 1fr;
      gap: 2rem;
      margin-top: 2rem;
    }

    /* Filters */
    .filters-sidebar {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      position: sticky;
      top: calc(var(--navbar-height) + 1rem);
      align-self: start;
      max-height: calc(100dvh - var(--navbar-height) - 2rem);
      overflow-y: auto;
    }

    .filter-section {
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 1.25rem;
    }

    .filter-title {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-secondary);
      margin-bottom: 0.85rem;
      font-weight: 600;
    }

    .filter-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .chip {
      padding: 0.3rem 0.7rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text-secondary);
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      cursor: pointer;
      transition: all var(--transition-fast);

      &:hover {
        border-color: var(--border-accent);
        color: var(--text-primary);
      }

      &.active {
        background: var(--accent-primary);
        color: white;
        border-color: var(--accent-primary);
      }
    }

    .price-range {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .price-input {
      width: 80px;
      padding: 0.45rem 0.6rem;
      font-size: 0.8rem;
      text-align: center;
    }

    .price-separator {
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    /* Games Grid */
    .games-section { min-width: 0; }

    .games-header {
      margin-bottom: 1.25rem;
    }

    .results-count {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .games-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1.25rem;
    }

    /* Game Card */
    .game-card {
      display: flex;
      flex-direction: column;
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      transition: all var(--transition-base);
      animation: fadeIn 0.4s ease both;

      &:hover {
        transform: translateY(-4px);
        border-color: var(--border-accent);
        box-shadow: var(--shadow-glow);

        .card-overlay { opacity: 1; }
        .card-img-placeholder { transform: scale(1.05); }
      }
    }

    .card-image {
      position: relative;
      aspect-ratio: 3/4;
      overflow: hidden;
      background: var(--bg-tertiary);
    }

    .card-img-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      background: var(--gradient-card);
      transition: transform var(--transition-slow);
    }

    .card-img-icon {
      font-size: 2.5rem;
      opacity: 0.6;
    }

    .card-img-text {
      font-size: 0.7rem;
      color: var(--text-muted);
      text-align: center;
      padding: 0 0.5rem;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .card-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 0.75rem;
      background: linear-gradient(transparent, rgba(0,0,0,0.8));
      opacity: 0;
      transition: opacity var(--transition-base);
    }

    .card-platforms {
      display: flex;
      flex-wrap: wrap;
      gap: 0.3rem;
    }

    .stock-alert {
      position: absolute;
      top: 0.6rem;
      right: 0.6rem;
      padding: 0.2rem 0.5rem;
      background: rgba(239, 68, 68, 0.85);
      color: white;
      font-size: 0.65rem;
      font-weight: 600;
      border-radius: var(--radius-sm);
      text-transform: uppercase;
    }

    .card-body {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      flex: 1;
    }

    .card-genres {
      display: flex;
      gap: 0.3rem;
      flex-wrap: wrap;
    }

    .genre-tag {
      font-size: 0.6rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent-primary-light);
      opacity: 0.8;
    }

    .card-title {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-publisher {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: auto;
      padding-top: 0.75rem;
    }

    .card-price {
      font-family: var(--font-heading);
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--accent-secondary-light);
    }

    .currency {
      font-size: 0.75em;
      opacity: 0.8;
    }

    .btn-add-cart {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--gradient-primary);
      color: white;
      transition: all var(--transition-fast);
      box-shadow: var(--shadow-sm);

      &:hover {
        transform: scale(1.1);
        box-shadow: var(--shadow-glow);
      }
    }

    /* Skeleton */
    .game-card-skeleton {
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .skeleton-img {
      aspect-ratio: 3/4;
      width: 100%;
    }

    .skeleton-title {
      height: 1rem;
      margin: 1rem 1rem 0.5rem;
      width: 70%;
    }

    .skeleton-price {
      height: 1rem;
      margin: 0 1rem 1rem;
      width: 40%;
    }

    /* Pagination */
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 2.5rem;
    }

    .page-numbers {
      display: flex;
      gap: 0.3rem;
    }

    .page-btn {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--text-secondary);
      background: var(--bg-glass);
      border: 1px solid var(--border-subtle);
      cursor: pointer;
      transition: all var(--transition-fast);

      &:hover {
        border-color: var(--border-accent);
        color: var(--text-primary);
      }

      &.active {
        background: var(--accent-primary);
        color: white;
        border-color: var(--accent-primary);
      }
    }

    @media (max-width: 900px) {
      .catalog-body {
        grid-template-columns: 1fr;
      }

      .filters-sidebar {
        position: static;
        max-height: none;
        flex-direction: row;
        flex-wrap: wrap;
      }

      .filter-section {
        flex: 1;
        min-width: 200px;
      }

      .hero-title { font-size: 2rem; }
    }

    @media (max-width: 600px) {
      .games-grid {
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        gap: 0.85rem;
      }

      .hero { padding: 2.5rem 0 2rem; }
    }
  `]
})
export class CatalogComponent implements OnInit {
  gameService = inject(GameService);
  private cartService = inject(CartService);
  private route = inject(ActivatedRoute);

  games = signal<Game[]>([]);
  loading = signal(true);
  searchTerm = signal('');
  selectedGenreId = signal<number | undefined>(undefined);
  selectedPlatformeId = signal<number | undefined>(undefined);
  prixMin = signal<number | undefined>(undefined);
  prixMax = signal<number | undefined>(undefined);
  currentPage = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  pageNumbers = signal<number[]>([]);

  private searchTimeout: any;

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchTerm.set(params['search']);
      }
      this.loadGames();
    });
  }

  loadGames(): void {
    this.loading.set(true);
    this.gameService.searchGames({
      search: this.searchTerm() || undefined,
      genreId: this.selectedGenreId(),
      plateformeId: this.selectedPlatformeId(),
      prixMin: this.prixMin(),
      prixMax: this.prixMax(),
      page: this.currentPage(),
      size: 12
    }).subscribe({
      next: (response) => {
        this.games.set(response.content);
        this.totalPages.set(response.totalPages);
        this.totalElements.set(response.totalElements);
        this.computePageNumbers();
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(0);
      this.loadGames();
    }, 400);
  }

  selectGenre(id: number | undefined): void {
    this.selectedGenreId.set(id);
    this.currentPage.set(0);
    this.loadGames();
  }

  selectPlateforme(id: number | undefined): void {
    this.selectedPlatformeId.set(id);
    this.currentPage.set(0);
    this.loadGames();
  }

  onPriceChange(type: 'min' | 'max', event: Event): void {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    if (type === 'min') {
      this.prixMin.set(isNaN(value) ? undefined : value);
    } else {
      this.prixMax.set(isNaN(value) ? undefined : value);
    }
    this.currentPage.set(0);
    this.loadGames();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadGames();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  addToCart(event: Event, game: Game): void {
    event.preventDefault();
    event.stopPropagation();
    this.cartService.addItem(game);
  }

  private computePageNumbers(): void {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    const start = Math.max(0, current - 2);
    const end = Math.min(total - 1, current + 2);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    this.pageNumbers.set(pages);
  }
}
