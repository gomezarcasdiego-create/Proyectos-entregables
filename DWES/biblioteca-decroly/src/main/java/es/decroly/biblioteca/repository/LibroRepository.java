package es.decroly.biblioteca.repository;

import es.decroly.biblioteca.model.Libro;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LibroRepository extends JpaRepository<Libro, Long> {


    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndIdNot(String isbn, Long id);

    boolean existsByCategoriaId(Long categoriaId);

    long countByCategoriaId(Long categoriaId);

    List<Libro> findByDisponiblesGreaterThan(int disponibles);

    List<Libro> findByAutorContainingIgnoreCase(String autor);

    Page<Libro> findByAutorContainingIgnoreCase(String autor, Pageable pageable);

    Page<Libro> findByCategoriaId(Long categoriaId, Pageable pageable);

    @Query("SELECT l FROM Libro l WHERE LOWER(l.titulo) LIKE LOWER(CONCAT('%', :texto, '%')) "
            + "OR LOWER(l.autor) LIKE LOWER(CONCAT('%', :texto, '%'))")
    Page<Libro> buscarPorTexto(@Param("texto") String texto, Pageable pageable);
}