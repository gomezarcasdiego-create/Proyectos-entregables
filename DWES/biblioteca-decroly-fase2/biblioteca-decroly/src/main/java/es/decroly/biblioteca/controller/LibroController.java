package es.decroly.biblioteca.controller;

import es.decroly.biblioteca.dto.LibroPeticionDto;
import es.decroly.biblioteca.dto.LibroRespuestaDto;
import es.decroly.biblioteca.dto.PaginaDto;
import es.decroly.biblioteca.service.LibroService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Libros", description = "Operaciones para gestionar los libros de la biblioteca")
@RequestMapping("/api/libros")
@RequiredArgsConstructor
public class LibroController {

    private final LibroService libroService;

    @Operation(summary = "Listar libros",
            description = "Lista paginada y ordenada. Admite un filtro: texto (título o autor), categoriaId o autor")
    @ApiResponse(responseCode = "200", description = "Página de libros devuelta")
    @GetMapping
    public ResponseEntity<PaginaDto<LibroRespuestaDto>> listar(
            @RequestParam(required = false) String texto,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) String autor,
            @ParameterObject Pageable pageable) {
        return ResponseEntity.ok(PaginaDto.desde(libroService.listar(texto, categoriaId, autor, pageable)));
    }

    @Operation(summary = "Listar libros disponibles")
    @ApiResponse(responseCode = "200", description = "Lista de libros con ejemplares disponibles")
    @GetMapping("/disponibles")
    public ResponseEntity<List<LibroRespuestaDto>> disponibles() {
        return ResponseEntity.ok(libroService.listarDisponibles());
    }

    @Operation(summary = "Buscar libro por ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Libro encontrado"),
            @ApiResponse(responseCode = "404", description = "Libro no encontrado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<LibroRespuestaDto> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(libroService.buscarPorId(id));
    }

    @Operation(summary = "Crear libro")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Libro creado"),
            @ApiResponse(responseCode = "400", description = "Datos no válidos"),
            @ApiResponse(responseCode = "409", description = "Ya existe un libro con ese ISBN")
    })
    @PostMapping
    public ResponseEntity<LibroRespuestaDto> crear(@Valid @RequestBody LibroPeticionDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(libroService.crear(dto));
    }

    @Operation(summary = "Modificar libro")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Libro modificado"),
            @ApiResponse(responseCode = "400", description = "Datos no válidos"),
            @ApiResponse(responseCode = "404", description = "Libro no encontrado"),
            @ApiResponse(responseCode = "409", description = "ISBN repetido o ejemplares por debajo de los préstamos activos")
    })
    @PutMapping("/{id}")
    public ResponseEntity<LibroRespuestaDto> modificar(@PathVariable Long id,
                                                       @Valid @RequestBody LibroPeticionDto dto) {
        return ResponseEntity.ok(libroService.modificar(id, dto));
    }

    @Operation(summary = "Eliminar libro")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Libro eliminado"),
            @ApiResponse(responseCode = "404", description = "Libro no encontrado"),
            @ApiResponse(responseCode = "409", description = "El libro tiene préstamos activos")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        libroService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}