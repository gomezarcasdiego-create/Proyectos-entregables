package es.decroly.biblioteca.dto;

import es.decroly.biblioteca.model.Libro;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Libro registrado en la biblioteca")
public record LibroRespuestaDto(
        @Schema(example = "1") Long id,
        @Schema(example = "9788408172174") String isbn,
        @Schema(example = "El principito") String titulo,
        @Schema(example = "Antoine de Saint-Exupéry") String autor,
        @Schema(example = "1943") Integer anioPublicacion,
        @Schema(example = "5") int ejemplares,
        @Schema(example = "3") int disponibles,
        @Schema(example = "1") Long categoriaId) {

    public static LibroRespuestaDto desde(Libro libro) {
        return new LibroRespuestaDto(
                libro.getId(),
                libro.getIsbn(),
                libro.getTitulo(),
                libro.getAutor(),
                libro.getAnioPublicacion(),
                libro.getEjemplares(),
                libro.getDisponibles(),
                libro.getCategoria().getId());
    }
}