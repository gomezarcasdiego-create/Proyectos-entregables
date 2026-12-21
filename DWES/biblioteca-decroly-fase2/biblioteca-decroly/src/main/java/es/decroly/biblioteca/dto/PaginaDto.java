package es.decroly.biblioteca.dto;

import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Forma de las páginas que devuelve la API: contenido, pagina, tamano, totalElementos y totalPaginas.
 */
public record PaginaDto<T>(
        List<T> contenido,
        int pagina,
        int tamano,
        long totalElementos,
        int totalPaginas) {

    public static <T> PaginaDto<T> desde(Page<T> page) {
        return new PaginaDto<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
