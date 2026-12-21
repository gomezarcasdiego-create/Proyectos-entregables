-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS biblioteca
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Crear el usuario de la biblioteca
CREATE USER IF NOT EXISTS 'biblioteca'@'localhost'
IDENTIFIED BY 'biblioteca';

-- Dar permisos al usuario solo sobre esa base de datos
GRANT ALL PRIVILEGES ON biblioteca.*
TO 'biblioteca'@'localhost';

-- Aplicar los permisos
FLUSH PRIVILEGES;
