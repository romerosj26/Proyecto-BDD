
import {
    obtenerEmpleadosAPI,
    obtenerEmpleadoAPI,
    registrarEmpleadoAPI,
    actualizarEmpleadoAPI,
    cambiarEstadoEmpleadoAPI,
    cambiarRolEmpleadoAPI,
    eliminarEmpleadoAPI
} from "../servicios/empleados.service.js";

async function inicializarModuloEmpleados() {
    const cuerpoTabla = document.getElementById("cuerpo-tabla-empleados");
    const formulario = document.getElementById("formulario-empleado");
    const modal = document.getElementById("modal-empleado");

    if (!cuerpoTabla || !formulario || !modal) return;

    // Evitar registrar los eventos más de una vez.
    if (modal.dataset.inicializado === "true") return;
    modal.dataset.inicializado = "true";

    const campos = {
        numero: document.getElementById("empleado-numero"),
        nombre: document.getElementById("empleado-nombre"),
        apellidoPaterno: document.getElementById("empleado-apellido-paterno"),
        apellidoMaterno: document.getElementById("empleado-apellido-materno"),
        telefono: document.getElementById("empleado-telefono"),
        correo: document.getElementById("empleado-correo"),
        usuario: document.getElementById("empleado-usuario"),
        contrasena: document.getElementById("empleado-contrasena"),
        rol: document.getElementById("empleado-rol"),
        activo: document.getElementById("empleado-activo")
    };

    const buscar = document.getElementById("buscar-empleado");

    const totalEmpleados = document.getElementById("total-empleados");
    const ultimoNumero = document.getElementById("ultimo-numero-empleado");
    const contador = document.getElementById("contador-empleados");
    const sinResultados = document.getElementById("sin-resultados-empleados");

    const btnNuevo = document.getElementById("btn-nuevo-empleado");
    const btnCerrar = document.getElementById("cerrar-modal-empleado");
    const btnCerrarSecundario = document.getElementById("cerrar-modal-empleado-secundario");
    const btnCancelar = document.getElementById("cancelar-empleado");
    const btnGuardar = document.getElementById("guardar-empleado");

    const titulo = document.getElementById("modal-empleado-titulo");
    const subtitulo = document.getElementById("modal-empleado-subtitulo");
    const descripcion = document.getElementById("modal-empleado-descripcion");

    let empleados = [];
    let empleadoSeleccionadoId = null;
    let modo = "consulta";

    // ---------------------------------------------------------
    // Utilidades
    // ---------------------------------------------------------

    function obtenerNombreCompleto(empleado) {
        return [
            empleado.nombre,
            empleado.apellidoPaterno,
            empleado.apellidoMaterno
        ].filter(Boolean).join(" ");
    }

    function obtenerNumeroEmpleado(empleado) {
        const coincidencia = empleado.numeroEmpleado?.match(/\d+$/);
        return coincidencia ? Number(coincidencia[0]) : 0;
    }

    function mostrarError(error, mensaje = "Ocurrió un error.") {
        console.error(mensaje, error);
        alert(error.message || mensaje);
    }

    function notificarActualizacion() {
        document.dispatchEvent(
            new CustomEvent("empleados:actualizados")
        );
    }

    function establecerVisibilidad(elemento, visible, idContenedor) {
        if (!elemento) return;

        const contenedor = idContenedor
            ? document.getElementById(idContenedor)
            : elemento.parentElement;

        if (contenedor) {
            contenedor.hidden = !visible;
        }
    }

    // ---------------------------------------------------------
    // Comunicación con el backend
    // ---------------------------------------------------------

    async function cargarEmpleados() {
        cuerpoTabla.innerHTML = `
            <tr>
                <td colspan="5">Cargando empleados...</td>
            </tr>
        `;

        try {
            empleados = await obtenerEmpleadosAPI();
            renderizarEmpleados();
        } catch (error) {
            empleados = [];
            actualizarIndicadores();

            cuerpoTabla.innerHTML = "";

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 5;
            celda.textContent =
                error.message || "No fue posible cargar los empleados.";

            fila.appendChild(celda);
            cuerpoTabla.appendChild(fila);

            if (sinResultados) {
                sinResultados.hidden = true;
            }

            mostrarError(error, "Error al cargar los empleados.");
        }
    }

    // ---------------------------------------------------------
    // Tabla
    // ---------------------------------------------------------

    function crearBotonAccion(accion, tituloBoton, icono) {
        const boton = document.createElement("button");

        boton.type = "button";
        boton.dataset.accion = accion;
        boton.title = tituloBoton;
        boton.setAttribute("aria-label", tituloBoton);

        const elementoIcono = document.createElement("i");
        elementoIcono.className = icono;

        boton.appendChild(elementoIcono);

        return boton;
    }

    function crearFila(empleado) {
        const fila = document.createElement("tr");
        fila.dataset.id = empleado.id;

        const nombreCompleto = obtenerNombreCompleto(empleado);

        const celdaNumero = document.createElement("td");
        const numero = document.createElement("span");

        numero.className = "numero-empleado";
        numero.textContent = empleado.numeroEmpleado;

        celdaNumero.appendChild(numero);

        const celdaNombre = document.createElement("td");
        const informacion = document.createElement("div");
        const nombre = document.createElement("strong");

        informacion.className = "informacion-empleado";
        nombre.textContent = nombreCompleto;

        informacion.appendChild(nombre);

        const cuenta = document.createElement("small");

        const estadoCuenta = empleado.activo
            ? "Activa"
            : "Inactiva";

        cuenta.textContent =
            `${empleado.nombreUsuario || "Sin usuario"} · ` +
            `${empleado.rol || "Empleado"} · ${estadoCuenta}`;

        informacion.appendChild(cuenta);
        celdaNombre.appendChild(informacion);

        const celdaTelefono = document.createElement("td");
        celdaTelefono.textContent = empleado.telefono;

        const celdaCorreo = document.createElement("td");
        celdaCorreo.textContent = empleado.correo;

        const celdaAcciones = document.createElement("td");
        const acciones = document.createElement("div");

        acciones.className = "acciones-empleado";

        acciones.appendChild(
            crearBotonAccion(
                "consultar",
                "Consultar",
                "bi bi-eye"
            )
        );

        acciones.appendChild(
            crearBotonAccion(
                "editar",
                "Editar",
                "bi bi-pencil"
            )
        );

        acciones.appendChild(
            crearBotonAccion(
                "eliminar",
                "Eliminar",
                "bi bi-trash"
            )
        );

        celdaAcciones.appendChild(acciones);

        fila.append(
            celdaNumero,
            celdaNombre,
            celdaTelefono,
            celdaCorreo,
            celdaAcciones
        );

        return fila;
    }

    function actualizarIndicadores() {
        if (totalEmpleados) {
            totalEmpleados.textContent = empleados.length;
        }

        const ultimo = empleados.reduce(
            (mayor, empleado) =>
                Math.max(mayor, obtenerNumeroEmpleado(empleado)),
            0
        );

        if (ultimoNumero) {
            ultimoNumero.textContent = ultimo > 0
                ? `EMP-${String(ultimo).padStart(5, "0")}`
                : "—";
        }

        if (contador) {
            contador.textContent =
                `${empleados.length} ` +
                `${empleados.length === 1 ? "empleado" : "empleados"}`;
        }
    }

    function renderizarEmpleados() {
        const termino = buscar?.value.trim().toLowerCase() || "";

        const filtrados = empleados.filter(empleado => {
            const nombreCompleto = obtenerNombreCompleto(empleado).toLowerCase();

            return (
                empleado.numeroEmpleado.toLowerCase().includes(termino) ||
                nombreCompleto.includes(termino) ||
                empleado.telefono.toLowerCase().includes(termino) ||
                empleado.correo.toLowerCase().includes(termino) ||
                empleado.nombreUsuario.toLowerCase().includes(termino) ||
                empleado.rol.toLowerCase().includes(termino)
            );
        });

        cuerpoTabla.innerHTML = "";

        filtrados.forEach(empleado => {
            cuerpoTabla.appendChild(crearFila(empleado));
        });

        if (sinResultados) {
            sinResultados.hidden = filtrados.length !== 0;
        }

        actualizarIndicadores();
    }

    // ---------------------------------------------------------
    // Formulario y modal
    // ---------------------------------------------------------

    function cargarDatos(empleado) {
        campos.numero.value = empleado.numeroEmpleado;
        campos.nombre.value = empleado.nombre;
        campos.apellidoPaterno.value = empleado.apellidoPaterno;
        campos.apellidoMaterno.value = empleado.apellidoMaterno || "";
        campos.telefono.value = empleado.telefono;
        campos.correo.value = empleado.correo;

        if (campos.usuario) {
            campos.usuario.value = empleado.nombreUsuario || "";
        }

        if (campos.rol) {
            campos.rol.value = empleado.rol || "Empleado";
        }

        if (campos.activo) {
            campos.activo.checked = Boolean(empleado.activo);
        }
    }

    function actualizarEstadoCampoActivo() {
        if (!campos.activo) return;

        const rolSeleccionado = campos.rol?.value || "Empleado";

        campos.activo.disabled =
            modo === "consulta" || rolSeleccionado === "Administrador";
    }

    function cambiarModo(nuevoModo) {
        modo = nuevoModo;

        const soloConsulta = modo === "consulta";
        const esRegistro = modo === "registro";

        Object.entries(campos).forEach(([clave, campo]) => {
            if (!campo) return;

            if (clave === "numero") {
                campo.disabled = true;
                campo.readOnly = true;
                return;
            }

            if (clave === "usuario") {
                campo.disabled = !esRegistro;
                campo.required = esRegistro;
                return;
            }

            if (clave === "contrasena") {
                campo.disabled = !esRegistro;
                campo.required = esRegistro;
                return;
            }

            if (clave === "rol" || clave === "activo") {
                campo.disabled = soloConsulta;
                return;
            }

            campo.disabled = soloConsulta;
        });

        establecerVisibilidad(
            campos.usuario,
            true,
            "grupo-empleado-usuario"
        );

        establecerVisibilidad(
            campos.contrasena,
            esRegistro,
            "grupo-empleado-contrasena"
        );

        establecerVisibilidad(
            campos.rol,
            !esRegistro,
            "grupo-empleado-rol"
        );

        establecerVisibilidad(
            campos.activo,
            !esRegistro,
            "grupo-empleado-activo"
        );

        if (soloConsulta) {
            subtitulo.textContent = "Directorio de personal";
            titulo.textContent = "Consultar empleado";
            descripcion.textContent =
                "Información del empleado registrado.";
        } else if (esRegistro) {
            subtitulo.textContent = "Nuevo registro";
            titulo.textContent = "Registrar empleado";
            descripcion.textContent =
                "Completa la información del empleado y crea su cuenta.";
        } else {
            subtitulo.textContent = "Actualizar información";
            titulo.textContent = "Editar empleado";
            descripcion.textContent =
                "Modifica los datos personales y la configuración de su cuenta.";
        }

        btnGuardar.hidden = soloConsulta;
        btnCancelar.hidden = soloConsulta;
        btnCerrarSecundario.hidden = false;

        actualizarEstadoCampoActivo();
    }

    function abrirModal(nuevoModo, empleado = null) {
        formulario.reset();

        empleadoSeleccionadoId = empleado ? empleado.id : null;

        if (nuevoModo === "registro") {
            campos.numero.value = "Se asignará al guardar";

            if (campos.rol) {
                campos.rol.value = "Empleado";
            }

            if (campos.activo) {
                campos.activo.checked = true;
            }
        } else if (empleado) {
            cargarDatos(empleado);
        }

        cambiarModo(nuevoModo);
        modal.hidden = false;
    }

    function cerrarModal() {
        modal.hidden = true;
        formulario.reset();
        empleadoSeleccionadoId = null;
        btnGuardar.disabled = false;
        cambiarModo("consulta");
    }

    // ---------------------------------------------------------
    // Guardar registro o actualización
    // ---------------------------------------------------------

    async function guardarEmpleado(evento) {
        evento.preventDefault();

        if (!formulario.reportValidity()) return;

        const telefono = campos.telefono.value.trim();

        if (!/^\+?[0-9]{7,14}$/.test(telefono)) {
            alert(
                "El teléfono debe contener entre 7 y 14 dígitos, " +
                "y puede comenzar con el signo +."
            );
            return;
        }

        const datos = {
            nombre: campos.nombre.value.trim(),
            apellidoPaterno: campos.apellidoPaterno.value.trim(),
            apellidoMaterno: campos.apellidoMaterno.value.trim(),
            telefono,
            correo: campos.correo.value.trim().toLowerCase()
        };

        btnGuardar.disabled = true;

        try {
            if (modo === "registro") {
                datos.nombreUsuario = campos.usuario.value.trim();
                datos.contrasena = campos.contrasena.value;

                await registrarEmpleadoAPI(datos);

            } else if (modo === "edicion") {
                const empleadoOriginal = empleados.find(
                    empleado => empleado.id === empleadoSeleccionadoId
                );

                if (!empleadoOriginal) {
                    throw new Error(
                        "No se encontró el empleado que deseas actualizar."
                    );
                }

                // Primero se actualizan los datos personales.
                await actualizarEmpleadoAPI(
                    empleadoSeleccionadoId,
                    datos
                );

                // Después se actualiza el rol, si cambió.
                const nuevoRol = campos.rol?.value;

                if (
                    nuevoRol &&
                    nuevoRol !== empleadoOriginal.rol
                ) {
                    await cambiarRolEmpleadoAPI(
                        empleadoSeleccionadoId,
                        nuevoRol
                    );
                }

                // El backend solo permite cambiar el estado
                // de cuentas cuyo rol sea Empleado.
                const nuevoEstado = Boolean(campos.activo?.checked);

                if (
                    nuevoRol === "Empleado" &&
                    nuevoEstado !== empleadoOriginal.activo
                ) {
                    await cambiarEstadoEmpleadoAPI(
                        empleadoSeleccionadoId,
                        nuevoEstado
                    );
                }
            }

            await cargarEmpleados();

            cerrarModal();
            notificarActualizacion();

        } catch (error) {
            // Recuperar el estado real del backend por si alguna
            // operación anterior sí se completó.
            try {
                empleados = await obtenerEmpleadosAPI();
                renderizarEmpleados();
            } catch (errorCarga) {
                console.error(
                    "No fue posible actualizar la tabla:",
                    errorCarga
                );
            }

            mostrarError(
                error,
                "No fue posible guardar la información del empleado."
            );

        } finally {
            btnGuardar.disabled = false;
        }
    }

    // ---------------------------------------------------------
    // Acciones de la tabla
    // ---------------------------------------------------------

    async function gestionarAccionTabla(evento) {
        const boton = evento.target.closest("button[data-accion]");

        if (!boton) return;

        const fila = boton.closest("tr");

        if (!fila) return;

        const empleado = empleados.find(
            elemento => elemento.id === Number(fila.dataset.id)
        );

        if (!empleado) return;

        const accion = boton.dataset.accion;

        if (accion === "consultar") {
            abrirModal("consulta", empleado);

        } else if (accion === "editar") {
            abrirModal("edicion", empleado);

        } else if (accion === "eliminar") {
            const nombreCompleto = obtenerNombreCompleto(empleado);

            const confirmar = confirm(
                `¿Estás seguro de eliminar a ${nombreCompleto} ` +
                `(${empleado.numeroEmpleado})?`
            );

            if (!confirmar) return;

            try {
                await eliminarEmpleadoAPI(empleado.id);

                await cargarEmpleados();
                notificarActualizacion();

            } catch (error) {
                mostrarError(
                    error,
                    "No fue posible eliminar al empleado."
                );
            }
        }
    }

    // ---------------------------------------------------------
    // Eventos
    // ---------------------------------------------------------

    formulario.addEventListener("submit", guardarEmpleado);

    cuerpoTabla.addEventListener("click", gestionarAccionTabla);

    btnNuevo.addEventListener("click", () => {
        abrirModal("registro");
    });

    buscar?.addEventListener("input", renderizarEmpleados);

    btnCerrar.addEventListener("click", cerrarModal);
    btnCerrarSecundario.addEventListener("click", cerrarModal);
    btnCancelar.addEventListener("click", cerrarModal);

    campos.rol?.addEventListener("change", actualizarEstadoCampoActivo);

    modal.addEventListener("click", evento => {
        if (evento.target === modal) {
            cerrarModal();
        }
    });

    document.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && !modal.hidden) {
            cerrarModal();
        }
    });

    // ---------------------------------------------------------
    // Compatibilidad con otros módulos
    // ---------------------------------------------------------

    if (window.AutomeriDatos) {
        window.AutomeriDatos.registrar(
            "obtenerEmpleados",
            () => empleados.map(empleado => ({ ...empleado }))
        );
    }

    // ---------------------------------------------------------
    // Inicialización
    // ---------------------------------------------------------

    window.inicializarModuloEmpleados = inicializarModuloEmpleados;

    await cargarEmpleados();
}

window.inicializarModuloEmpleados = inicializarModuloEmpleados;
