CREATE DATABASE IF NOT EXISTS controlpagos;
USE controlpagos;

CREATE TABLE IF NOT EXISTS usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100)       NOT NULL,
  email         VARCHAR(120)       NOT NULL UNIQUE,
  password_hash VARCHAR(140)       NOT NULL,
  password_salt VARCHAR(64)        NOT NULL,
  created_at    TIMESTAMP          DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS hogares (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT                NOT NULL,
  nombre     VARCHAR(100)       NOT NULL,
  tipo       VARCHAR(50)        DEFAULT 'Casa',
  direccion  VARCHAR(180)       NULL,
  created_at TIMESTAMP          DEFAULT CURRENT_TIMESTAMP,
  INDEX (usuario_id)
);

CREATE TABLE IF NOT EXISTS servicios (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id          INT                NOT NULL,
  hogar_id            INT                NOT NULL,
  categoria           VARCHAR(50)        NOT NULL DEFAULT 'Luz',
  tipo                VARCHAR(60)        NOT NULL DEFAULT 'Contrato formal',
  nombre              VARCHAR(80)        NOT NULL,
  proveedor           VARCHAR(80)        NULL,
  frecuencia          VARCHAR(40)        DEFAULT 'Mensual',
  monto_estimado      DECIMAL(10,2)      NULL,
  proximo_vencimiento DATE               NULL,
  estado              VARCHAR(30)        DEFAULT 'Activo',
  created_at          TIMESTAMP          DEFAULT CURRENT_TIMESTAMP,
  INDEX (usuario_id),
  INDEX (hogar_id)
);

CREATE TABLE IF NOT EXISTS pagos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  servicio     VARCHAR(50)        NOT NULL,
  monto        DECIMAL(10,2)      NOT NULL,
  fecha_limite DATE               NOT NULL,
  estado       ENUM('Pendiente','Pagado') DEFAULT 'Pendiente',
  usuario_id   INT                NULL,
  hogar_id     INT                NULL,
  servicio_id  INT                NULL,
  proveedor    VARCHAR(80)        NULL,
  notas        VARCHAR(255)       NULL,
  fecha_pago   DATE               NULL
);
