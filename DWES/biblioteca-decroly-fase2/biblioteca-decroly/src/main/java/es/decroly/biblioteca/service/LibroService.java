package es.decroly.biblioteca.service;

import es.decroly.biblioteca.dto.LibroPeticionDto;
import es.decroly.biblioteca.dto.LibroRespuestaDto;
import es.decroly.biblioteca.exception.BadRequestException;
import es.decroly.biblioteca.exception.ConflictException;
import es.decroly.biblioteca.exception.NotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * Define las operaciones disponibles para gestionar libros de la biblioteca.
 */
public interface LibroService {

    /**
     * Lista los libros de forma paginada y ordenada. Solo se aplica un filtro,
     * con este orden de prioridad: texto, categoría y autor. Sin filtro devuelve todos.
     *
     * @param texto texto a buscar en el título o en el autor (sin distinguir mayúsculas), puede ser null
     * @param categoriaId identificador de la categoría por la que filtrar, puede ser null
     * @param autor texto a buscar en el autor (sin distinguir mayúsculas), puede ser null
     * @param pageable página, tamaño y ordenación solicitados
     * @return página de libros
     */
    Page<LibroRespuestaDto> listar(String texto, Long categoriaId, String autor, Pageable pageable);

    /**
     * Devuelve los libros que tienen al menos un ejemplar disponible.
     *
     * @return lista de libros disponibles
     */
    List<LibroRespuestaDto> listarDisponibles();

    /**
     * Busca un libro por su identificador.
     *
     * @param id identificador del libro
     * @return libro encontrado
     * @throws NotFoundException si no existe un libro con ese identificador
     */
    LibroRespuestaDto buscarPorId(Long id);

    /**
     * Crea un libro; al crearlo, los ejemplares disponibles son todos los ejemplares.
     *
     * @param dto datos del libro que se va a crear
     * @return libro creado
     * @throws BadRequestException si la categoría indicada no existe
     * @throws ConflictException si ya existe un libro con ese ISBN
     */
    LibroRespuestaDto crear(LibroPeticionDto dto);

    /**
     * Modifica un libro existente y recalcula los ejemplares disponibles.
     *
     * @param id identificador del libro que se va a modificar
     * @param dto nuevos datos del libro
     * @return libro modificado
     * @throws NotFoundException si no existe un libro con ese identificador
     * @throws BadRequestException si la categoría indicada no existe
     * @throws ConflictException si otro libro ya tiene ese ISBN o los ejemplares
     *                           quedan por debajo de los préstamos activos
     */
    LibroRespuestaDto modificar(Long id, LibroPeticionDto dto);

    /**
     * Elimina un libro por su identificador.
     *
     * @param id identificador del libro que se va a eliminar
     * @throws NotFoundException si no existe un libro con ese identificador
     * @throws ConflictException si el libro tiene préstamos activos
     */
    void eliminar(Long id);
}