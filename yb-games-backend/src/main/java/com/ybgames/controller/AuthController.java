package com.ybgames.controller;

import com.ybgames.dto.GoogleAuthRequest;
import com.ybgames.dto.UserResponse;
import com.ybgames.service.AuthService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/google")
    public ResponseEntity<UserResponse> googleAuth(@RequestBody GoogleAuthRequest request, HttpSession session) {
        UserResponse user = authService.authenticateWithGoogle(request.getIdToken());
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

    // Dev-only: login as manager without Google
    @PostMapping("/dev-login")
    public ResponseEntity<UserResponse> devLogin(@RequestParam String email, HttpSession session) {
        // Find user by email in the database
        UserResponse user = authService.findByEmail(email);
        if (user != null) {
            session.setAttribute("userId", user.getId());
            session.setAttribute("userRole", user.getRole().name());
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }
}
