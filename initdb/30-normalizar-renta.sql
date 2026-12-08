\set ON_ERROR_STOP on
\i /migraciones/003_crear_renta_plana.sql
\i /sql/importar_rentas_historicas.sql
\i /migraciones/004_normalizar_renta_plana.sql
