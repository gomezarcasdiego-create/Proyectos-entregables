package es.decroly.biblioteca.service;

import es.decroly.biblioteca.dto.CategoriaPeticionDto;
import es.decroly.biblioteca.dto.CategoriaRespuestaDto;
import es.decroly.biblioteca.exception.ConflictException;
import es.decroly.biblioteca.exception.NotFoundException;
import es.decroly.biblioteca.model.Categoria;
import es.decroly.biblioteca.repository.CategoriaRepository;
import es.decroly.biblioteca.repository.LibroRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;


import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoriaServiceImpl implements CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final LibroRepository libroRepository;
    @Override
    public List<CategoriaRespuestaDto> listar() {
        return categoriaRepository.findAll().stream()
                .map(CategoriaRespuestaDto::desde)
                .toList();
    }

    @Override
    public CategoriaRespuestaDto buscarCategoriaPorId(Long id) {
        Categoria categoria = categoriaRepository.findById(id).orElse(null);
        if (categoria == null) {
            throw new NotFoundException("Categoría no encontrada: " + id);
        }
        return CategoriaRespuestaDto.desde(categoria);
    }

    @Override
    public CategoriaRespuestaDto crearCategoria(CategoriaPeticionDto dto) {
        String nombre = dto.getNombre().trim();
        if (categoriaRepository.existsByNombreIgnoreCase(nombre)) {
            throw new ConflictException("Ya existe una categoría con ese nombre");
        }
        Categoria categoria = new Categoria(null, nombre, dto.getDescripcion());
        return CategoriaRespuestaDto.desde(categoriaRepository.save(categoria));
    }

    @Override
    public CategoriaRespuestaDto actualizarCategoria(Long id, CategoriaPeticionDto dto) {
        Categoria categoria = categoriaRepository.findById(id).orElse(null);
        if (categoria == null) {
            throw new NotFoundException("Categoría no encontrada: " + id);
        }
        String nombre = dto.getNombre().trim();
        if (categoriaRepository.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
            throw new ConflictException("Ya existe una categoría con ese nombre");
        }
        categoria.setNombre(nombre);
        categoria.setDescripcion(dto.getDescripcion());
        return CategoriaRespuestaDto.desde(categoriaRepository.save(categoria));
    }

    @Override
    public void eliminarCategoria(Long id) {
        Categoria categoria = categoriaRepository.findById(id).orElse(null);
        if (categoria == null) {
            throw new NotFoundException("Categoría no encontrada: " + id);
        }
        if (libroRepository.existsByCategoriaId(id)) {
            throw new ConflictException("No se puede borrar una categoría que tiene libros");
        }
        categoriaRepository.delete(categoria);
    }
}