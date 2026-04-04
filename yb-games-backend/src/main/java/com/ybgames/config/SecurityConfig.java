package com.ybgames.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/paiements/webhook").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/jeux/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/genres/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/plateformes/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()

                // Manager only endpoints
                .requestMatchers(HttpMethod.POST, "/api/jeux/**").hasRole("MANAGER")
                .requestMatchers(HttpMethod.PUT, "/api/jeux/**").hasRole("MANAGER")
                .requestMatchers(HttpMethod.DELETE, "/api/jeux/**").hasRole("MANAGER")
                .requestMatchers("/api/dashboard/**").hasRole("MANAGER")

                // Client endpoints
                .requestMatchers("/api/commandes/**").hasAnyRole("CLIENT", "MANAGER")
                .requestMatchers("/api/paiements/create-intent").hasAnyRole("CLIENT", "MANAGER")

                // All other endpoints require authentication
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session
                .maximumSessions(1)
            );

        return http.build();
    }
}
