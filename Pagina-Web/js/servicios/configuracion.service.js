import { solicitarAPI } from "../shared/api.js";

const RUTA = "/configuracion/";

function transformarConfiguracion(configuracion) {
    return {
        nombreComercial: configuracion.nombre_comercial,
        razonSocial: configuracion.razon_social,
        rfc: configuracion.rfc,
        telefono: configuracion.telefono,
        correo: configuracion.correo,
        direccion: configuracion.direccion,

        moneda: configuracion.moneda,
        formatoFecha: configuracion.formato_fecha,
        zonaHoraria: configuracion.zona_horaria,

        duracionPredeterminadaRenta: configuracion.duracion_renta_dias
    };
}

function prepararConfiguracion(configuracion) {
    return {
        nombre_comercial: configuracion.nombreComercial,
        razon_social: configuracion.razonSocial,
        rfc: configuracion.rfc,
        telefono: configuracion.telefono,
        correo: configuracion.correo,
        direccion: configuracion.direccion,

        moneda: configuracion.moneda,
        formato_fecha: configuracion.formatoFecha,
        zona_horaria: configuracion.zonaHoraria,

        duracion_renta_dias: Number(configuracion.duracionPredeterminadaRenta)
    };
}

function obtenerMensajeError(datos, mensajePredeterminado) {
    const detalle = datos?.detail;

    // Los errores de validación de FastAPI llegan como lista.
    if (Array.isArray(detalle) && detalle.length > 0) {
        return detalle[0].msg?.replace(/^Value error, /, "") || mensajePredeterminado;
    }

    return typeof detalle === "string" ? detalle : mensajePredeterminado;
}

export async function obtenerConfiguracionAPI() {
    const { respuesta, datos } = await solicitarAPI(RUTA);

    if (!respuesta.ok) {
        throw new Error(
            obtenerMensajeError(datos, "No fue posible consultar la configuración.")
        );
    }

    return transformarConfiguracion(datos);
}

export async function guardarConfiguracionAPI(configuracion) {
    const { respuesta, datos } = await solicitarAPI(
        RUTA,
        {
            method: "PUT",
            datos: prepararConfiguracion(configuracion)
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            obtenerMensajeError(datos, "No fue posible guardar la configuración.")
        );
    }

    return transformarConfiguracion(datos);
}