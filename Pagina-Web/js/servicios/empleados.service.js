
import { solicitarAPI } from "../shared/api.js";

const RUTA = "/empleados/";

/**
 * Convierte la respuesta del backend al formato
 * que utilizará el frontend.
 */
function transformarEmpleado(empleado) {
    return {
        id: empleado.id_empleado,
        numeroEmpleado: empleado.numero_empleado,
        nombre: empleado.nombre,
        apellidoPaterno: empleado.apellido_paterno,
        apellidoMaterno: empleado.apellido_materno || "",
        telefono: empleado.telefono,
        correo: empleado.correo,
        nombreUsuario: empleado.nombre_usuario || "",
        rol: empleado.rol || "Empleado",
        activo: empleado.activo ?? null
    };
}

/**
 * Convierte los datos del formulario al formato
 * que espera el backend al registrar un empleado.
 */
function prepararDatosRegistro(empleado) {
    return {
        nombre: empleado.nombre.trim(),
        apellido_paterno: empleado.apellidoPaterno.trim(),
        apellido_materno: empleado.apellidoMaterno?.trim() || null,
        telefono: empleado.telefono.trim(),
        correo: empleado.correo.trim().toLowerCase(),
        nombre_usuario: empleado.nombreUsuario.trim(),
        contrasena: empleado.contrasena
    };
}

/**
 * Convierte los datos del formulario al formato
 * que espera el backend al actualizar un empleado.
 */
function prepararDatosActualizacion(empleado) {
    return {
        nombre: empleado.nombre.trim(),
        apellido_paterno: empleado.apellidoPaterno.trim(),
        apellido_materno: empleado.apellidoMaterno?.trim() || null,
        telefono: empleado.telefono.trim(),
        correo: empleado.correo.trim().toLowerCase()
    };
}

function manejarError(datos, mensajePredeterminado) {
    throw new Error(
        datos?.detail || mensajePredeterminado
    );
}

/* GET */
export async function obtenerEmpleadosAPI() {
    const { respuesta, datos } = await solicitarAPI(RUTA);

    if (!respuesta.ok) {
        manejarError(datos, "No fue posible obtener los empleados.");
    }

    return datos.map(transformarEmpleado);
}

export async function obtenerEmpleadoAPI(id) {
    const { respuesta, datos } = await solicitarAPI(`${RUTA}${id}`);

    if (!respuesta.ok) {
        manejarError(datos, "No fue posible obtener el empleado.");
    }

    return transformarEmpleado(datos);
}

/* POST */
export async function registrarEmpleadoAPI(empleado) {
    const { respuesta, datos } = await solicitarAPI(RUTA, {
        method: "POST",
        datos: prepararDatosRegistro(empleado)
    });

    if (!respuesta.ok) {
        manejarError(datos, "No fue posible registrar el empleado.");
    }

    return transformarEmpleado(datos);
}

/**
 * PUT /empleados/{id}
 * Actualiza los datos personales del empleado.
 */
export async function actualizarEmpleadoAPI(id, empleado) {
    const { respuesta, datos } = await solicitarAPI(`${RUTA}${id}`, {
        method: "PUT",
        datos: prepararDatosActualizacion(empleado)
    });

    if (!respuesta.ok) {
        manejarError(datos, "No fue posible actualizar el empleado.");
    }

    return transformarEmpleado(datos);
}

/**
 * PATCH /empleados/{id}/usuario
 * Activa o desactiva la cuenta del empleado.
 */
export async function cambiarEstadoEmpleadoAPI(id, activo) {
    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${id}/usuario`,
        {
            method: "PATCH",
            datos: { activo }
        }
    );

    if (!respuesta.ok) {
        manejarError(datos, "No fue posible cambiar el estado de la cuenta.");
    }

    return datos;
}

/**
 * PATCH /empleados/{id}/rol
 * Cambia el rol de la cuenta.
 */
export async function cambiarRolEmpleadoAPI(id, rol) {
    const { respuesta, datos } = await solicitarAPI(
        `${RUTA}${id}/rol`,
        {
            method: "PATCH",
            datos: { rol }
        }
    );

    if (!respuesta.ok) {
        manejarError(datos, "No fue posible cambiar el rol del empleado.");
    }

    return datos;
}

/* DELETE */
export async function eliminarEmpleadoAPI(id) {
    const { respuesta, datos } = await solicitarAPI(`${RUTA}${id}`, {
        method: "DELETE"
    });

    if (!respuesta.ok) {
        manejarError(datos, "No fue posible eliminar el empleado.");
    }
    return true;
}
