package com.ybgames.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.Components;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenAPIConfig {

    @Bean
    public OpenAPI ybGamesOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("YB Games API")
                .description("API REST pour la plateforme e-commerce de jeux vidéo YB Games")
                .version("1.0")
                .contact(new Contact()
                    .name("YB Games Team")
                    .email("contact@ybgames.com")))
            .components(new Components()
                .addSecuritySchemes("session",
                    new SecurityScheme()
                        .type(SecurityScheme.Type.APIKEY)
                        .in(SecurityScheme.In.COOKIE)
                        .name("JSESSIONID")))
            .addSecurityItem(new SecurityRequirement().addList("session"));
    }
}
