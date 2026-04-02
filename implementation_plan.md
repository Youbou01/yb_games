# YB Games — Full-Stack E-Commerce Platform

Build a video game e-commerce platform with Angular 21 frontend, Spring Boot backend, PostgreSQL database, Stripe payments, and Google OAuth authentication.

## System Environment

| Tool | Version |
|------|---------|
| Java | 25 LTS |
| Node.js | v22.19.0 |
| npm | 11.6.0 |
| Maven | ❌ Not installed — will use Maven Wrapper (`mvnw`) |

## Project Structure

```
C:\Users\ayoub\.gemini\antigravity\scratch\
├── yb-games-backend/          ← Spring Boot (Maven + mvnw)
│   └── src/main/java/com/ybgames/
│       ├── config/            ← CORS, Stripe, Google OAuth config
│       ├── controller/        ← REST controllers
│       ├── service/           ← Business logic
│       ├── repository/        ← JPA repositories
│       ├── entities/          ← JPA entity classes
│       │   └── enums/
│       ├── exceptions/        ← Custom exception classes
│       └── dto/               ← Request/Response DTOs
└── yb-games-frontend/         ← Angular 21
    └── src/app/
        ├── core/              ← Services, guards, interceptors
        ├── shared/            ← Shared components, pipes
        ├── features/
        │   ├── catalog/       ← Game browsing, search, filters
        │   ├── game-detail/   ← Individual game page
        │   ├── cart/          ← Cart (sessionStorage)
        │   ├── checkout/      ← Stripe payment flow
        │   ├── orders/        ← Order history (client)
        │   ├── auth/          ← Login/Register with Google
        │   └── dashboard/     ← Manager dashboard & stats
        └── layout/            ← Navbar, footer, layout shell
```

---

## Proposed Changes

### Phase 1: Backend Foundation

#### [NEW] Spring Boot Project (`yb-games-backend/`)

Generate via Spring Initializr (`curl` to `start.spring.io`) with dependencies:
- `spring-boot-starter-web`
- `spring-boot-starter-data-jpa`
- `spring-boot-starter-validation`
- `spring-boot-starter-oauth2-client`
- `postgresql` driver
- `stripe-java` (added manually to pom.xml)
No Lombok — all getters/setters/constructors written explicitly.

---

#### [NEW] Entities (`model/`)

**Enums (in `entities/enums/`):**
- `Role` → `CLIENT`, `MANAGER`
- `StatutCommande` → `EN_ATTENTE`, `PAYEE`, `ANNULEE`, `RETOURNEE`
- `StatutPaiement` → `EN_ATTENTE`, `VALIDE`, `ECHOUE`, `REMBOURSE`

**Entities (in `entities/`, using `JOINED` inheritance for Utilisateur hierarchy):**

| Entity | Key Design Decisions |
|--------|---------------------|
| `Utilisateur` | Abstract base with `@Inheritance(strategy = JOINED)`. Fields: id, nom, prenom, email, motDePasse, role, googleId, avatarUrl |
| `Client` | Extends Utilisateur. Fields: adresseLivraison |
| `Manager` | Extends Utilisateur. Fields: matricule |
| `Jeu` | ManyToMany with Genre and Plateforme. `enAlerte` computed when `quantiteEnStock < 5` |
| `Genre` | Simple entity (id, nom) |
| `Plateforme` | Simple entity (id, nom) |
| `Commande` | ManyToOne to Client, ManyToOne to Manager (nullable), OneToMany to LigneCommande |
| `LigneCommande` | Composite key (commande_id, jeu_id). Fields: quantite, prixUnitaire |
| `Facture` | OneToOne with Commande. Fields: id, numero (unique sequential), dateEmission, montantTotal |
| `Paiement` | OneToOne with Commande. Fields: id, stripePaymentId, montant, statut, datePaiement |

> [!IMPORTANT]
> Using `JOINED` inheritance (not `TABLE_PER_CLASS`) for `Utilisateur → Client/Manager` because it avoids duplicate columns, works well with PostgreSQL sequences for ID generation, and is the cleanest for this use case.

---

#### [NEW] Repositories (`repository/`)

One `JpaRepository` per entity:
- `UtilisateurRepository` — `findByEmail()`, `findByGoogleId()`
- `ClientRepository`
- `ManagerRepository`
- `JeuRepository` — filtering with `Specification<Jeu>` for genre/platform/price range + pagination
- `GenreRepository`
- `PlateformeRepository`
- `CommandeRepository` — `findByClientId()`, revenue aggregation queries
- `LigneCommandeRepository`
- `FactureRepository` — `findMaxNumero()` for sequential numbering
- `PaiementRepository`

---

#### [NEW] Services (`service/`)

| Service | Responsibilities |
|---------|-----------------|
| `JeuService` | CRUD, search with filters & pagination, stock management, alert check |
| `CommandeService` | Create order, validate (decrement stock, generate invoice), cancel, return |
| `PaiementService` | Create Stripe PaymentIntent, handle webhook confirmation |
| `FactureService` | Generate sequential invoice number, create invoice |
| `AuthService` | Verify Google ID token, find-or-create user, session management |
| `DashboardService` | Revenue stats (daily/monthly/annual), top-selling games, latest additions |

---

#### [NEW] Controllers (`controller/`)

| Controller | Endpoints |
|------------|-----------|
| `AuthController` | `POST /api/auth/google` — verify Google token, return user; `POST /api/auth/logout`; `GET /api/auth/me` |
| `JeuController` | `GET /api/jeux` (paginated + filters); `GET /api/jeux/{id}`; `POST/PUT/DELETE /api/jeux` (manager only) |
| `GenreController` | `GET /api/genres` |
| `PlateformeController` | `GET /api/plateformes` |
| `CommandeController` | `POST /api/commandes` (create from cart); `GET /api/commandes` (client history); `PUT /api/commandes/{id}/statut` (manager) |
| `PaiementController` | `POST /api/paiements/create-intent`; `POST /api/paiements/webhook` (Stripe webhook) |
| `DashboardController` | `GET /api/dashboard/stats`; `GET /api/dashboard/top-games`; `GET /api/dashboard/alerts` |

---

#### [NEW] Configuration (`config/`)

- `CorsConfig` — Allow Angular dev server (localhost:4200)
- `StripeConfig` — Initialize Stripe with secret key from `application.yml`
- `SecurityConfig` — Simple session-based auth with Google OAuth, role-based endpoint protection
- `WebConfig` — General web configuration

---

#### [NEW] `application.yml`

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/ybgames
    username: postgres
    password: ayoub123
  jpa:
    hibernate.ddl-auto: update
    show-sql: true
stripe:
  secret-key: ${STRIPE_SECRET_KEY:sk_test_placeholder}
  webhook-secret: ${STRIPE_WEBHOOK_SECRET:whsec_placeholder}
google:
  client-id: ${GOOGLE_CLIENT_ID:placeholder}
server:
  port: 8080
```

---

### Phase 2: Angular 21 Frontend

#### [NEW] Angular Project (`yb-games-frontend/`)

Generated with: `npx -y @angular/cli@latest new yb-games-frontend --style=scss --routing --ssr=false --skip-tests`

**Angular 21 patterns used throughout:**
- Standalone components (default — no NgModules)
- Signals for reactive state management
- New control flow syntax (`@if`, `@for`, `@switch`)
- `inject()` function for DI (no constructor injection in components)
- Zoneless change detection (default in Angular 21)
- `provideHttpClient()` (auto-configured in v21)

---

#### [NEW] Core Services (`core/`)

| Service | Purpose |
|---------|---------|
| `AuthService` | Google Sign-In integration, store user in signal, login/logout |
| `GameService` | Fetch games, filters, pagination via HttpClient |
| `CartService` | sessionStorage-based cart management, add/remove/update/clear |
| `OrderService` | Create order, fetch history |
| `PaymentService` | Create Stripe PaymentIntent, handle Stripe Elements |
| `DashboardService` | Manager stats, alerts, top games |

---

#### [NEW] Feature Components

**Catalog (`features/catalog/`)**
- `CatalogComponent` — Grid of game cards with filter sidebar (genre, platform, price range), search bar, pagination
- Premium card design with hover animations, glassmorphism effects

**Game Detail (`features/game-detail/`)**
- `GameDetailComponent` — Full game page with image, description, price, platform badges, "Add to Cart" button
- Stock indicator, related games section

**Cart (`features/cart/`)**
- `CartComponent` — List of cart items, quantity adjustment, total calculation, "Proceed to Checkout" button
- Slide-in panel from right side

**Checkout (`features/checkout/`)**
- `CheckoutComponent` — Order summary + Stripe Elements payment form
- Stripe.js loaded via `@stripe/stripe-js`

**Auth (`features/auth/`)**
- `LoginComponent` — Google Sign-In button using Google Identity Services library
- `RegisterComponent` — Google Sign-Up + delivery address form

**Orders (`features/orders/`)**
- `OrderHistoryComponent` — List of past orders with status badges, expandable details

**Dashboard (`features/dashboard/`)**
- `DashboardComponent` — Revenue charts, period filters, stock alerts table, top-selling games, latest additions
- Manager-only route with auth guard

---

#### [NEW] Layout (`layout/`)

- `NavbarComponent` — Logo, search bar, navigation links, cart icon with badge, user avatar/login
- `FooterComponent` — Links, copyright
- `LayoutComponent` — Shell with navbar + router-outlet + footer

---

#### [NEW] Guards & Interceptors (`core/`)

- `AuthGuard` — Redirects unauthenticated users to login
- `RoleGuard` — Restricts manager routes
- `AuthInterceptor` — Attaches session cookie / credentials to API requests

---

### Phase 3: UI/UX Design

> [!TIP]
> The UI will be premium and visually striking:

- **Color Palette**: Dark theme with deep navy (`#0a0e27`), electric purple accents (`#7c3aed`), cyan highlights (`#06b6d4`), warm gradients
- **Typography**: Google Fonts — `Inter` for body, `Outfit` for headings
- **Effects**: Glassmorphism cards, smooth hover transitions, micro-animations on buttons/cards, gradient borders
- **Layout**: Responsive grid, mobile-first approach
- **Game Cards**: Image with overlay gradient, platform badges, price tag with glow effect
- **Dashboard**: Charts using a lightweight library (Chart.js or custom SVG), animated counters

---

### Phase 4: Integration & Polish

- Wire up all API calls
- Stripe Checkout flow (PaymentIntent → Stripe Elements → webhook confirmation)
- Google Sign-In flow (frontend gets ID token → backend verifies → session created)
- Seed data: Pre-populate genres, platforms, and sample games with generated cover images
- Error handling & loading states throughout

---

## User Review Required

> [!IMPORTANT]
> **PostgreSQL Setup**: I'll configure the app to connect to `localhost:5432/ybgames` with user `postgres` / password `postgres`. Do you have PostgreSQL running locally, and are these credentials correct?

> [!IMPORTANT]
> **Stripe API Keys**: The app will use placeholder test keys. You'll need to set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` environment variables with your Stripe test keys for payments to work. Should I proceed with placeholders for now?

> [!IMPORTANT]
> **Google OAuth Client ID**: You'll need a Google Cloud project with OAuth 2.0 Client ID configured. Should I proceed with a placeholder and you'll add your real client ID later?

> [!WARNING]
> **Maven is not installed** on your system. I'll use Maven Wrapper (`mvnw.cmd`) which gets bundled when generating the Spring Boot project — no Maven install needed.

## Open Questions

1. **PostgreSQL credentials** — Are `postgres`/`postgres` on port `5432` correct for your local setup?
2. **API keys** — Shall I proceed with placeholder keys for Stripe and Google OAuth?
3. **Do you want me to use Lombok** in the backend to reduce boilerplate (getters/setters/constructors), or keep it explicit?

## Verification Plan

### Automated Tests
- Backend: Run `./mvnw.cmd compile` to verify compilation
- Frontend: Run `npm run build` to verify Angular build
- Start both servers and verify API connectivity

### Manual Verification
- Browse the browser to verify catalog page renders
- Test cart operations (add/remove items via sessionStorage)
- Verify manager dashboard layout
- Screenshot key pages for visual validation
