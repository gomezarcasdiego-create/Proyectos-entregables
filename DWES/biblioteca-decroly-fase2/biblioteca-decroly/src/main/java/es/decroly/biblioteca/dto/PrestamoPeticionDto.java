package es.decroly.biblioteca.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Datos de entrada para prestar un libro")
public class PrestamoPeticionDto {

    @NotNull(message = "El libro es obligatorio")
    @Schema(description = "Identificador del libro que se presta", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    private Long libroId;

    @NotBlank(message = "El nombre del socio es obligatorio")
    @Size(max = 100, message = "El nombre del socio no puede superar 100 caracteres")
    @Schema(description = "Nombre del socio, máximo 100 caracteres", example = "Lucía Pérez", requiredMode = Schema.RequiredMode.REQUIRED, maxLength = 100)
    private String nombreSocio;
}
