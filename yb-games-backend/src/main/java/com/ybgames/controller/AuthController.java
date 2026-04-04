package com.ybgames.controller;

import com.ybgames.dto.LoginRequest;
import com.ybgames.dto.SignupRequest;
import com.ybgames.dto.UserResponse;
import com.ybgames.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentification", description = "API d'authentification et inscription des utilisateurs")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    @Operation(summary = "Inscription", description = "Créer un nouveau compte client")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Compte créé avec succès"),
        @ApiResponse(responseCode = "400", description = "Email déjà utilisé ou données invalides")
    })
    public ResponseEntity<UserResponse> signup(@Valid @RequestBody SignupRequest request, HttpSession session) {
        UserResponse user = authService.signup(request);
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole().name());
        return ResponseEntity.ok(user);
    }

    @PostMapping("/login")
    @Operation(summary = "Connexion client", description = "Se connecter avec email et mot de passe")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Connexion réussie"),
        @ApiResponse(responseCode = "401", description = "Identifiants invalides")
    })
    public ResponseEntity<UserResponse> login(@Valid @RequestBody LoginRequest request, HttpSession session) {
        UserResponse user = authService.login(request);
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole().name());
        return ResponseEntity.ok(user);
    }

    @PostMapping("/manager")
    @Operation(summary = "Connexion manager", description = "Connexion spécifique pour les managers")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Connexion réussie"),
        @ApiResponse(responseCode = "401", description = "Identifiants invalides ou rôle incorrect")
    })
    public ResponseEntity<UserResponse> managerLogin(@Valid @RequestBody LoginRequest request, HttpSession session) {
        UserResponse user = authService.managerLogin(request);
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole().name());
        return ResponseEntity.ok(user);
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.ok(null);
        }
        return ResponseEntity.ok(authService.getUserById(userId));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok().build();
    }
}
