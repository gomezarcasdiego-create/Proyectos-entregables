package es.decroly.biblioteca.dto;

import es.decroly.biblioteca.model.Categoria;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Categoría de libros de la biblioteca")
public record CategoriaRespuestaDto(
        @Schema(example = "1") Long id,
        @Schema(example = "Novela") String nombre,
        @Schema(example = "Libros de ficción y novelas") String descripcion) {

    public static CategoriaRespuestaDto desde(Categoria categoria) {
        return new CategoriaRespuestaDto(categoria.getId(), categoria.getNombre(), categoria.getDescripcion());
    }
}