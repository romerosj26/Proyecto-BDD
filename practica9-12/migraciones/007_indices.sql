\set ON_ERROR_STOP on

CREATE INDEX IF NOT EXISTS ix_renta_cliente ON renta (idcliente);
CREATE INDEX IF NOT EXISTS ix_renta_estado_inicio ON renta (estado, fechahorainicio);
CREATE INDEX IF NOT EXISTS ix_venta_fecha ON venta (fecha);
CREATE INDEX IF NOT EXISTS ix_venta_cliente ON venta (idcliente);
CREATE INDEX IF NOT EXISTS ix_vehiculo_marca_modelo ON vehiculo (marca, modelo);
CREATE INDEX IF NOT EXISTS ix_vehiculo_no_disponible ON vehiculo (estadoinventario) WHERE estadoinventario <> 'Disponible';
