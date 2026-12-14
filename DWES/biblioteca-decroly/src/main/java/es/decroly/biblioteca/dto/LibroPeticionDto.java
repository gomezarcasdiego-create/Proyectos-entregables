package es.decroly.biblioteca.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Datos de entrada para crear o modificar un libro")
public class LibroPeticionDto {

    @NotNull(message = "El ISBN es obligatorio")
    @Pattern(regexp = "\\d{13}", message = "El ISBN debe tener 13 cifras")
    @Schema(description = "ISBN único de exactamente 13 cifras", example = "9788408172174", requiredMode = Schema.RequiredMode.REQUIRED)
    private String isbn;

    @NotBlank(message = "El título es obligatorio")
    @Size(max = 255, message = "El título no puede superar 255 caracteres")
    @Schema(description = "Título obligatorio", example = "El principito", requiredMode = Schema.RequiredMode.REQUIRED)
    private String titulo;

    @NotBlank(message = "El autor es obligatorio")
    @Size(max = 255, message = "El autor no puede superar 255 caracteres")
    @Schema(description = "Autor obligatorio", example = "Antoine de Saint-Exupéry", requiredMode = Schema.RequiredMode.REQUIRED)
    private String autor;

    @Schema(description = "Año de publicación", example = "1943")
    private Integer anioPublicacion;

    @Min(value = 1, message = "Debe haber al menos un ejemplar")
    @Schema(description = "Número total de ejemplares; debe ser al menos 1", example = "5", minimum = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    private int ejemplares;

    @NotNull(message = "La categoría es obligatoria")
    @Schema(description = "Identificador de una categoría existente", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    private Long categoriaId;
}