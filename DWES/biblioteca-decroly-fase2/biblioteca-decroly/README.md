# Biblioteca Decroly

API REST para gestionar las categorías, los libros y los préstamos de la biblioteca. Los datos se guardan en MySQL con Spring Data JPA.

## Qué necesito

- Java 25, que es la versión configurada en el proyecto.
- MySQL en `localhost:3306`.
- El proyecto ya incluye Maven Wrapper.

## Cómo crear la base de datos

1. Abre MySQL con un usuario administrador (por ejemplo `root`):

```powershell
mysql -u root -p
```

2. Ejecuta el script que crea la base de datos `biblioteca` y el usuario `biblioteca`:

```sql
SOURCE docs/sql/crear-bd.sql;
```

El usuario `biblioteca` (contraseña `biblioteca`) solo tiene permisos sobre la base de datos `biblioteca`. Las tablas las crea Hibernate al arrancar la aplicación y, si la base de datos está vacía, se cargan datos de ejemplo (3 categorías, 6 libros y 3 préstamos).

## Propiedades de conexión

Están en `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/biblioteca
spring.datasource.username=biblioteca
spring.datasource.password=biblioteca
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Otros valores de configuración:

- Nombre: `biblioteca.nombre=Biblioteca Decroly`
- Máximo de préstamos activos por socio: `biblioteca.max-prestamos=3`
- Días de préstamo: `biblioteca.dias-prestamo=15`
- Parámetros de paginación: `pagina`, `tamano` y `orden`

## Cómo arrancarlo

Abre PowerShell en la carpeta del proyecto y ejecuta:

```powershell
.\mvnw.cmd spring-boot:run
```

También se puede arrancar desde IntelliJ ejecutando `BibliotecaDecrolyApplication`.

La aplicación usa esta dirección: `http://localhost:8080`.

## Rutas

### Categorías

| Método | Ruta | Para qué sirve |
|---|---|---|
| GET | `/api/categorias` | Ver todas las categorías |
| GET | `/api/categorias/{id}` | Buscar una categoría |
| POST | `/api/categorias` | Crear una categoría |
| PUT | `/api/categorias/{id}` | Modificar una categoría |
| DELETE | `/api/categorias/{id}` | Borrar una categoría (409 si tiene libros) |

### Libros

| Método | Ruta | Para qué sirve |
|---|---|---|
| GET | `/api/libros?pagina=0&tamano=10&orden=titulo` | Ver los libros paginados y ordenados |
| GET | `/api/libros?texto=...` | Buscar por título o autor |
| GET | `/api/libros?categoriaId=1` | Buscar por categoría |
| GET | `/api/libros?autor=...` | Buscar por autor |
| GET | `/api/libros/disponibles` | Ver los libros disponibles |
| GET | `/api/libros/{id}` | Buscar un libro |
| POST | `/api/libros` | Crear un libro |
| PUT | `/api/libros/{id}` | Modificar un libro |
| DELETE | `/api/libros/{id}` | Borrar un libro (409 si tiene préstamos activos) |

Los filtros `texto`, `categoriaId` y `autor` no se combinan: se usa un solo filtro cada vez.

### Préstamos

| Método | Ruta | Para qué sirve |
|---|---|---|
| POST | `/api/prestamos` | Prestar un libro. Cuerpo: `libroId` y `nombreSocio` |
| PUT | `/api/prestamos/{id}/devolucion` | Registrar la devolución con la fecha de hoy |
| GET | `/api/prestamos` | Ver los préstamos |
| GET | `/api/prestamos?activos=true` | Ver solo los préstamos sin devolver |
| GET | `/api/prestamos/vencidos` | Ver los préstamos sin devolver con la fecha prevista ya pasada |

### Información de la biblioteca

| Método | Ruta | Para qué sirve |
|---|---|---|
| GET | `/api/biblioteca/info` | Ver el nombre y los datos de préstamo |

## Swagger y Postman

- Swagger: `http://localhost:8080/swagger-ui.html`
- OpenAPI: `http://localhost:8080/v3/api-docs` (exportado en `docs/openapi.json`)
- La colección de Postman está en `postman/`. La variable `baseUrl` vale `http://localhost:8080`.
