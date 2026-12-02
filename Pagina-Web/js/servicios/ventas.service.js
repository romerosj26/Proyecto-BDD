
import { solicitarAPI } from "../shared/api.js";

const RUTA = "/ventas/";

function transformarVenta(venta) {
    return {
        idVenta: venta.id_venta,
        idCliente: venta.id_cliente,
        idEmpleado: venta.id_empleado,
        fecha: venta.fecha,
        importeTotal: Number(venta.importe_total),
        detalles: venta.detalles.map(detalle => ({
            numLinea: detalle.num_linea,
            idVehiculo: detalle.id_vehiculo,
            precioAplicado: Number(detalle.precio_aplicado)
        }))
    };
}

function comprobarRespuesta(respuesta, datos, mensaje) {
    if (!respuesta.ok) {
        throw new Error(datos?.detail || mensaje);
    }
}

export async function obtenerVentasAPI() {
    const { respuesta, datos } = await solicitarAPI(RUTA);

    comprobarRespuesta(
        respuesta,
        datos,
        "No fue posible consultar las ventas."
    );

    return datos.map(transformarVenta);
}

export async function obtenerVentaPorIdAPI(idVenta) {
    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${idVenta}`
    );

    comprobarRespuesta(
        respuesta,
        datos,
        "No fue posible consultar la venta."
    );

    return transformarVenta(datos);
}

export async function registrarVentaAPI(datos) {
    const venta = {
        id_cliente: Number(datos.idCliente),
        vehiculos: datos.vehiculos.map(Number)
    };

    const { respuesta, datos: resultado } = await solicitarAPI(
        RUTA,
        {
            method: "POST",
            datos: venta
        }
    );

    comprobarRespuesta(
        respuesta,
        resultado,
        "No fue posible registrar la venta."
    );

    return transformarVenta(resultado);
}
