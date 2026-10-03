-- Viajes cargados por los operadores logisticos para el cobro de comisiones.
-- Tabla nueva: no modifica ninguna tabla existente. Ejecutar antes del deploy.
-- Sin claves foraneas a proposito: eliminar un transportista o usuario no debe fallar.
-- settled: 0 = sin liquidar, 1 = liquidado, 2 = rechazado.

CREATE TABLE IF NOT EXISTS `commission_trips` (
  `trip_id` int unsigned NOT NULL AUTO_INCREMENT,
  `ctg` varchar(70) NOT NULL,
  `truck_driver_id` int unsigned NOT NULL,
  `user_name` varchar(70) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `settled` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`trip_id`),
  UNIQUE KEY `ctg` (`ctg`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
