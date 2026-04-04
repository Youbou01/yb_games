# Backend Fixes Summary

This document outlines the fixes applied to the YB Games backend as requested.

## ✅ Completed Fixes

### 1. Cart Persistence Issue - Fixed
**Problem:** Cart (panier) stayed filled even when disconnecting from a specific account.

**Solution:** Updated `auth.service.ts` to clear sessionStorage on logout:
- File: `yb-games-frontend/src/app/core/services/auth.service.ts`
- Added `sessionStorage.clear()` in both success and error callbacks of the logout method

### 2. Spring Security - Implemented
**Problem:** No Spring Security configuration was present.

**Solution:** Added basic Spring Security with proper configuration:
- Added `spring-boot-starter-security` dependency to pom.xml
- Created `SecurityConfig.java` with:
  - Session-based authentication
  - Role-based access control (CLIENT, MANAGER)
  - Public endpoints for authentication, webhooks, and GET requests
  - Protected endpoints for POST/PUT/DELETE operations
- Simple, non-complicated implementation as requested

### 3. Password Hashing - Implemented
**Problem:** Passwords were stored in plain text.

**Solution:** Implemented BCrypt password hashing:
- Updated `AuthService.java` to use `PasswordEncoder` (constructor injection)
- Hash passwords on signup: `passwordEncoder.encode(request.getMotDePasse())`
- Verify passwords on login: `passwordEncoder.matches(request.getMotDePasse(), user.getMotDePasse())`
- Updated `DataSeeder.java` to hash the default manager password

### 4. Stripe API Issues - Fixed
**Problems:**
- Hardcoded Stripe keys in `application.yml` (security issue)
- No payment idempotency
- No payment amount validation

**Solutions:**
- Removed hardcoded Stripe keys from `application.yml`
- Created `.env.example` file for documentation
- Added idempotency key to payment intent creation: `setIdempotencyKey("order_" + commandeId)`
- Added order status validation before creating payment intent
- Added payment amount validation in webhook handler
- Updated webhook handler to pass and validate payment amount

### 5. Type Safety - @Column Constraints Added
**Problem:** Missing `@Column` annotations with nullable, length, and precision constraints.

**Solution:** Added proper `@Column` annotations to all entities:
- **Utilisateur.java:** Added length constraints (nom: 100, prenom: 100, email: 255, motDePasse: 255), made motDePasse non-nullable
- **Client.java:** Added length constraint for adresseLivraison (500)
- **Manager.java:** Made matricule non-nullable with length constraint (50)
- **Genre.java:** Added length constraint (100)
- **Plateforme.java:** Added length constraint (100)
- **Jeu.java:** Added length constraints (titre: 255, description: TEXT not null, imageUrl: 500, editeur: 150), made dateDeParution non-nullable

### 6. OpenAPI Documentation - Added
**Problem:** No OpenAPI/Swagger documentation.

**Solution:**
- Added `springdoc-openapi-starter-webmvc-ui` dependency (version 2.3.0)
- Created `OpenAPIConfig.java` with:
  - API title, description, and version
  - Contact information
  - Session-based security scheme documentation
- Swagger UI available at: `http://localhost:8080/swagger-ui.html`
- API docs available at: `http://localhost:8080/v3/api-docs`

### 7. DTO Validation Annotations - Added
**Problem:** No validation annotations on DTOs, allowing invalid data.

**Solution:** Added Jakarta validation annotations to all DTOs:
- **SignupRequest.java:** @NotBlank, @Email, @Size constraints
- **LoginRequest.java:** @NotBlank, @Email constraints
- **JeuRequest.java:** @NotBlank, @NotNull, @Positive, @PositiveOrZero, @Size constraints
- Updated controllers to use `@Valid` annotation:
  - AuthController: signup, login, managerLogin
  - JeuController: create, update

### 8. Dependency Injection - Verified
**Status:** ✅ All services already use constructor injection (not @Autowired) - no changes needed.

## ⚠️ Recommended Future Improvements

### 1. Replace Double with BigDecimal for Monetary Values
**Current Issue:** All monetary fields (prix, montant, total, prixUnitaire) use `Double` which can cause precision issues with currency calculations.

**Affected Files:**
- Entities: `Jeu.java`, `Commande.java`, `Paiement.java`, `Facture.java`, `LigneCommande.java`
- DTOs: `JeuRequest.java`
- Services: `JeuService.java`, `CommandeService.java`, `PaiementService.java`, `FactureService.java`
- Config: `DataSeeder.java`

**Recommended Changes:**
```java
// Change from:
private Double prix;

// To:
@Column(nullable = false, precision = 10, scale = 2)
private BigDecimal prix;
```

This change requires updating all related methods and DTOs to use `BigDecimal` instead of `Double`.

### 2. Optimize Dashboard Queries
**Current Issues:**
- `countByEnAlerteTrue()` loads all alert games just to count them
- Invoice number generation uses synchronized method instead of database sequence
- Complex JPQL queries return Object[] requiring manual mapping

**Recommended:**
- Add `Long countByEnAlerteTrue()` to JeuRepository
- Use `@SequenceGenerator` for invoice numbers
- Use DTO projections for type-safe query results

### 3. Add Pessimistic Locking for Stock Management
**Current Issue:** Race condition in stock management - stock could be sold between order creation and payment.

**Recommended:** Use `@Lock(LockModeType.PESSIMISTIC_WRITE)` on stock queries or optimistic locking with `@Version`.

## 📋 Configuration Required

Before running the application, you need to set these environment variables:

```bash
# Required Stripe Configuration
export STRIPE_SECRET_KEY=sk_test_your_key_here
export STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
export STRIPE_WEBHOOK_SECRET=whsec_your_secret_here
```

See `yb-games-backend/.env.example` for a template.

## 🏃 Running the Application

1. Set environment variables (see above)
2. Start PostgreSQL database
3. Run backend: `./mvnw spring-boot:run` (from yb-games-backend/)
4. Run frontend: `npm start` (from yb-games-frontend/)
5. Access Swagger UI: http://localhost:8080/swagger-ui.html
6. Access application: http://localhost:4200

## 🔒 Security Notes

- All passwords are now hashed with BCrypt
- Spring Security protects all sensitive endpoints
- Manager-only operations require MANAGER role
- Stripe keys must be provided via environment variables
- CSRF is disabled (suitable for session-based API but consider enabling for production)

## 📝 Code Quality Improvements

All fixes follow the requirement to keep the backend simple and avoid complicated patterns:
- Constructor injection (not @Autowired) throughout
- Simple Spring Security configuration
- Basic session-based authentication
- Straightforward validation annotations
- No over-engineering or unnecessary abstractions
