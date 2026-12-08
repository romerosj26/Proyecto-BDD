
// import { solicitarAPI } from "../shared/api.js";

// const RUTA = "/vehiculos/";

// /**
//  * Convierte la respuesta del backend al formato
//  * que utilizan los módulos del frontend.
//  */
// function transformarVehiculo(vehiculo) {
//     return {
//         id: vehiculo.id_vehiculo,
//         nombre: `${vehiculo.marca} ${vehiculo.modelo}`,
//         marca: vehiculo.marca,
//         modelo: vehiculo.modelo,
//         version: vehiculo.version ?? "",
//         tipo: vehiculo.tipo ?? "",
//         anio: vehiculo.anio,
//         color: vehiculo.color,
//         placas: vehiculo.placas ?? "",
//         vin: vehiculo.vin,
//         kilometraje: vehiculo.kilometraje,
//         precio: vehiculo.precio_venta,
//         condicion: vehiculo.condicion,
//         estado: vehiculo.estado_inventario === "Fuera de servicio"
//             ? "Mantenimiento"
//             : vehiculo.estado_inventario,
//         habilitadoVenta: vehiculo.precio_venta !== null,
//         habilitadoRenta: vehiculo.habilitado_renta,
//         tarifaDiaria: vehiculo.tarifa_diaria,
//         categoriaRenta: vehiculo.categoria_renta
//     };
// }

// /**
//  * Consulta todos los vehículos.
//  */
// export async function obtenerVehiculosAPI() {
//     const { respuesta, datos } = await solicitarAPI(RUTA);

//     if (!respuesta.ok) {
//         throw new Error(
//             datos.detail || "No fue posible consultar los vehículos."
//         );
//     }

//     return datos.map(transformarVehiculo);
// }

// /**
//  * Habilita un vehículo para renta.
//  */
// export async function habilitarVehiculoRentaAPI(id, datos) {
//     const { respuesta, datos: resultado } = await solicitarAPI(
//         `${RUTA}${id}/habilitar-renta`,
//         {
//             method: "POST",
//             datos: {
//                 tarifa_diaria: Number(datos.tarifaDiaria),
//                 categoria: datos.categoria
//             }
//         }
//     );

//     if (!respuesta.ok) {
//         throw new Error(
//             resultado.detail || "No fue posible habilitar el vehículo para renta."
//         );
//     }

//     return resultado;
// }

// /**
//  * Retira la modalidad de renta de un vehículo.
//  */
// export async function deshabilitarVehiculoRentaAPI(id) {
//     const { respuesta, datos } = await solicitarAPI(
//         `${RUTA}${id}/habilitar-renta`,
//         { method: "DELETE" }
//     );

//     if (!respuesta.ok) {
//         throw new Error(
//             datos.detail || "No fue posible retirar la habilitación de renta."
//         );
//     }

//     return datos;
// }

// /**
//  * Registra un vehículo.
//  */
// export async function registrarVehiculoAPI(vehiculo) {
//     const { respuesta, datos } = await solicitarAPI(RUTA, {
//         method: "POST",
//         datos: {
//             vin: vehiculo.vin,
//             marca: vehiculo.marca,
//             modelo: vehiculo.modelo,
//             anio: vehiculo.anio,
//             color: vehiculo.color,
//             kilometraje: 0,
//             tipo: vehiculo.tipo || null,
//             version: vehiculo.version.trim() || null,
//             placas: vehiculo.placas.trim().toUpperCase() || null,
//             precio_venta: vehiculo.precio,
//             condicion: vehiculo.condicion,
//             estado: vehiculo.estado
//         }
//     });

//     if (!respuesta.ok) {
//         throw new Error(
//             datos.detail || "No fue posible registrar el vehículo."
//         );
//     }

//     return transformarVehiculo(datos);
// }

// /**
//  * Actualiza un vehículo.
//  */
// export async function actualizarVehiculoAPI(id, vehiculo) {
//     const { respuesta, datos } = await solicitarAPI(
//         `${RUTA}${id}`,
//         {
//             method: "PUT",
//             datos: {
//                 vin: vehiculo.vin,
//                 marca: vehiculo.marca,
//                 modelo: vehiculo.modelo,
//                 anio: vehiculo.anio,
//                 color: vehiculo.color,
//                 tipo: vehiculo.tipo || null,
//                 version: vehiculo.version.trim() || null,
//                 placas: vehiculo.placas.trim().toUpperCase() || null,
//                 precio_venta: vehiculo.precio,
//                 condicion: vehiculo.condicion,
//                 estado: vehiculo.estado
//             }
//         }
//     );

//     if (!respuesta.ok) {
//         throw new Error(
//             datos.detail || "No fue posible actualizar el vehículo."
//         );
//     }

//     return transformarVehiculo(datos);
// }

// /**
//  * Elimina un vehículo.
//  */
// export async function eliminarVehiculoAPI(id) {
//     const { respuesta, datos } = await solicitarAPI(
//         `${RUTA}${id}`,
//         { method: "DELETE" }
//     );

//     if (!respuesta.ok) {
//         throw new Error(
//             datos.detail || "No fue posible eliminar el vehículo."
//         );
//     }

//     return datos;
// }


import { solicitarAPI } from "../shared/api.js";

const RUTA = "/vehiculos/";

/**
 * Convierte la respuesta del backend al formato
 * que utilizan los módulos del frontend.
 */
function transformarVehiculo(vehiculo) {
    return {
        id: vehiculo.id_vehiculo,
        nombre: `${vehiculo.marca} ${vehiculo.modelo}`,
        marca: vehiculo.marca,
        modelo: vehiculo.modelo,
        version: vehiculo.version ?? "",
        tipo: vehiculo.tipo ?? "",
        anio: vehiculo.anio,
        color: vehiculo.color,
        placas: vehiculo.placas ?? "",
        vin: vehiculo.vin,
        kilometraje: vehiculo.kilometraje,
        precio: vehiculo.precio_venta,
        condicion: vehiculo.condicion,
        estado: vehiculo.estado_inventario === "Fuera de servicio"
            ? "Mantenimiento"
            : vehiculo.estado_inventario,
        habilitadoVenta: vehiculo.precio_venta !== null,
        habilitadoRenta: vehiculo.habilitado_renta,
        tarifaDiaria: vehiculo.tarifa_diaria,
        categoriaRenta: vehiculo.categoria_renta
    };
}

/**
 * Consulta todos los vehículos.
 */
export async function obtenerVehiculosAPI() {
    const { respuesta, datos } = await solicitarAPI(RUTA);

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible consultar los vehículos."
        );
    }

    return datos.map(transformarVehiculo);
}

/**
 * Habilita un vehículo para renta.
 */
export async function habilitarVehiculoRentaAPI(id, datos) {
    const { respuesta, datos: resultado } = await solicitarAPI(
        `${RUTA}${id}/habilitar-renta`,
        {
            method: "POST",
            datos: {
                tarifa_diaria: Number(datos.tarifaDiaria),
                categoria: datos.categoria
            }
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            resultado.detail || "No fue posible habilitar el vehículo para renta."
        );
    }

    return resultado;
}

/**
 * Retira la modalidad de renta de un vehículo.
 */
export async function deshabilitarVehiculoRentaAPI(id) {
    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${id}/habilitar-renta`,
        { method: "DELETE" }
    );

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible retirar la habilitación de renta."
        );
    }

    return datos;
}

/**
 * Registra un vehículo.
 */
export async function registrarVehiculoAPI(vehiculo) {
    const { respuesta, datos } = await solicitarAPI(RUTA, {
        method: "POST",
        datos: {
            vin: vehiculo.vin,
            marca: vehiculo.marca,
            modelo: vehiculo.modelo,
            anio: vehiculo.anio,
            color: vehiculo.color,
            kilometraje: 0,
            tipo: vehiculo.tipo || null,
            version: vehiculo.version.trim() || null,
            placas: vehiculo.placas.trim().toUpperCase() || null,
            precio_venta: vehiculo.precio,
            condicion: vehiculo.condicion,
            estado: vehiculo.estado
        }
    });

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible registrar el vehículo."
        );
    }

    return transformarVehiculo(datos);
}

/**
 * Actualiza un vehículo.
 */
export async function actualizarVehiculoAPI(id, vehiculo) {
    const estadosEditables = ["Disponible", "Mantenimiento"];

    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${id}`,
        {
            method: "PUT",
            datos: {
                vin: vehiculo.vin,
                marca: vehiculo.marca,
                modelo: vehiculo.modelo,
                anio: vehiculo.anio,
                color: vehiculo.color,
                tipo: vehiculo.tipo || null,
                version: vehiculo.version.trim() || null,
                placas: vehiculo.placas.trim().toUpperCase() || null,
                precio_venta: vehiculo.precio,
                condicion: vehiculo.condicion,
                ...(estadosEditables.includes(vehiculo.estado)
                    ? { estado: vehiculo.estado }
                    : {})
            }
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible actualizar el vehículo."
        );
    }

    return transformarVehiculo(datos);
}

/**
 * Elimina un vehículo.
 */
export async function eliminarVehiculoAPI(id) {
    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${id}`,
        { method: "DELETE" }
    );

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible eliminar el vehículo."
        );
    }

    return datos;
}