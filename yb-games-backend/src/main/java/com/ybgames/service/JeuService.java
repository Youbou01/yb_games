package com.ybgames.service;

import com.ybgames.dto.JeuRequest;
import com.ybgames.entities.Genre;
import com.ybgames.entities.Jeu;
import com.ybgames.entities.Plateforme;
import com.ybgames.exceptions.BadRequestException;
import com.ybgames.exceptions.ResourceNotFoundException;
import com.ybgames.repository.GenreRepository;
import com.ybgames.repository.JeuRepository;
import com.ybgames.repository.PlateformeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.criteria.Join;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class JeuService {

    private final JeuRepository jeuRepository;
    private final GenreRepository genreRepository;
    private final PlateformeRepository plateformeRepository;

    public JeuService(JeuRepository jeuRepository, GenreRepository genreRepository, PlateformeRepository plateformeRepository) {
        this.jeuRepository = jeuRepository;
        this.genreRepository = genreRepository;
        this.plateformeRepository = plateformeRepository;
    }

    public Page<Jeu> searchGames(String search, Long genreId, Long plateformeId,
                                  Double prixMin, Double prixMax, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("dateDeParution").descending());

        Specification<Jeu> spec = Specification.where(null);

        if (search != null && !search.isBlank()) {
            spec = spec.and((root, query, cb) ->
                cb.like(cb.lower(root.get("titre")), "%" + search.toLowerCase() + "%"));
        }
        if (genreId != null) {
            spec = spec.and((root, query, cb) -> {
                Join<Jeu, Genre> genreJoin = root.join("genres");
                return cb.equal(genreJoin.get("id"), genreId);
            });
        }
        if (plateformeId != null) {
            spec = spec.and((root, query, cb) -> {
                Join<Jeu, Plateforme> platJoin = root.join("plateformes");
                return cb.equal(platJoin.get("id"), plateformeId);
            });
        }
        if (prixMin != null) {
            spec = spec.and((root, query, cb) -> cb.greaterThanOrEqualTo(root.get("prix"), prixMin));
        }
        if (prixMax != null) {
            spec = spec.and((root, query, cb) -> cb.lessThanOrEqualTo(root.get("prix"), prixMax));
        }

        return jeuRepository.findAll(spec, pageable);
    }

    public Jeu getById(Long id) {
        return jeuRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Jeu not found with id: " + id));
    }

    @Transactional
    public Jeu create(JeuRequest request) {
        validatePrice(request.getPrix());

        Jeu jeu = new Jeu();
        mapRequestToEntity(request, jeu);
        return jeuRepository.save(jeu);
    }

    @Transactional
    public Jeu update(Long id, JeuRequest request) {
        validatePrice(request.getPrix());

        Jeu jeu = getById(id);
        mapRequestToEntity(request, jeu);
        return jeuRepository.save(jeu);
    }

    @Transactional
    public void delete(Long id) {
        Jeu jeu = getById(id);
        jeuRepository.delete(jeu);
    }

    @Transactional
    public Jeu updateStock(Long id, Integer quantity) {
        if (quantity < 0) {
            throw new BadRequestException("Stock quantity cannot be negative");
        }
        Jeu jeu = getById(id);
        jeu.setQuantiteEnStock(quantity);
        return jeuRepository.save(jeu);
    }

    public List<Jeu> getAlertGames() {
        return jeuRepository.findByEnAlerteTrue();
    }

    public List<Jeu> getLatestGames(int count) {
        return jeuRepository.findLatestGames(PageRequest.of(0, count));
    }

    private void validatePrice(Double prix) {
        if (prix == null || prix <= 0) {
            throw new BadRequestException("Game price must be strictly positive");
        }
    }

    private void mapRequestToEntity(JeuRequest request, Jeu jeu) {
        jeu.setTitre(request.getTitre());
        jeu.setDescription(request.getDescription());
        jeu.setImageUrl(request.getImageUrl());
        jeu.setPrix(request.getPrix());
        jeu.setEditeur(request.getEditeur());
        jeu.setQuantiteEnStock(request.getQuantiteEnStock() != null ? request.getQuantiteEnStock() : 0);

        if (request.getDateDeParution() != null) {
            jeu.setDateDeParution(LocalDate.parse(request.getDateDeParution()));
        }

        if (request.getGenreIds() != null && !request.getGenreIds().isEmpty()) {
            Set<Genre> genres = new HashSet<>(genreRepository.findAllById(request.getGenreIds()));
            jeu.setGenres(genres);
        }

        if (request.getPlateformeIds() != null && !request.getPlateformeIds().isEmpty()) {
            Set<Plateforme> plateformes = new HashSet<>(plateformeRepository.findAllById(request.getPlateformeIds()));
            jeu.setPlateformes(plateformes);
        }
    }
}
