-- Viajes v2: tarifa, toneladas descargadas, porcentaje de comision y empresa.
-- Ejecutar DESPUES de commission_trips.sql y antes del deploy.
-- Solo modifica la tabla commission_trips; ninguna otra tabla se altera.
-- Las columnas admiten NULL para no romper los viajes ya cargados; el sistema las exige en los viajes nuevos.
-- company_name es una COPIA de truckdrivers.company_name al momento de cargar el viaje (no una relacion),
-- para que un cambio de empresa del chofer no modifique viajes anteriores.

ALTER TABLE `commission_trips`
  ADD COLUMN `rate` decimal(12,2) DEFAULT NULL AFTER `truck_driver_id`,
  ADD COLUMN `tons` decimal(10,3) DEFAULT NULL AFTER `rate`,
  ADD COLUMN `percentage` decimal(5,2) DEFAULT NULL AFTER `tons`,
  ADD COLUMN `company_name` varchar(70) DEFAULT NULL AFTER `percentage`;

-- OPCIONAL: completar la empresa de los viajes cargados antes de esta version con la empresa ACTUAL del chofer.
-- Descomentar solo si se desea.
-- UPDATE commission_trips JOIN truckdrivers ON commission_trips.truck_driver_id = truckdrivers.truck_driver_id
--   SET commission_trips.company_name = truckdrivers.company_name
--   WHERE commission_trips.company_name IS NULL;
