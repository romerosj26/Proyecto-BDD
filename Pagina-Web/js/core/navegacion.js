
// /**
//  * Muestra el módulo solicitado y oculta los demás.
//  * 
//  * @param {string} nombreModulo - Nombre del módulo que se desea mostrar.
//  */
// const CLAVE_MODULO_ACTUAL = "modulo_actual";

// function guardarModuloActual(nombreModulo) {
//     try {
//         sessionStorage.setItem(CLAVE_MODULO_ACTUAL, nombreModulo);
//     } catch {
//         // Sin almacenamiento disponible: solo se usa el hash de la URL.
//     }

//     // replaceState evita llenar el historial con cada cambio de módulo.
//     history.replaceState(null, "", `#${nombreModulo}`);
// }

// /**
//  * Devuelve el módulo que debe mostrarse al cargar la página: el de la URL
//  * (#ventas), el último visitado en esta sesión o, si no existe, el dashboard.
//  * Un módulo que no se cargó (por ejemplo Empleados para un empleado) se ignora.
//  */
// export function obtenerModuloInicial() {
//     let guardado = null;

//     try {
//         guardado = sessionStorage.getItem(CLAVE_MODULO_ACTUAL);
//     } catch {
//         guardado = null;
//     }

//     const candidatos = [location.hash.replace("#", ""), guardado];

//     for (const candidato of candidatos) {
//         if (
//             candidato &&
//             document.querySelector(`.vista-modulo[data-vista="${candidato}"]`)
//         ) {
//             return candidato;
//         }
//     }

//     return "dashboard";
// }

// export function mostrarModulo(nombreModulo) {
//     document.querySelectorAll(".vista-modulo").forEach(vista => {                                   // Mostrar únicamente la vista correspondiente.
//         vista.hidden = vista.dataset.vista !== nombreModulo;
//     });

//     document.querySelectorAll(".elemento-navegacion[data-modulo]").forEach(boton => {               // Actualizar el elemento activo del menú lateral.
//         boton.classList.toggle(
//             "activo",
//             boton.dataset.modulo === nombreModulo
//         );
//     });
// }

// export function inicializarNavegacionModulos() {                                                    // Registra los eventos de navegación del menú lateral.
//     document.querySelectorAll(".elemento-navegacion[data-modulo]").forEach(boton => {
//         boton.addEventListener("click", () => {
//             mostrarModulo(boton.dataset.modulo);
//         });
//     });
// }


/**
 * Muestra el módulo solicitado y oculta los demás.
 * 
 * @param {string} nombreModulo - Nombre del módulo que se desea mostrar.
 */
const CLAVE_MODULO_ACTUAL = "modulo_actual";

function guardarModuloActual(nombreModulo) {
    try {
        sessionStorage.setItem(CLAVE_MODULO_ACTUAL, nombreModulo);
    } catch {
        // Sin almacenamiento disponible: solo se usa el hash de la URL.
    }

    // replaceState evita llenar el historial con cada cambio de módulo.
    history.replaceState(null, "", `#${nombreModulo}`);
}

/**
 * Devuelve el módulo que debe mostrarse al cargar la página: el de la URL
 * (#ventas), el último visitado en esta sesión o, si no existe, el dashboard.
 * Un módulo que no se cargó (por ejemplo Empleados para un empleado) se ignora.
 */
export function obtenerModuloInicial() {
    let guardado = null;

    try {
        guardado = sessionStorage.getItem(CLAVE_MODULO_ACTUAL);
    } catch {
        guardado = null;
    }

    const candidatos = [location.hash.replace("#", ""), guardado];

    for (const candidato of candidatos) {
        if (
            candidato &&
            document.querySelector(`.vista-modulo[data-vista="${candidato}"]`)
        ) {
            return candidato;
        }
    }

    return "dashboard";
}

export function mostrarModulo(nombreModulo) {
    document.querySelectorAll(".vista-modulo").forEach(vista => {                                   // Mostrar únicamente la vista correspondiente.
        vista.hidden = vista.dataset.vista !== nombreModulo;
    });

    document.querySelectorAll(".elemento-navegacion[data-modulo]").forEach(boton => {               // Actualizar el elemento activo del menú lateral.
        boton.classList.toggle(
            "activo",
            boton.dataset.modulo === nombreModulo
        );
    });

    guardarModuloActual(nombreModulo);
}

export function inicializarNavegacionModulos() {                                                    // Registra los eventos de navegación del menú lateral.
    document.querySelectorAll(".elemento-navegacion[data-modulo]").forEach(boton => {
        boton.addEventListener("click", () => {
            mostrarModulo(boton.dataset.modulo);
        });
    });
}