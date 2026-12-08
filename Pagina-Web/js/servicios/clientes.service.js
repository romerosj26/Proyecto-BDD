
import { solicitarAPI } from "../shared/api.js";

const RUTA = "/clientes/";

function transformarCliente(cliente) {
    const telefonos = Array.isArray(cliente.telefonos)
        ? [...cliente.telefonos]
        : [];

    return {
        id: cliente.id_cliente,
        nombre: cliente.nombre,
        apellido_paterno: cliente.apellido_paterno,
        apellido_materno: cliente.apellido_materno,
        correo: cliente.correo,
        calle: cliente.calle,
        numero: cliente.numero,
        colonia: cliente.colonia,
        codigoPostal: cliente.codigo_postal,
        alcaldiaMunicipio: cliente.alcaldia_municipio,
        estadoCliente: cliente.estado_cliente,
        telefonos
    };
}

function prepararDatosCliente(cliente) {
    const equivalencias = {
        nombre: "nombre",
        apellido_paterno: "apellido_paterno",
        apellido_materno: "apellido_materno",
        correo: "correo",
        calle: "calle",
        numero: "numero",
        colonia: "colonia",
        codigoPostal: "codigo_postal",
        alcaldiaMunicipio: "alcaldia_municipio",
        estadoCliente: "estado_cliente"
    };

    const datos = {};

    for (const [origen, destino] of Object.entries(equivalencias)) {
        if (cliente[origen] !== undefined) {
            datos[destino] = cliente[origen] || null;
        }
    }

    if (Array.isArray(cliente.telefonos)) {
        datos.telefonos = cliente.telefonos
            .map(telefono => String(telefono).trim())
            .filter(Boolean);
    }

    return datos;
}

export async function obtenerClientesAPI() {
    const { respuesta, datos } = await solicitarAPI(RUTA);

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible obtener los clientes."
        );
    }

    return datos.map(transformarCliente);
}

export async function obtenerClienteAPI(id) {
    const { respuesta, datos } = await solicitarAPI(`${RUTA}${id}`);

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible obtener el cliente."
        );
    }

    return transformarCliente(datos);
}

export async function registrarClienteAPI(cliente) {
    const { respuesta, datos } = await solicitarAPI(RUTA, {
        method: "POST",
        datos: prepararDatosCliente(cliente)
    });

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible registrar el cliente."
        );
    }

    return transformarCliente(datos);
}

export async function actualizarClienteAPI(id, cliente) {
    const { respuesta, datos } = await solicitarAPI(`${RUTA}${id}`, {
        method: "PUT",
        datos: prepararDatosCliente(cliente)
    });

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible actualizar el cliente."
        );
    }

    return transformarCliente(datos);
}

export async function eliminarClienteAPI(id) {
    const { respuesta, datos } = await solicitarAPI(`${RUTA}${id}`, {
        method: "DELETE"
    });

    if (!respuesta.ok) {
        throw new Error(
            datos.detail || "No fue posible eliminar el cliente."
        );
    }

    return true;
}
