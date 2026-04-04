package com.ybgames.service;

import com.ybgames.dto.LoginRequest;
import com.ybgames.dto.SignupRequest;
import com.ybgames.dto.UserResponse;
import com.ybgames.entities.Client;
import com.ybgames.entities.Utilisateur;
import com.ybgames.entities.enums.Role;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.repository.ClientRepository;
import com.ybgames.repository.UtilisateurRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UtilisateurRepository utilisateurRepository;
    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UtilisateurRepository utilisateurRepository, ClientRepository clientRepository, PasswordEncoder passwordEncoder) {
        this.utilisateurRepository = utilisateurRepository;
        this.clientRepository = clientRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse signup(SignupRequest request) {
        // Check if email already exists
        if (utilisateurRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BadRequestException("Cet email est déjà utilisé");
        }

        String hashedPassword = passwordEncoder.encode(request.getMotDePasse());

        Client client = new Client(
            request.getNom(),
            request.getPrenom(),
            request.getEmail(),
            hashedPassword,
            null
        );
        clientRepository.save(client);
        return toUserResponse(client);
    }

    public UserResponse login(LoginRequest request) {
        Utilisateur user = utilisateurRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BadRequestException("Email ou mot de passe incorrect"));

        // Only clients can login via /login
        if (user.getRole() != Role.CLIENT) {
            throw new BadRequestException("Email ou mot de passe incorrect");
        }

        if (!passwordEncoder.matches(request.getMotDePasse(), user.getMotDePasse())) {
            throw new BadRequestException("Email ou mot de passe incorrect");
        }

        return toUserResponse(user);
    }

    public UserResponse managerLogin(LoginRequest request) {
        Utilisateur user = utilisateurRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BadRequestException("Email ou mot de passe incorrect"));

        // Only managers can login via /manager
        if (user.getRole() != Role.MANAGER) {
            throw new BadRequestException("Email ou mot de passe incorrect");
        }

        if (!passwordEncoder.matches(request.getMotDePasse(), user.getMotDePasse())) {
            throw new BadRequestException("Email ou mot de passe incorrect");
        }

        return toUserResponse(user);
    }

    public UserResponse getUserById(Long id) {
        Utilisateur user = utilisateurRepository.findById(id)
            .orElseThrow(() -> new BadRequestException("Utilisateur non trouvé"));
        return toUserResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse devLoginByEmail(String email) {
        Utilisateur user = utilisateurRepository.findByEmail(email)
            .orElseThrow(() -> new BadRequestException("Utilisateur non trouvé"));
        return toUserResponse(user);
    }

    @Transactional
    public UserResponse loginWithGoogleToken(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            throw new BadRequestException("Token Google invalide");
        }

        throw new BadRequestException("Google OAuth non configuré. Utilisez la connexion de test.");
    }

    private UserResponse toUserResponse(Utilisateur user) {
        UserResponse response = new UserResponse(
            user.getId(), user.getNom(), user.getPrenom(),
            user.getEmail(), user.getRole()
        );
        if (user instanceof Client client) {
            response.setAdresseLivraison(client.getAdresseLivraison());
        }
        return response;
    }
}
