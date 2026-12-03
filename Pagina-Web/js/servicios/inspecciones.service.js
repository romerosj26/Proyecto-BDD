
import { solicitarAPI } from "../shared/api.js";

const RUTA = "/rentas/";

/**
 * Convierte una inspección del backend
 * al formato utilizado por el frontend.
 */
function transformarInspeccion(inspeccion) {
    return {
        id: inspeccion.id_inspeccion,
        idRenta: inspeccion.id_renta,
        tipo: inspeccion.tipo,
        fechaHora: inspeccion.fecha_hora,
        kilometraje: inspeccion.kilometraje,
        nivelCombustible: inspeccion.nivel_combustible,
        observaciones: inspeccion.observaciones || ""
    };
}

/**
 * Registra una inspección de Entrega o Devolución.
 */
export async function registrarInspeccionAPI(idRenta, inspeccion) {
    const datosInspeccion = {
        tipo: inspeccion.tipo,
        kilometraje: Number(inspeccion.kilometraje),
        nivel_combustible: Number(inspeccion.nivelCombustible),
        observaciones: inspeccion.observaciones?.trim() || null
    };

    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${idRenta}/inspecciones`,
        {
            method: "POST",
            datos: datosInspeccion
        }
    );

    if(!respuesta.ok) {
        throw new Error(datos.detail || "No fue posible registrar la inspección.");
    }
    return transformarInspeccion(datos);
}

/**
 * Consulta las inspecciones asociadas a una renta.
 */
export async function obtenerInspeccionesRentaAPI(idRenta) {
    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${idRenta}/inspecciones`
    );

    if (!respuesta.ok) {
        throw new Error(datos.detail || "No fue posible consultar las inspecciones.");
    }
    return datos.map(transformarInspeccion);
}
