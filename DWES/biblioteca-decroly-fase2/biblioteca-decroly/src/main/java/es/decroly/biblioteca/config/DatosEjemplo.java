package es.decroly.biblioteca.config;

import es.decroly.biblioteca.model.Categoria;
import es.decroly.biblioteca.model.Libro;
import es.decroly.biblioteca.model.Prestamo;
import es.decroly.biblioteca.repository.CategoriaRepository;
import es.decroly.biblioteca.repository.LibroRepository;
import es.decroly.biblioteca.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

/**
 * Carga datos de ejemplo al arrancar, solo si la base de datos está vacía.
 */
@Component
@RequiredArgsConstructor
public class DatosEjemplo implements CommandLineRunner {

    private final CategoriaRepository categoriaRepository;
    private final LibroRepository libroRepository;
    private final PrestamoRepository prestamoRepository;
    private final BibliotecaProperties propiedades;

    @Override
    public void run(String... args) {
        if (categoriaRepository.count() > 0) {
            return;
        }

        Categoria novela = categoriaRepository.save(new Categoria(null, "Novela", "Libros de ficción y novelas"));
        Categoria fantasia = categoriaRepository.save(new Categoria(null, "Fantasía", "Mundos imaginarios y magia"));
        Categoria ciencia = categoriaRepository.save(new Categoria(null, "Ciencia", "Divulgación científica"));

        // Los libros con préstamos activos tienen un ejemplar menos disponible
        Libro cienAnios = libroRepository.save(new Libro(null, "9788437604947", "Cien años de soledad",
                "Gabriel García Márquez", 1967, 3, 2, novela));
        Libro sombraViento = libroRepository.save(new Libro(null, "9788408163435", "La sombra del viento",
                "Carlos Ruiz Zafón", 2001, 2, 1, novela));
        Libro quijote = libroRepository.save(new Libro(null, "9788420412146", "Don Quijote de la Mancha",
                "Miguel de Cervantes", 1605, 2, 2, novela));
        libroRepository.save(new Libro(null, "9788445071403", "El hobbit",
                "J. R. R. Tolkien", 1937, 4, 4, fantasia));
        libroRepository.save(new Libro(null, "9788498387087", "Canción de hielo y fuego",
                "George R. R. Martin", 1996, 2, 2, fantasia));
        libroRepository.save(new Libro(null, "9788497592208", "Cosmos",
                "Carl Sagan", 1980, 3, 3, ciencia));

        LocalDate hoy = LocalDate.now();
        int dias = propiedades.getDiasPrestamo();

        // Préstamo vencido: sin devolver y con la fecha prevista ya pasada
        LocalDate inicioVencido = hoy.minusDays(dias + 10L);
        prestamoRepository.save(new Prestamo(null, cienAnios, "Lucía Pérez",
                inicioVencido, inicioVencido.plusDays(dias), null));

        // Préstamo ya devuelto
        LocalDate inicioDevuelto = hoy.minusDays(20);
        prestamoRepository.save(new Prestamo(null, quijote, "Marcos Gómez",
                inicioDevuelto, inicioDevuelto.plusDays(dias), hoy.minusDays(10)));

        // Préstamo activo
        prestamoRepository.save(new Prestamo(null, sombraViento, "Ana Ruiz",
                hoy.minusDays(2), hoy.minusDays(2).plusDays(dias), null));
    }
}
