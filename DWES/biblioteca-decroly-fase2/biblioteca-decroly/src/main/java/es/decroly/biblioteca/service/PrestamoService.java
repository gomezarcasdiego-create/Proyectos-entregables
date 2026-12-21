package es.decroly.biblioteca.service;

import es.decroly.biblioteca.dto.PrestamoPeticionDto;
import es.decroly.biblioteca.dto.PrestamoRespuestaDto;
import es.decroly.biblioteca.exception.ConflictException;
import es.decroly.biblioteca.exception.NotFoundException;

import java.util.List;

/**
 * Define las operaciones disponibles para gestionar los préstamos de la biblioteca.
 */
public interface PrestamoService {

    /**
     * Presta un libro a un socio. El número de ejemplares disponibles del libro baja en uno.
     *
     * @param dto identificador del libro y nombre del socio
     * @return préstamo creado
     * @throws NotFoundException si no existe un libro con ese identificador
     * @throws ConflictException si no quedan ejemplares disponibles o el socio ya tiene
     *                           el máximo de préstamos activos
     */
    PrestamoRespuestaDto prestar(PrestamoPeticionDto dto);

    /**
     * Registra la devolución de un préstamo con la fecha de hoy. El número de ejemplares
     * disponibles del libro sube en uno.
     *
     * @param id identificador del préstamo
     * @return préstamo con la fecha de devolución
     * @throws NotFoundException si no existe un préstamo con ese identificador
     * @throws ConflictException si el préstamo ya estaba devuelto
     */
    PrestamoRespuestaDto devolver(Long id);

    /**
     * Lista los préstamos.
     *
     * @param activos si es true, solo los préstamos que no se han devuelto
     * @return lista de préstamos
     */
    List<PrestamoRespuestaDto> listar(boolean activos);

    /**
     * Lista los préstamos sin devolver cuya fecha de devolución prevista es anterior a hoy.
     *
     * @return lista de préstamos vencidos
     */
    List<PrestamoRespuestaDto> listarVencidos();
}
