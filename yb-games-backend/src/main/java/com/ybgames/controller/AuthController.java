package com.ybgames.controller;

import com.ybgames.dto.LoginRequest;
import com.ybgames.dto.GoogleAuthRequest;
import com.ybgames.dto.SignupRequest;
import com.ybgames.dto.UserResponse;
import com.ybgames.service.AuthService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    public ResponseEntity<UserResponse> signup(@Valid @RequestBody SignupRequest request, HttpSession session) {
        UserResponse user = authService.signup(request);
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole().name());
        return ResponseEntity.ok(user);
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(@Valid @RequestBody LoginRequest request, HttpSession session) {
        UserResponse user = authService.login(request);
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole().name());
        return ResponseEntity.ok(user);
    }

    @PostMapping("/manager")
    public ResponseEntity<UserResponse> managerLogin(@Valid @RequestBody LoginRequest request, HttpSession session) {
        UserResponse user = authService.managerLogin(request);
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole().name());
        return ResponseEntity.ok(user);
    }

    @PostMapping("/google")
    public ResponseEntity<UserResponse> googleLogin(@Valid @RequestBody GoogleAuthRequest request, HttpSession session) {
        UserResponse user = authService.loginWithGoogleToken(request.getIdToken());
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole().name());
        return ResponseEntity.ok(user);
    }

    @PostMapping("/dev-login")
    public ResponseEntity<UserResponse> devLogin(@RequestParam String email, HttpSession session) {
        UserResponse user = authService.devLoginByEmail(email);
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
