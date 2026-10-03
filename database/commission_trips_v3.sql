-- Viajes v3: tipo de comision (porcentaje o fija) y monto pactado.
-- Ejecutar DESPUES de commission_trips.sql y commission_trips_v2.sql, antes del deploy.
-- Solo modifica la tabla commission_trips; ninguna otra tabla se altera.
--
-- commission_type: 0 = porcentaje, 1 = fija (monto fijo por viaje).
-- commission_value: reemplaza a `percentage` (se renombra conservando los datos).
--   Si es porcentaje guarda el porcentaje pactado; si es fija, el monto fijo pactado por viaje.
--   Se amplia a decimal(12,2) para admitir montos.
-- Los viajes ya cargados quedan como tipo porcentaje (DEFAULT 0), que es como fueron cargados.

ALTER TABLE `commission_trips`
  ADD COLUMN `commission_type` tinyint(1) NOT NULL DEFAULT 0 AFTER `tons`,
  CHANGE COLUMN `percentage` `commission_value` decimal(12,2) DEFAULT NULL AFTER `commission_type`;
