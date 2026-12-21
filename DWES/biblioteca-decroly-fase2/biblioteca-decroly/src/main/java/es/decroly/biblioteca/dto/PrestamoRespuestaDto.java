package es.decroly.biblioteca.dto;

import es.decroly.biblioteca.model.Prestamo;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(description = "Préstamo de un libro")
public record PrestamoRespuestaDto(
        @Schema(example = "7") Long id,
        @Schema(example = "1") Long libroId,
        @Schema(example = "Cien años de soledad") String tituloLibro,
        @Schema(example = "Lucía Pérez") String nombreSocio,
        @Schema(example = "2026-11-30") LocalDate fechaPrestamo,
        @Schema(example = "2026-12-15") LocalDate fechaDevolucionPrevista,
        @Schema(description = "Es null mientras el préstamo está activo", example = "null") LocalDate fechaDevolucion) {

    public static PrestamoRespuestaDto desde(Prestamo prestamo) {
        return new PrestamoRespuestaDto(
                prestamo.getId(),
                prestamo.getLibro().getId(),
                prestamo.getLibro().getTitulo(),
                prestamo.getNombreSocio(),
                prestamo.getFechaPrestamo(),
                prestamo.getFechaDevolucionPrevista(),
                prestamo.getFechaDevolucion());
    }
}
