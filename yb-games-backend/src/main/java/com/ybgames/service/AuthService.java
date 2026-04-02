package com.ybgames.service;

import com.ybgames.dto.UserResponse;
import com.ybgames.entities.Client;
import com.ybgames.entities.Utilisateur;
import com.ybgames.entities.enums.Role;
import com.ybgames.repository.ClientRepository;
import com.ybgames.repository.UtilisateurRepository;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Collections;
import java.util.Optional;

@Service
public class AuthService {

    private final UtilisateurRepository utilisateurRepository;
    private final ClientRepository clientRepository;

    @Value("${google.client-id}")
    private String googleClientId;

    private GoogleIdTokenVerifier verifier;

    public AuthService(UtilisateurRepository utilisateurRepository, ClientRepository clientRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.clientRepository = clientRepository;
    }

    @PostConstruct
    public void init() {
        verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
            .setAudience(Collections.singletonList(googleClientId))
            .build();
    }

    @Transactional
    public UserResponse authenticateWithGoogle(String idTokenString) {
        try {
            GoogleIdToken idToken = verifier.verify(idTokenString);
            if (idToken == null) {
                throw new RuntimeException("Invalid Google ID token");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();
            String googleId = payload.getSubject();
            String email = payload.getEmail();
            String nom = (String) payload.get("family_name");
            String prenom = (String) payload.get("given_name");
            String avatarUrl = (String) payload.get("picture");

            // Find existing user or create new client
            Optional<Utilisateur> existing = utilisateurRepository.findByGoogleId(googleId);
            if (existing.isPresent()) {
                return toUserResponse(existing.get());
            }

            // Check by email
            Optional<Utilisateur> byEmail = utilisateurRepository.findByEmail(email);
            if (byEmail.isPresent()) {
                Utilisateur user = byEmail.get();
                user.setGoogleId(googleId);
                user.setAvatarUrl(avatarUrl);
                utilisateurRepository.save(user);
                return toUserResponse(user);
            }

            // Create new client
            Client client = new Client();
            client.setNom(nom != null ? nom : "");
            client.setPrenom(prenom != null ? prenom : "");
            client.setEmail(email);
            client.setGoogleId(googleId);
            client.setAvatarUrl(avatarUrl);
            client.setRole(Role.CLIENT);
            clientRepository.save(client);

            return toUserResponse(client);

        } catch (Exception e) {
            throw new RuntimeException("Google authentication failed: " + e.getMessage(), e);
        }
    }

    public UserResponse findByEmail(String email) {
        return utilisateurRepository.findByEmail(email)
            .map(this::toUserResponse)
            .orElse(null);
    }

    public UserResponse getUserById(Long id) {
        Utilisateur user = utilisateurRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return toUserResponse(user);
    }

    private UserResponse toUserResponse(Utilisateur user) {
        UserResponse response = new UserResponse(
            user.getId(), user.getNom(), user.getPrenom(),
            user.getEmail(), user.getRole(), user.getAvatarUrl()
        );
        if (user instanceof Client client) {
            response.setAdresseLivraison(client.getAdresseLivraison());
        }
        return response;
    }
}
