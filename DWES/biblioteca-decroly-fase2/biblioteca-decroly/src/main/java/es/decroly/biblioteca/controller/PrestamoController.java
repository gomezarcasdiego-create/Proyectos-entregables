package es.decroly.biblioteca.controller;

import es.decroly.biblioteca.dto.PrestamoPeticionDto;
import es.decroly.biblioteca.dto.PrestamoRespuestaDto;
import es.decroly.biblioteca.service.PrestamoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Préstamos", description = "Operaciones para prestar y devolver libros")
@RequestMapping("/api/prestamos")
@RequiredArgsConstructor
public class PrestamoController {

    private final PrestamoService prestamoService;

    @Operation(summary = "Prestar un libro")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Préstamo creado"),
            @ApiResponse(responseCode = "400", description = "Datos no válidos"),
            @ApiResponse(responseCode = "404", description = "Libro no encontrado"),
            @ApiResponse(responseCode = "409", description = "Sin ejemplares disponibles o el socio tiene el máximo de préstamos activos")
    })
    @PostMapping
    public ResponseEntity<PrestamoRespuestaDto> prestar(@Valid @RequestBody PrestamoPeticionDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(prestamoService.prestar(dto));
    }

    @Operation(summary = "Devolver un libro", description = "Registra la devolución con la fecha de hoy")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Devolución registrada"),
            @ApiResponse(responseCode = "404", description = "Préstamo no encontrado"),
            @ApiResponse(responseCode = "409", description = "El préstamo ya estaba devuelto")
    })
    @PutMapping("/{id}/devolucion")
    public ResponseEntity<PrestamoRespuestaDto> devolver(@PathVariable Long id) {
        return ResponseEntity.ok(prestamoService.devolver(id));
    }

    @Operation(summary = "Listar préstamos", description = "Con activos=true, solo los préstamos que no se han devuelto")
    @ApiResponse(responseCode = "200", description = "Lista de préstamos devuelta")
    @GetMapping
    public ResponseEntity<List<PrestamoRespuestaDto>> listar(@RequestParam(defaultValue = "false") boolean activos) {
        return ResponseEntity.ok(prestamoService.listar(activos));
    }

    @Operation(summary = "Listar préstamos vencidos", description = "Préstamos sin devolver con la fecha prevista ya pasada")
    @ApiResponse(responseCode = "200", description = "Lista de préstamos vencidos devuelta")
    @GetMapping("/vencidos")
    public ResponseEntity<List<PrestamoRespuestaDto>> vencidos() {
        return ResponseEntity.ok(prestamoService.listarVencidos());
    }
}
