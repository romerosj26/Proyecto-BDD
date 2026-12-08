import { limitarTablas } from "../shared/limite-tablas.js";
import { activarSelectoresBuscables } from "../shared/selector-buscable.js";

const contenedorModulo = document.getElementById("contenedor-modulo");

/**
 * Ejecuta una función publicada en el objeto global window.
 *
 * @param {string} nombreFuncion - Nombre de la función que se ejecutará.
 */
function ejecutarFuncionGlobal(nombreFuncion) {
    const funcion = window[nombreFuncion];

    if (typeof funcion !== "function") {
        throw new Error(
            `La función "${nombreFuncion}" no está disponible en window.`
        );
    }
    return funcion();
}

const modulos = [                                                               // Registro de módulos disponibles.
    {
        nombre: "dashboard",
        archivo: "index",
        iniciar: () =>
            ejecutarFuncionGlobal("inicializarModuloDashboard")
    },
    {
        nombre: "vehiculos",
        archivo: "vehiculos",
        iniciar: async () => {
            await ejecutarFuncionGlobal("inicializarModuloVehiculos");
            await ejecutarFuncionGlobal("inicializarConsultaVehiculo");
        }
    },
    {
        nombre: "clientes",
        archivo: "clientes",
        iniciar: () =>
            ejecutarFuncionGlobal("inicializarModuloClientes")
    },
    {
        nombre: "empleados",
        archivo: "empleados",
        iniciar: () =>
            ejecutarFuncionGlobal("inicializarModuloEmpleados")
    },
    {
        nombre: "rentas",
        archivo: "rentas",
        iniciar: () =>
            ejecutarFuncionGlobal("inicializarModuloRentas")
    },
    {
        nombre: "ventas",
        archivo: "ventas",
        iniciar: () =>
            ejecutarFuncionGlobal("inicializarModuloVentas")
    },
    {
        nombre: "inspecciones",
        archivo: "inspecciones",
        iniciar: () =>
            ejecutarFuncionGlobal("inicializarModuloInspecciones")
    },
    {
        nombre: "configuracion",
        archivo: "configuracion",
        iniciar: () =>
            ejecutarFuncionGlobal("inicializarModuloConfiguracion")
    }
];

async function cargarHtmlModulo(modulo) {                                       // Descarga e inserta el HTML de un módulo.
    const respuesta = await fetch(
        `./modulos/${modulo.archivo}.html`
    );

    if (!respuesta.ok) {
        throw new Error(
            `No se pudo cargar ${modulo.archivo}.html (${respuesta.status})`
        );
    }

    const documento = new DOMParser().parseFromString(
        await respuesta.text(),
        "text/html"
    );

    const seccion = document.createElement("div");

    seccion.className = "vista-modulo";
    seccion.dataset.vista = modulo.nombre;
    seccion.hidden = true;

    seccion.append(...documento.body.childNodes);

    seccion.querySelector(":scope > .contenido-modulo") ?.removeAttribute("hidden");

    contenedorModulo.appendChild(seccion);

    // Máximo 8 filas por página en las tablas del módulo.
    limitarTablas(seccion);
    activarSelectoresBuscables(seccion);
    return seccion;
}

export async function cargarModulos(esAdministrador = false) {

    if (!contenedorModulo) {
        throw new Error(
            "No se encontró el contenedor #contenedor-modulo."
        );
    }

    for (const modulo of modulos) {

        // Los empleados no tienen acceso al módulo de empleados.
        if (
            modulo.nombre === "empleados" &&
            !esAdministrador
        ) {
            continue;
        }

        try {

            await cargarHtmlModulo(modulo);

            await modulo.iniciar();

        } catch (error) {

            console.error(
                `Error al cargar el módulo "${modulo.nombre}":`,
                error
            );

            let vista = document.querySelector(
                `.vista-modulo[data-vista="${modulo.nombre}"]`
            );

            if (!vista) {

                vista = document.createElement("div");

                vista.className = "vista-modulo";
                vista.dataset.vista = modulo.nombre;
                vista.hidden = true;

                contenedorModulo.appendChild(vista);
            }

            vista.insertAdjacentHTML(
                "afterbegin",
                `<p class="error-modulo">
                    No se pudo iniciar el módulo ${modulo.nombre}.
                    Revisa la consola del navegador.
                </p>`
            );
        }
    }
}