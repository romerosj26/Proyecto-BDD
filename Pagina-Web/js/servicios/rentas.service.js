
import { solicitarAPI } from "../shared/api.js";

const RUTA = "/rentas/";

function transformarRenta(renta) {
    return {
        id: renta.id_renta,
        idCliente: renta.id_cliente,
        idEmpleado: renta.id_empleado,
        idVehiculo: renta.id_vehiculo,
        fechaHoraInicio: renta.fecha_hora_inicio,
        fechaHoraDevPrevista: renta.fecha_hora_dev_prevista,
        fechaHoraDevReal: renta.fecha_hora_dev_real,
        tarifaAplicada: Number(renta.tarifa_aplicada),
        importeTotal: Number(renta.importe_total),
        estado: renta.estado
    };
}

function comprobarRespuesta(respuesta, datos, mensaje) {
    if (!respuesta.ok) {
        throw new Error(datos?.detail || mensaje);
    }
}

export async function obtenerRentasAPI() {
    const { respuesta, datos } = await solicitarAPI(RUTA);

    comprobarRespuesta(
        respuesta,
        datos,
        "No fue posible consultar las rentas."
    );

    return datos.map(transformarRenta);
}

export async function obtenerRentaPorIdAPI(idRenta) {
    const { respuesta, datos } = await solicitarAPI(`${RUTA}${idRenta}`);

    comprobarRespuesta(
        respuesta,
        datos,
        "No fue posible consultar la renta."
    );

    return transformarRenta(datos);
}

export async function registrarRentaAPI(datos) {
    const renta = {
        id_cliente: Number(datos.idCliente),
        id_vehiculo: Number(datos.idVehiculo),
        fecha_hora_inicio: datos.fechaHoraInicio,
        fecha_hora_dev_prevista: datos.fechaHoraDevPrevista
    };

    const { respuesta, datos: resultado } = await solicitarAPI(
        RUTA,
        {
            method: "POST",
            datos: renta
        }
    );

    comprobarRespuesta(
        respuesta,
        resultado,
        "No fue posible registrar la renta."
    );

    return transformarRenta(resultado);
}

async function ejecutarAccionRenta(idRenta, accion, mensaje) {
    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${idRenta}/${accion}`,
        { method: "POST" }
    );

    comprobarRespuesta(respuesta, datos, mensaje);

    return datos;
}

export async function iniciarRentaAPI(idRenta) {
    return ejecutarAccionRenta(
        idRenta,
        "iniciar",
        "No fue posible iniciar la renta."
    );
}

export async function finalizarRentaAPI(idRenta) {
    return ejecutarAccionRenta(
        idRenta,
        "finalizar",
        "No fue posible finalizar la renta."
    );
}

export async function cancelarRentaAPI(idRenta) {
    return ejecutarAccionRenta(
        idRenta,
        "cancelar",
        "No fue posible cancelar la renta."
    );
}
