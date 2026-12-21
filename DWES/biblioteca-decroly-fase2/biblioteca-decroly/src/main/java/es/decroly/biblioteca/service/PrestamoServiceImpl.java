package es.decroly.biblioteca.service;

import es.decroly.biblioteca.config.BibliotecaProperties;
import es.decroly.biblioteca.dto.PrestamoPeticionDto;
import es.decroly.biblioteca.dto.PrestamoRespuestaDto;
import es.decroly.biblioteca.exception.ConflictException;
import es.decroly.biblioteca.exception.NotFoundException;
import es.decroly.biblioteca.model.Libro;
import es.decroly.biblioteca.model.Prestamo;
import es.decroly.biblioteca.repository.LibroRepository;
import es.decroly.biblioteca.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrestamoServiceImpl implements PrestamoService {

    private final PrestamoRepository prestamoRepository;
    private final LibroRepository libroRepository;
    private final BibliotecaProperties propiedades;

    @Override
    @Transactional
    public PrestamoRespuestaDto prestar(PrestamoPeticionDto dto) {
        Libro libro = libroRepository.findById(dto.getLibroId()).orElse(null);
        if (libro == null) {
            throw new NotFoundException("Libro no encontrado: " + dto.getLibroId());
        }
        if (libro.getDisponibles() <= 0) {
            throw new ConflictException("No quedan ejemplares disponibles de ese libro");
        }
        String socio = dto.getNombreSocio().trim();
        long prestamosActivos = prestamoRepository.countByNombreSocioIgnoreCaseAndFechaDevolucionIsNull(socio);
        if (prestamosActivos >= propiedades.getMaxPrestamos()) {
            throw new ConflictException("El socio ya tiene el máximo de préstamos activos ("
                    + propiedades.getMaxPrestamos() + ")");
        }

        libro.setDisponibles(libro.getDisponibles() - 1);
        libroRepository.save(libro);

        LocalDate hoy = LocalDate.now();
        Prestamo prestamo = new Prestamo(null, libro, socio, hoy, hoy.plusDays(propiedades.getDiasPrestamo()), null);
        return PrestamoRespuestaDto.desde(prestamoRepository.save(prestamo));
    }

    @Override
    @Transactional
    public PrestamoRespuestaDto devolver(Long id) {
        Prestamo prestamo = prestamoRepository.findById(id).orElse(null);
        if (prestamo == null) {
            throw new NotFoundException("Préstamo no encontrado: " + id);
        }
        if (prestamo.getFechaDevolucion() != null) {
            throw new ConflictException("El préstamo ya estaba devuelto");
        }

        prestamo.setFechaDevolucion(LocalDate.now());
        prestamoRepository.save(prestamo);

        Libro libro = prestamo.getLibro();
        libro.setDisponibles(libro.getDisponibles() + 1);
        libroRepository.save(libro);

        return PrestamoRespuestaDto.desde(prestamo);
    }

    @Override
    public List<PrestamoRespuestaDto> listar(boolean activos) {
        List<Prestamo> prestamos;
        if (activos) {
            prestamos = prestamoRepository.findByFechaDevolucionIsNull();
        } else {
            prestamos = prestamoRepository.findAll();
        }
        return prestamos.stream().map(PrestamoRespuestaDto::desde).toList();
    }

    @Override
    public List<PrestamoRespuestaDto> listarVencidos() {
        return prestamoRepository.buscarVencidos(LocalDate.now()).stream()
                .map(PrestamoRespuestaDto::desde)
                .toList();
    }
}
