# YB Games - E-Commerce Platform

GameVault Manager - Platform e-commerce de vente de jeux vidéo

## Architecture

- **Backend**: Spring Boot 3.4.3 (Java 21) + PostgreSQL
- **Frontend**: Angular 21
- **Payment**: Stripe (test mode)

## Configuration Requise

### Prérequis

- Java 21
- Node.js 18+ & npm
- PostgreSQL 15+
- Compte Stripe (mode test)

### Configuration de la Base de Données

1. Créer une base de données PostgreSQL :
```sql
CREATE DATABASE ybgames;
```

2. Importer le schema :
```bash
psql -U postgres -d ybgames -f ybgames.sql
```

3. Configurer les credentials dans `yb-games-backend/src/main/resources/application.yml` :
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/ybgames
    username: postgres
    password: your_password
```

### Configuration Stripe

1. Créer un fichier `.env` à la racine du projet :
```bash
cp .env.example .env
```

2. Obtenir votre clé secrète Stripe test sur https://dashboard.stripe.com/test/apikeys

3. Modifier `.env` :
```
STRIPE_SECRET_KEY=sk_test_votre_cle_secrete_ici
```

**Important**: La clé secrète Stripe est la SEULE clé nécessaire pour le backend. Le frontend n'a pas besoin de clé publishable.

4. Configurer les URLs de retour Stripe Checkout (optionnel, valeurs par défaut fournies) :
```
STRIPE_CHECKOUT_SUCCESS_URL=http://localhost:4200/checkout
STRIPE_CHECKOUT_CANCEL_URL=http://localhost:4200/checkout
```

## Installation

### Backend

```bash
cd yb-games-backend
./mvnw spring-boot:run
```

Le backend démarre sur http://localhost:8080

### Frontend

```bash
cd yb-games-frontend
npm install
npm start
```

Le frontend démarre sur http://localhost:4200

## Documentation API (Swagger)

Une fois le backend démarré, accéder à la documentation interactive :

- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **OpenAPI JSON**: http://localhost:8080/v3/api-docs

### Endpoints Principaux

#### Authentification
- `POST /api/auth/signup` - Inscription client
- `POST /api/auth/login` - Connexion client
- `POST /api/auth/manager` - Connexion manager
- `POST /api/auth/logout` - Déconnexion

#### Catalogue
- `GET /api/jeux` - Rechercher/filtrer les jeux
- `GET /api/jeux/{id}` - Détails d'un jeu
- `GET /api/genres` - Liste des genres
- `GET /api/plateformes` - Liste des plateformes

#### Commandes (nécessite authentification)
- `POST /api/commandes` - Créer une commande
- `GET /api/commandes` - Mes commandes
- `GET /api/commandes/{id}` - Détails d'une commande

#### Paiements (nécessite authentification)
- `POST /api/paiements/create-intent?commandeId={id}` - Créer un PaymentIntent Stripe
- `POST /api/paiements/create-checkout-session?commandeId={id}` - Créer une session Stripe Checkout (URL de redirection)
- `GET /api/paiements/verify/{commandeId}` - Vérifier le statut du paiement
- `GET /api/paiements/verify-checkout-session?commandeId={id}&sessionId={sessionId}` - Vérifier le paiement au retour de Stripe Checkout

## Fonctionnalités

### Pour les Visiteurs
- ✅ Parcourir le catalogue de jeux
- ✅ Rechercher et filtrer les jeux (genre, plateforme, prix)
- ✅ Consulter les fiches détaillées
- ✅ S'inscrire / Se connecter

### Pour les Clients
- ✅ Gérer le panier (sessionStorage)
- ✅ Passer une commande
- ✅ Paiement via Stripe (mode test)
- ✅ Consulter l'historique d'achats

### Pour les Managers
- ✅ Authentification séparée
- ✅ Gérer le catalogue (CRUD jeux)
- ✅ Mettre à jour les stocks
- ✅ Alertes stock faible
- ✅ Gérer les états des commandes
- ✅ Consulter les statistiques

## Test du Paiement Stripe

### Cartes de test Stripe

Utiliser ces numéros de carte en mode test :

- **Succès**: `4242 4242 4242 4242`
- **Authentification requise**: `4000 0025 0000 3155`
- **Refusée**: `4000 0000 0000 9995`

Utiliser n'importe quelle date d'expiration future, CVC à 3 chiffres, et code postal.

### Flux de paiement Stripe Checkout

1. **Créer une commande** : L'utilisateur ajoute des jeux au panier et clique sur "Payer"
2. **Créer une session Checkout** : Le frontend appelle `/api/paiements/create-checkout-session`
3. **Redirection Stripe** : L'utilisateur valide son paiement sur la page Stripe
4. **Retour frontend** : Stripe redirige vers `/checkout` avec `session_id` et `orderId`
5. **Vérification sécurisée** : Le frontend appelle `/api/paiements/verify-checkout-session`
6. **Succès** : La commande passe au statut PAYEE

## Comptes par Défaut

### Manager
- Email: `manager@ybgames.com`
- Mot de passe: `manager123`

### Client
- S'inscrire via `/api/auth/signup`

## Sécurité

- ✅ Mots de passe hashés avec BCrypt
- ✅ Spring Security avec authentification par session
- ✅ Contrôle d'accès basé sur les rôles (CLIENT, MANAGER)
- ✅ CORS configuré pour le frontend
- ✅ Clés Stripe stockées dans variables d'environnement
- ⚠️  CSRF désactivé (API stateless)

## Structure du Projet

```
yb_games/
├── yb-games-backend/          # API Spring Boot
│   ├── src/main/java/com/ybgames/
│   │   ├── controller/        # Controllers REST
│   │   ├── service/           # Logique métier
│   │   ├── repository/        # JPA Repositories
│   │   ├── entities/          # Entités JPA
│   │   ├── dto/               # Data Transfer Objects
│   │   ├── config/            # Configuration Spring
│   │   └── exceptions/        # Gestion des erreurs
│   └── src/main/resources/
│       └── application.yml    # Configuration
├── yb-games-frontend/         # Application Angular
│   ├── src/app/
│   │   ├── core/              # Services, guards, models
│   │   ├── features/          # Modules fonctionnels
│   │   └── shared/            # Composants partagés
│   └── src/environments/      # Configuration
├── .env.example               # Template variables d'environnement
└── ybgames.sql               # Schema de la base de données
```

## Technologies Utilisées

### Backend
- Spring Boot 3.4.3
- Spring Security
- Spring Data JPA
- PostgreSQL
- Stripe Java SDK 28.2.0
- SpringDoc OpenAPI 2.3.0

### Frontend
- Angular 21
- RxJS
- TypeScript 5.9
- Standalone Components

## Support

Pour toute question ou problème, créer une issue sur le dépôt GitHub.

## Licence

© 2024 YB Games. Tous droits réservés.
