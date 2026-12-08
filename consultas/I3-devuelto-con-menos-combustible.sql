-- Pregunta: ¿Qué rentas se devolvieron con menos combustible del que tenía el vehículo al entregarse?
-- Filas: 12
SELECT r.idrenta, e.nivelcombustible AS al_entregar, d.nivelcombustible AS al_devolver
FROM renta r
JOIN inspeccionrenta e ON e.idrenta = r.idrenta AND e.tipo = 'Entrega'
JOIN inspeccionrenta d ON d.idrenta = r.idrenta AND d.tipo = 'Devolución'
WHERE d.nivelcombustible < e.nivelcombustible
ORDER BY r.idrenta;
