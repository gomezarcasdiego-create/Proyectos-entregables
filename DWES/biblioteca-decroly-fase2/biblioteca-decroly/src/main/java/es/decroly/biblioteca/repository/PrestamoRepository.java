package es.decroly.biblioteca.repository;

import es.decroly.biblioteca.model.Prestamo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface PrestamoRepository extends JpaRepository<Prestamo, Long> {

    boolean existsByLibroIdAndFechaDevolucionIsNull(Long libroId);

    long countByLibroIdAndFechaDevolucionIsNull(Long libroId);

    long countByNombreSocioIgnoreCaseAndFechaDevolucionIsNull(String nombreSocio);

    List<Prestamo> findByFechaDevolucionIsNull();

    List<Prestamo> findByNombreSocioIgnoreCaseAndFechaDevolucionIsNull(String nombreSocio);

    @Query("SELECT p FROM Prestamo p WHERE p.fechaDevolucion IS NULL AND p.fechaDevolucionPrevista < :hoy")
    List<Prestamo> buscarVencidos(@Param("hoy") LocalDate hoy);
}