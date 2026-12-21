package es.decroly.biblioteca.service;

import es.decroly.biblioteca.dto.CategoriaPeticionDto;
import es.decroly.biblioteca.dto.CategoriaRespuestaDto;
import es.decroly.biblioteca.exception.ConflictException;
import es.decroly.biblioteca.exception.NotFoundException;

import java.util.List;

/**
 * Define las operaciones disponibles para gestionar categorías de la biblioteca.
 */
public interface CategoriaService {

    /**
     * Devuelve todas las categorías.
     *
     * @return lista de categorías
     */
    List<CategoriaRespuestaDto> listar();

    /**
     * Busca una categoría por su identificador.
     *
     * @param id identificador de la categoría
     * @return categoría encontrada
     * @throws NotFoundException si no existe una categoría con ese identificador
     */
    CategoriaRespuestaDto buscarCategoriaPorId(Long id);

    /**
     * Crea una categoría.
     *
     * @param dto datos de la categoría que se va a crear
     * @return categoría creada
     * @throws ConflictException si ya existe una categoría con ese nombre
     */
    CategoriaRespuestaDto crearCategoria(CategoriaPeticionDto dto);

    /**
     * Actualiza una categoría existente.
     *
     * @param id identificador de la categoría que se va a actualizar
     * @param dto nuevos datos de la categoría
     * @return categoría actualizada
     * @throws NotFoundException si no existe una categoría con ese identificador
     * @throws ConflictException si ya existe otra categoría con ese nombre
     */
    CategoriaRespuestaDto actualizarCategoria(Long id, CategoriaPeticionDto dto);

    /**
     * Elimina una categoría existente.
     *
     * @param id identificador de la categoría que se va a eliminar
     * @throws NotFoundException si no existe una categoría con ese identificador
     * @throws ConflictException si la categoría tiene libros
     */
    void eliminarCategoria(Long id);
}