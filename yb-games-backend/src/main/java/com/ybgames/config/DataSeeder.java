package com.ybgames.config;

import com.ybgames.entities.*;
import com.ybgames.entities.enums.Role;
import com.ybgames.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.LocalDate;
import java.util.Set;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedData(GenreRepository genreRepo, PlateformeRepository platRepo,
                                       JeuRepository jeuRepo, ManagerRepository managerRepo,
                                       PasswordEncoder passwordEncoder) {
        return args -> {
            if (genreRepo.count() > 0) return; // Already seeded

            // Genres
            Genre action = genreRepo.save(new Genre("Action"));
            Genre rpg = genreRepo.save(new Genre("RPG"));
            Genre aventure = genreRepo.save(new Genre("Aventure"));
            Genre fps = genreRepo.save(new Genre("FPS"));
            Genre sport = genreRepo.save(new Genre("Sport"));
            Genre strategie = genreRepo.save(new Genre("Stratégie"));
            Genre horreur = genreRepo.save(new Genre("Horreur"));
            Genre course = genreRepo.save(new Genre("Course"));
            Genre simulation = genreRepo.save(new Genre("Simulation"));
            Genre combat = genreRepo.save(new Genre("Combat"));

            // Platforms
            Plateforme ps5 = platRepo.save(new Plateforme("PS5"));
            Plateforme xbox = platRepo.save(new Plateforme("Xbox Series X"));
            Plateforme pc = platRepo.save(new Plateforme("PC"));
            Plateforme nintendo = platRepo.save(new Plateforme("Nintendo Switch"));

            // Sample games
            Jeu j1 = new Jeu("Elden Ring", "An epic action RPG set in the Lands Between, created by Hidetaka Miyazaki and George R.R. Martin.", "/assets/games/elden-ring.jpg", 59.99, LocalDate.of(2022, 2, 25), "FromSoftware", 25);
            j1.setGenres(Set.of(action, rpg));
            j1.setPlateformes(Set.of(ps5, xbox, pc));
            jeuRepo.save(j1);

            Jeu j2 = new Jeu("The Legend of Zelda: Tears of the Kingdom", "Explore the vast land and skies of Hyrule in this epic adventure.", "/assets/games/zelda-totk.jpg", 69.99, LocalDate.of(2023, 5, 12), "Nintendo", 15);
            j2.setGenres(Set.of(aventure, action));
            j2.setPlateformes(Set.of(nintendo));
            jeuRepo.save(j2);

            Jeu j3 = new Jeu("God of War Ragnarök", "Embark on a mythic journey for answers and allies in the nine realms.", "/assets/games/gow-ragnarok.jpg", 69.99, LocalDate.of(2022, 11, 9), "Santa Monica Studio", 20);
            j3.setGenres(Set.of(action, aventure));
            j3.setPlateformes(Set.of(ps5, pc));
            jeuRepo.save(j3);

            Jeu j4 = new Jeu("Cyberpunk 2077", "An open-world RPG adventure set in Night City, a megalopolis obsessed with power and body modification.", "/assets/games/cyberpunk-2077.jpg", 39.99, LocalDate.of(2020, 12, 10), "CD Projekt Red", 30);
            j4.setGenres(Set.of(rpg, action));
            j4.setPlateformes(Set.of(ps5, xbox, pc));
            jeuRepo.save(j4);

            Jeu j5 = new Jeu("Call of Duty: Modern Warfare III", "The ultimate Call of Duty experience with intense multiplayer and campaign.", "/assets/games/cod-mw3.jpg", 69.99, LocalDate.of(2023, 11, 10), "Activision", 40);
            j5.setGenres(Set.of(fps, action));
            j5.setPlateformes(Set.of(ps5, xbox, pc));
            jeuRepo.save(j5);

            Jeu j6 = new Jeu("FIFA 25", "The world's game. Experience next-gen football with HyperMotionV technology.", "/assets/games/fifa-25.jpg", 69.99, LocalDate.of(2024, 9, 27), "EA Sports", 50);
            j6.setGenres(Set.of(sport, simulation));
            j6.setPlateformes(Set.of(ps5, xbox, pc, nintendo));
            jeuRepo.save(j6);

            Jeu j7 = new Jeu("Resident Evil 4 Remake", "Survival horror classic reborn with modern gameplay and stunning visuals.", "/assets/games/re4-remake.jpg", 49.99, LocalDate.of(2023, 3, 24), "Capcom", 3);
            j7.setGenres(Set.of(horreur, action));
            j7.setPlateformes(Set.of(ps5, xbox, pc));
            jeuRepo.save(j7);

            Jeu j8 = new Jeu("Gran Turismo 7", "The real driving simulator returns with the most realistic racing experience ever.", "/assets/games/gt7.jpg", 49.99, LocalDate.of(2022, 3, 4), "Polyphony Digital", 2);
            j8.setGenres(Set.of(course, simulation));
            j8.setPlateformes(Set.of(ps5, pc));
            jeuRepo.save(j8);

            Jeu j9 = new Jeu("Street Fighter 6", "A revolutionary fighting game with a fresh new art style and World Tour mode.", "/assets/games/sf6.jpg", 59.99, LocalDate.of(2023, 6, 2), "Capcom", 18);
            j9.setGenres(Set.of(combat, action));
            j9.setPlateformes(Set.of(ps5, xbox, pc));
            jeuRepo.save(j9);

            Jeu j10 = new Jeu("Civilization VII", "Lead your civilization from the Ancient Age through the Modern era.", "/assets/games/civ7.jpg", 59.99, LocalDate.of(2025, 2, 11), "Firaxis Games", 4);
            j10.setGenres(Set.of(strategie, simulation));
            j10.setPlateformes(Set.of(pc, ps5, xbox, nintendo));
            jeuRepo.save(j10);

            Jeu j11 = new Jeu("Hogwarts Legacy", "Experience the wizarding world like never before in this open-world RPG.", "/assets/games/hogwarts-legacy.jpg", 59.99, LocalDate.of(2023, 2, 10), "Avalanche Software", 12);
            j11.setGenres(Set.of(rpg, aventure));
            j11.setPlateformes(Set.of(ps5, xbox, pc, nintendo));
            jeuRepo.save(j11);

            Jeu j12 = new Jeu("Starfield", "Explore the stars in Bethesda's next-generation space RPG.", "/assets/games/starfield.jpg", 69.99, LocalDate.of(2023, 9, 6), "Bethesda Game Studios", 8);
            j12.setGenres(Set.of(rpg, aventure));
            j12.setPlateformes(Set.of(xbox, pc));
            jeuRepo.save(j12);

            // Pre-seeded Manager account
            // Credentials: manager@ybgames.com / admin123
            Manager mgr = new Manager("Admin", "YBGames", "manager@ybgames.com", passwordEncoder.encode("admin123"), "MGR-001");
            mgr.setRole(Role.MANAGER);
            managerRepo.save(mgr);
        };
    }
}
