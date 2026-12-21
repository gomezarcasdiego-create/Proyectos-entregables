package es.decroly.biblioteca.service;

import es.decroly.biblioteca.dto.LibroPeticionDto;
import es.decroly.biblioteca.dto.LibroRespuestaDto;
import es.decroly.biblioteca.exception.BadRequestException;
import es.decroly.biblioteca.exception.ConflictException;
import es.decroly.biblioteca.exception.NotFoundException;
import es.decroly.biblioteca.model.Categoria;
import es.decroly.biblioteca.model.Libro;
import es.decroly.biblioteca.repository.CategoriaRepository;
import es.decroly.biblioteca.repository.LibroRepository;
import es.decroly.biblioteca.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LibroServiceImpl implements LibroService {

    private final LibroRepository libroRepository;
    private final CategoriaRepository categoriaRepository;
    private final PrestamoRepository prestamoRepository;

    @Override
    public Page<LibroRespuestaDto> listar(String texto, Long categoriaId, String autor, Pageable pageable) {
        Page<Libro> pagina;
        if (texto != null && !texto.isBlank()) {
            pagina = libroRepository.buscarPorTexto(texto.trim(), pageable);
        } else if (categoriaId != null) {
            pagina = libroRepository.findByCategoriaId(categoriaId, pageable);
        } else if (autor != null && !autor.isBlank()) {
            pagina = libroRepository.findByAutorContainingIgnoreCase(autor.trim(), pageable);
        } else {
            pagina = libroRepository.findAll(pageable);
        }
        return pagina.map(LibroRespuestaDto::desde);
    }

    @Override
    public List<LibroRespuestaDto> listarDisponibles() {
        return libroRepository.findByDisponiblesGreaterThan(0).stream()
                .map(LibroRespuestaDto::desde)
                .toList();
    }

    @Override
    public LibroRespuestaDto buscarPorId(Long id) {
        Libro libro = libroRepository.findById(id).orElse(null);
        if (libro == null) {
            throw new NotFoundException("Libro no encontrado: " + id);
        }
        return LibroRespuestaDto.desde(libro);
    }

    @Override
    public LibroRespuestaDto crear(LibroPeticionDto dto) {
        Categoria categoria = categoriaRepository.findById(dto.getCategoriaId()).orElse(null);
        if (categoria == null) {
            throw new BadRequestException("La categoría indicada no existe");
        }
        if (libroRepository.existsByIsbn(dto.getIsbn())) {
            throw new ConflictException("Ya existe un libro con ese ISBN");
        }

        Libro libro = new Libro(null, dto.getIsbn(), dto.getTitulo().trim(), dto.getAutor().trim(),
                dto.getAnioPublicacion(), dto.getEjemplares(), dto.getEjemplares(), categoria);
        return LibroRespuestaDto.desde(libroRepository.save(libro));
    }

    @Override
    public LibroRespuestaDto modificar(Long id, LibroPeticionDto dto) {
        Libro libro = libroRepository.findById(id).orElse(null);
        if (libro == null) {
            throw new NotFoundException("Libro no encontrado: " + id);
        }
        Categoria categoria = categoriaRepository.findById(dto.getCategoriaId()).orElse(null);
        if (categoria == null) {
            throw new BadRequestException("La categoría indicada no existe");
        }
        if (libroRepository.existsByIsbnAndIdNot(dto.getIsbn(), id)) {
            throw new ConflictException("Ya existe otro libro con ese ISBN");
        }

        long prestamosActivos = prestamoRepository.countByLibroIdAndFechaDevolucionIsNull(id);
        if (dto.getEjemplares() < prestamosActivos) {
            throw new ConflictException("Los ejemplares no pueden ser menos que los préstamos activos ("
                    + prestamosActivos + ")");
        }

        libro.setIsbn(dto.getIsbn());
        libro.setTitulo(dto.getTitulo().trim());
        libro.setAutor(dto.getAutor().trim());
        libro.setAnioPublicacion(dto.getAnioPublicacion());
        libro.setEjemplares(dto.getEjemplares());
        libro.setDisponibles(dto.getEjemplares() - (int) prestamosActivos);
        libro.setCategoria(categoria);
        return LibroRespuestaDto.desde(libroRepository.save(libro));
    }

    @Override
    public void eliminar(Long id) {
        Libro libro = libroRepository.findById(id).orElse(null);
        if (libro == null) {
            throw new NotFoundException("Libro no encontrado: " + id);
        }
        if (prestamoRepository.existsByLibroIdAndFechaDevolucionIsNull(id)) {
            throw new ConflictException("No se puede borrar un libro con préstamos activos");
        }
        libroRepository.delete(libro);
    }
}