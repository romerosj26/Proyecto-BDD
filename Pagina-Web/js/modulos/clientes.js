// async function inicializarModuloClientes() {
//     const cuerpoTabla = document.getElementById("cuerpo-tabla-clientes");
//     const formulario = document.getElementById("formulario-cliente");
//     const modal = document.getElementById("modal-cliente");

//     const btnNuevo = document.getElementById("btn-nuevo-cliente");
//     const btnCerrar = document.getElementById("cerrar-modal-cliente");
//     const btnCerrarSecundario = document.getElementById("cerrar-modal-cliente-secundario");
//     const btnCancelar = document.getElementById("cancelar-cliente");
//     const btnSubtitulo = document.getElementById("modal-cliente-subtitulo");
//     const btnGuardar = document.getElementById("guardar-cliente");

//     const contenedorTelefonos = document.getElementById("telefonos-container");
//     const btnAgregarTelefono = document.getElementById("agregar-telefono");

//     const buscar = document.getElementById("buscar-cliente");

//     if (!cuerpoTabla || !formulario || !modal || !contenedorTelefonos || !btnAgregarTelefono
//     ) {
//         console.error("No se encontraron todos los elementos necesarios del módulo Clientes.");
//         return;
//     }

//     let clientes = [];
//     let clienteSeleccionadoId = null;
//     let modo = "consulta";

//     const campos = {
//         nombre: document.getElementById("cliente-nombre"),
//         apellidoPaterno: document.getElementById("cliente-apellido-paterno"),
//         apellidoMaterno: document.getElementById("cliente-apellido-materno"),
//         tipo: document.getElementById("cliente-tipo"),
//         rfc: document.getElementById("cliente-rfc"),
//         correo: document.getElementById("cliente-correo"),
//         calle: document.getElementById("cliente-calle"),
//         numero: document.getElementById("cliente-numero"),
//         colonia: document.getElementById("cliente-colonia"),
//         codigoPostal: document.getElementById("cliente-codigo-postal")
//     };

//     // =====================================
//     // UTILIDADES
//     // =====================================
//     function obtenerNombreCompleto(cliente) {
//         return [
//             cliente.nombre,
//             cliente.apellido_paterno,
//             cliente.apellido_materno
//         ].filter(Boolean).join(" ");
//     }

//     function notificarActualizacion() {
//         document.dispatchEvent(new CustomEvent("clientes:actualizados"));
//     }

//     function mostrarError(error, operacion) {
//         console.error(`Error al ${operacion}:`, error);
//         alert(error.message || `No fue posible ${operacion}.`);
//     }

//     function normalizarTelefono(telefono) {
//         return telefono.replace(/[\s()-]/g, "");
//     }

//     // =====================================
//     // TELÉFONOS DINÁMICOS
//     // =====================================
//     function crearCampoTelefono(valor = "", indice = 0) {
//         const fila = document.createElement("div");
//         fila.className = "fila-telefono";

//         const etiqueta = document.createElement("label");
//         etiqueta.textContent = `Teléfono ${indice + 1}`;

//         const entrada = document.createElement("input");
//         entrada.type = "tel";
//         entrada.name = "telefonos";
//         entrada.className = "campo-telefono";
//         entrada.placeholder = "Ej. 5512345678";
//         entrada.maxLength = 10;
//         entrada.autocomplete = "tel";
//         entrada.value = valor;

//         const botonEliminar = document.createElement("button");
//         botonEliminar.type = "button";
//         botonEliminar.className = "btn-eliminar-telefono";
//         botonEliminar.title = "Eliminar teléfono";
//         botonEliminar.setAttribute("aria-label", `Eliminar teléfono ${indice + 1}`);
//         botonEliminar.innerHTML = '<i class="bi bi-trash3"></i>';
//         botonEliminar.addEventListener("click", () => {
//             fila.remove();
//             actualizarEtiquetasTelefonos();
//         });

//         fila.append(etiqueta, entrada, botonEliminar);
//         return fila;
//     }

//     function actualizarEtiquetasTelefonos() {
//         const filas = contenedorTelefonos.querySelectorAll(".fila-telefono");

//         filas.forEach((fila, indice) => {
//             const etiqueta = fila.querySelector("label");
//             const entrada = fila.querySelector("input");
//             const botonEliminar = fila.querySelector("button");

//             etiqueta.textContent = `Teléfono ${indice + 1}`;
//             etiqueta.htmlFor = `cliente-telefono-${indice + 1}`;
//             entrada.id = `cliente-telefono-${indice + 1}`;

//             botonEliminar.setAttribute("aria-label", `Eliminar teléfono ${indice + 1}`
//             );
//         });
//     }

//     function establecerTelefonos(telefonos = []) {
//         contenedorTelefonos.replaceChildren();

//         const lista = Array.isArray(telefonos) ? telefonos : [];

//         // Siempre mostramos al menos un campo vacío.
//         const valores = lista.length > 0 ? lista : [""];

//         valores.forEach((telefono, indice) => {
//             contenedorTelefonos.appendChild(
//                 crearCampoTelefono(telefono, indice)
//             );
//         });

//         actualizarEtiquetasTelefonos();
//     }

//     function obtenerTelefonosFormulario() {
//         const entradas = contenedorTelefonos.querySelectorAll(".campo-telefono");
//         return [...entradas].map(entrada => normalizarTelefono(entrada.value.trim())).filter(Boolean);
//     }

//     function cambiarEstadoTelefonos(deshabilitados) {
//         const entradas = contenedorTelefonos.querySelectorAll(".campo-telefono");
//         const botonesEliminar = contenedorTelefonos.querySelectorAll(".btn-eliminar-telefono");

//         entradas.forEach(entrada => {
//             entrada.disabled = deshabilitados;
//         });

//         botonesEliminar.forEach(boton => {
//             boton.hidden = deshabilitados;
//         });

//         btnAgregarTelefono.hidden = deshabilitados;
//     }

//     btnAgregarTelefono.addEventListener("click", () => {
//         if (modo === "consulta") return;

//         const cantidad = contenedorTelefonos.querySelectorAll(
//             ".fila-telefono"
//         ).length;

//         contenedorTelefonos.appendChild(
//             crearCampoTelefono("", cantidad)
//         );

//         actualizarEtiquetasTelefonos();
//     });

//     // =====================================
//     // CREAR FILA DE LA TABLA
//     // =====================================
//     function crearFila(cliente) {
//         const fila = document.createElement("tr");

//         const informacion = document.createElement("div");
//         informacion.className = "informacion-cliente";

//         const nombre = document.createElement("strong");
//         nombre.textContent = obtenerNombreCompleto(cliente);

//         const correoResumen = document.createElement("span");
//         correoResumen.textContent = cliente.correo || "";

//         informacion.append(nombre, correoResumen);

//         const celdaNombre = document.createElement("td");
//         celdaNombre.appendChild(informacion);

//         const celdaTipo = document.createElement("td");
//         celdaTipo.textContent = "—";

//         const celdaRfc = document.createElement("td");
//         celdaRfc.textContent = "—";

//         const celdaTelefono = document.createElement("td");
//         celdaTelefono.textContent =
//             cliente.telefonos?.join(", ") || "—";

//         const celdaCorreo = document.createElement("td");
//         celdaCorreo.textContent = cliente.correo || "—";

//         // ACCIONES
//         const celdaAcciones = document.createElement("td");
//         const acciones = document.createElement("div");

//         acciones.className = "acciones-cliente";

//         const botonConsultar = document.createElement("button");
//         botonConsultar.type = "button";
//         botonConsultar.className = "btn-accion";
//         botonConsultar.title = "Consultar";
//         botonConsultar.setAttribute(
//             "aria-label",
//             `Consultar ${obtenerNombreCompleto(cliente)}`
//         );
//         botonConsultar.innerHTML = '<i class="bi bi-eye"></i>';

//         const botonEditar = document.createElement("button");
//         botonEditar.type = "button";
//         botonEditar.className = "btn-accion";
//         botonEditar.title = "Editar";
//         botonEditar.setAttribute("aria-label", `Editar ${obtenerNombreCompleto(cliente)}`
//         );
//         botonEditar.innerHTML = '<i class="bi bi-pencil-square"></i>';

//         const botonEliminar = document.createElement("button");
//         botonEliminar.type = "button";
//         botonEliminar.className = "btn-accion btn-accion-eliminar";
//         botonEliminar.title = "Eliminar";
//         botonEliminar.setAttribute(
//             "aria-label",
//             `Eliminar ${obtenerNombreCompleto(cliente)}`
//         );
//         botonEliminar.innerHTML = '<i class="bi bi-trash3"></i>';

//         acciones.append(
//             botonConsultar,
//             botonEditar,
//             botonEliminar
//         );

//         celdaAcciones.appendChild(acciones);

//         fila.append(
//             celdaNombre,
//             celdaTelefono,
//             celdaCorreo,
//             celdaAcciones
//         );

//         fila.dataset.id = cliente.id;

//         return fila;
//     }

//     // =====================================
//     // INDICADORES
//     // =====================================
//     function actualizarIndicadores() {
//         const total = clientes.length;
//         const indicadorTotal = document.getElementById("total-clientes");
//         const contador = document.getElementById("contador-clientes");

//         if (indicadorTotal) {
//             indicadorTotal.textContent = total;
//         }

//         if (contador) {
//             contador.textContent = `${total} ${total === 1 ? "cliente" : "clientes"}`;
//         }
//     }

//     // =====================================
//     // BUSCAR Y RENDERIZAR
//     // =====================================
//     function renderizarClientes() {
//         const termino = buscar
//             ? buscar.value.trim().toLowerCase()
//             : "";

//         const filtrados = clientes.filter(cliente => {
//             const valores = [
//                 obtenerNombreCompleto(cliente),
//                 cliente.correo || "",
//                 ...(cliente.telefonos || [])
//             ];

//             return valores.some(valor =>
//                 String(valor).toLowerCase().includes(termino)
//             );
//         });

//         cuerpoTabla.replaceChildren();

//         filtrados.forEach(cliente => {
//             cuerpoTabla.appendChild(crearFila(cliente));
//         });

//         const sinResultados = document.getElementById(
//             "sin-resultados-clientes"
//         );

//         if (sinResultados) {
//             sinResultados.hidden = filtrados.length !== 0;
//         }

//         actualizarIndicadores();
//     }

//     if (buscar) {
//         buscar.addEventListener("input", renderizarClientes);
//     }

//     // =====================================
//     // CARGAR DATOS EN EL FORMULARIO
//     // =====================================
//     function cargarDatos(cliente) {
//         campos.nombre.value = cliente.nombre || "";
//         campos.apellidoPaterno.value =
//             cliente.apellido_paterno || "";

//         campos.apellidoMaterno.value =
//             cliente.apellido_materno || "";

//         campos.correo.value = cliente.correo || "";
//         campos.calle.value = cliente.calle || "";
//         campos.numero.value = cliente.numero || "";
//         campos.colonia.value = cliente.colonia || "";
//         campos.codigoPostal.value = cliente.codigoPostal || "";

//         establecerTelefonos(cliente.telefonos || []);
//     }

//     // =====================================
//     // CAMBIAR MODO
//     // =====================================
//     function cambiarModo(nuevoModo) {
//         modo = nuevoModo;

//         const esConsulta = modo === "consulta";
//         const esRegistro = modo === "registro";
//         const esEdicion = modo === "edicion";

//         const clienteActual = clientes.find(
//             cliente => cliente.id === clienteSeleccionadoId
//         );

//         Object.values(campos).forEach(campo => {
//             campo.disabled = esConsulta;
//         });

//         cambiarEstadoTelefonos(esConsulta);

//         document.getElementById("modal-cliente-titulo").textContent =
//             esRegistro
//                 ? "Registrar cliente"
//                 : esEdicion
//                     ? "Editar cliente"
//                     : obtenerNombreCompleto(clienteActual || {});

//         btnSubtitulo.textContent =
//             esRegistro
//                 ? "REGISTRAR NUEVO CLIENTE"
//                 : esEdicion
//                     ? "MODIFICAR INFORMACIÓN DEL CLIENTE"
//                     : "INFORMACIÓN DEL CLIENTE";

//         document.getElementById("modal-cliente-descripcion").textContent =
//             esRegistro
//                 ? "Ingresa los datos del nuevo cliente."
//                 : "Información general y datos de contacto.";

//         btnCerrarSecundario.hidden = !esConsulta;
//         btnCancelar.hidden = esConsulta;
//         btnGuardar.hidden = esConsulta;

//         btnGuardar.innerHTML =
//             esRegistro
//                 ? '<i class="bi bi-check-lg"></i> Registrar cliente'
//                 : '<i class="bi bi-check-lg"></i> Guardar cambios';
//     }

//     // =====================================
//     // ABRIR MODAL
//     // =====================================
//     function abrirModal(nuevoModo, cliente = null) {
//         formulario.reset();

//         clienteSeleccionadoId = cliente ? cliente.id : null;

//         if (cliente) {
//             cargarDatos(cliente);
//         } else {
//             establecerTelefonos([]);
//         }

//         cambiarModo(nuevoModo);
//         modal.hidden = false;
//     }

//     // =====================================
//     // CERRAR MODAL
//     // =====================================
//     function cerrarModal() {
//         modal.hidden = true;
//         formulario.reset();

//         establecerTelefonos([]);

//         clienteSeleccionadoId = null;
//         modo = "consulta";
//     }

//     // =====================================
//     // REGISTRAR NUEVO CLIENTE
//     // =====================================
//     btnNuevo.addEventListener("click", () => {
//         abrirModal("registro");
//     });

//     // =====================================
//     // CONSULTAR, EDITAR Y ELIMINAR
//     // =====================================
//     cuerpoTabla.addEventListener("click", async evento => {
//         const boton = evento.target.closest(".btn-accion");

//         if (!boton) return;

//         const fila = boton.closest("tr");

//         if (!fila) return;

//         const id = Number(fila.dataset.id);

//         const cliente = clientes.find(
//             elemento => elemento.id === id
//         );

//         if (!cliente) return;

//         if (boton.title === "Consultar") {
//             abrirModal("consulta", cliente);
//             return;
//         }

//         if (boton.title === "Editar") {
//             abrirModal("edicion", cliente);
//             return;
//         }

//         if (boton.title === "Eliminar") {
//             const confirmar = window.confirm(
//                 `¿Deseas eliminar este cliente?\n\n` +
//                 `${obtenerNombreCompleto(cliente)}\n` +
//                 `${cliente.correo}\n\n` +
//                 "Esta acción no se puede deshacer."
//             );

//             if (!confirmar) return;

//             boton.disabled = true;

//             try {
//                 await eliminarClienteAPI(id);

//                 clientes = clientes.filter(
//                     elemento => elemento.id !== id
//                 );

//                 renderizarClientes();
//                 notificarActualizacion();

//                 alert("El cliente se eliminó correctamente.");

//             } catch (error) {
//                 mostrarError(error, "eliminar el cliente");

//             } finally {
//                 boton.disabled = false;
//             }
//         }
//     });

//     // =====================================
//     // VALIDAR Y GUARDAR
//     // =====================================
//     formulario.addEventListener("submit", async evento => {
//         evento.preventDefault();

//         if (modo === "consulta") return;

//         if (!formulario.reportValidity()) return;

//         const telefonos = obtenerTelefonosFormulario();
//         const codigoPostal = campos.codigoPostal.value.trim();

//         // Validar cada teléfono.
//         for (const telefono of telefonos) {
//             if (!/^\+?\d{7,15}$/.test(telefono)) {
//                 alert(
//                     `El teléfono "${telefono}" no es válido. ` +
//                     "Debe contener entre 7 y 15 dígitos y puede comenzar con +."
//                 );

//                 const entradaInvalida = [
//                     ...contenedorTelefonos.querySelectorAll(".campo-telefono")
//                 ].find(entrada =>
//                     normalizarTelefono(entrada.value.trim()) === telefono
//                 );

//                 entradaInvalida?.focus();
//                 return;
//             }
//         }

//         // Evitar teléfonos duplicados.
//         const telefonosUnicos = new Set(telefonos);

//         if (telefonosUnicos.size !== telefonos.length) {
//             alert("No puedes registrar el mismo teléfono más de una vez.");
//             return;
//         }

//         // Validar código postal.
//         if (!/^\d{5}$/.test(codigoPostal)) {
//             alert("El código postal debe contener exactamente 5 dígitos.");

//             campos.codigoPostal.focus();
//             return;
//         }

//         // Solo enviamos propiedades que existen en el backend.
//         const datos = {
//             nombre: campos.nombre.value.trim(),
//             apellido_paterno: campos.apellidoPaterno.value.trim(),
//             apellido_materno: campos.apellidoMaterno.value.trim() || null,
//             correo: campos.correo.value.trim().toLowerCase(),
//             calle: campos.calle.value.trim(),
//             numero: campos.numero.value.trim(),
//             colonia: campos.colonia.value.trim(),
//             codigoPostal,
//             telefonos
//         };

//         btnGuardar.disabled = true;

//         try {
//             if (modo === "registro") {
//                 const nuevoCliente = await registrarClienteAPI(datos);

//                 clientes.push(nuevoCliente);

//                 if (buscar) {
//                     buscar.value = "";
//                 }

//                 cerrarModal();
//                 renderizarClientes();
//                 notificarActualizacion();

//                 alert("El cliente se registró correctamente.");
//             }

//             else if (modo === "edicion") {
//                 const clienteActualizado = await actualizarClienteAPI(
//                     clienteSeleccionadoId,
//                     datos
//                 );

//                 const indice = clientes.findIndex(
//                     cliente => cliente.id === clienteSeleccionadoId
//                 );

//                 if (indice !== -1) {
//                     clientes[indice] = clienteActualizado;
//                 }

//                 cerrarModal();
//                 renderizarClientes();
//                 notificarActualizacion();

//                 alert("Los datos del cliente se actualizaron correctamente.");
//             }

//         } catch (error) {
//             mostrarError(
//                 error,
//                 modo === "registro"
//                     ? "registrar el cliente"
//                     : "actualizar el cliente"
//             );

//         } finally {
//             btnGuardar.disabled = false;
//         }
//     });

//     // =====================================
//     // CANCELAR
//     // =====================================

//     btnCancelar.addEventListener("click", () => {
//         if (modo === "registro") {
//             cerrarModal();
//             return;
//         }

//         if (modo === "edicion") {
//             const cliente = clientes.find(
//                 elemento => elemento.id === clienteSeleccionadoId
//             );

//             if (!cliente) return;

//             cargarDatos(cliente);
//             cambiarModo("consulta");
//         }
//     });

//     // =====================================
//     // CERRAR MODAL
//     // =====================================

//     btnCerrar.addEventListener("click", cerrarModal);
//     btnCerrarSecundario.addEventListener("click", cerrarModal);

//     modal.addEventListener("click", evento => {
//         if (evento.target === modal) {
//             cerrarModal();
//         }
//     });

//     document.addEventListener("keydown", evento => {
//         if (evento.key === "Escape" && !modal.hidden) {
//             cerrarModal();
//         }
//     });

//     // =====================================
//     // INTERFAZ COMPARTIDA
//     // =====================================

//     try {
//         clientes = await obtenerClientesAPI();

//         if (window.AutomeriDatos) {
//             window.AutomeriDatos.registrar("obtenerClientes", () => {
//                 return clientes.map(cliente => ({
//                     ...cliente,
//                     telefonos: [...(cliente.telefonos || [])]
//                 }));
//             });
//         }

//         renderizarClientes();

//     } catch (error) {}

//     // =====================================
//     // CARGA INICIAL DESDE EL BACKEND
//     // =====================================
//     cuerpoTabla.innerHTML = `
//         <tr>
//             <td colspan="4">Cargando clientes...</td>
//         </tr>
//     `;

//     try {
//         clientes = await obtenerClientesAPI();
//         renderizarClientes();

//     } catch (error) {
//         console.error("Error al cargar los clientes:", error);

//         cuerpoTabla.innerHTML = `
//             <tr>
//                 <td colspan="4">
//                     No fue posible cargar los clientes.
//                     Revisa la conexión con el servidor.
//                 </td>
//             </tr>
//         `;

//         mostrarError(error, "cargar los clientes");
//     }
// }

// window.inicializarModuloClientes = inicializarModuloClientes;


import {
    obtenerClientesAPI,
    registrarClienteAPI,
    actualizarClienteAPI,
    eliminarClienteAPI
} from "../servicios/clientes.service.js";

import { obtenerUsuarioSesion } from "../servicios/sesion.service.js";

async function inicializarModuloClientes() {

    const usuario = obtenerUsuarioSesion();

    const esAdministrador =
        String(usuario?.rol ?? "").trim().toLowerCase() === "administrador";

    // El backend solo deja a un empleado modificar estos campos.
    const CAMPOS_EDITABLES_EMPLEADO = [
        "correo",
        "calle",
        "numero",
        "colonia",
        "codigoPostal",
        "alcaldiaMunicipio"
    ];

    const cuerpoTabla = document.getElementById("cuerpo-tabla-clientes");
    const formulario = document.getElementById("formulario-cliente");
    const modal = document.getElementById("modal-cliente");

    const btnNuevo = document.getElementById("btn-nuevo-cliente");
    const btnCerrar = document.getElementById("cerrar-modal-cliente");
    const btnCerrarSecundario = document.getElementById("cerrar-modal-cliente-secundario");
    const btnCancelar = document.getElementById("cancelar-cliente");
    const btnSubtitulo = document.getElementById("modal-cliente-subtitulo");
    const btnGuardar = document.getElementById("guardar-cliente");

    const contenedorTelefonos = document.getElementById("telefonos-container");
    const btnAgregarTelefono = document.getElementById("agregar-telefono");

    const buscar = document.getElementById("buscar-cliente");

    if (!cuerpoTabla || !formulario || !modal || !contenedorTelefonos || !btnAgregarTelefono
    ) {
        console.error("No se encontraron todos los elementos necesarios del módulo Clientes.");
        return;
    }

    let clientes = [];
    let clienteSeleccionadoId = null;
    let modo = "consulta";

    const campos = {
        nombre: document.getElementById("cliente-nombre"),
        apellidoPaterno: document.getElementById("cliente-apellido-paterno"),
        apellidoMaterno: document.getElementById("cliente-apellido-materno"),
        // tipo: document.getElementById("cliente-tipo"),
        // rfc: document.getElementById("cliente-rfc"),
        correo: document.getElementById("cliente-correo"),
        calle: document.getElementById("cliente-calle"),
        numero: document.getElementById("cliente-numero"),
        colonia: document.getElementById("cliente-colonia"),
        codigoPostal: document.getElementById("cliente-codigo-postal"),
        alcaldiaMunicipio: document.getElementById("cliente-municipio"),
        estadoCliente: document.getElementById("cliente-estado")
    };

    // =====================================
    // UTILIDADES
    // =====================================
    function obtenerNombreCompleto(cliente) {
        return [
            cliente.nombre,
            cliente.apellido_paterno,
            cliente.apellido_materno
        ].filter(Boolean).join(" ");
    }

    function notificarActualizacion() {
        document.dispatchEvent(new CustomEvent("clientes:actualizados"));
    }

    function mostrarError(error, operacion) {
        console.error(`Error al ${operacion}:`, error);

        alert(
            error.message || `No fue posible ${operacion}.`
        );
    }

    function normalizarTelefono(telefono) {
        return telefono.replace(/[\s()-]/g, "");
    }

    // =====================================
    // TELÉFONOS DINÁMICOS
    // =====================================
    function crearCampoTelefono(valor = "", indice = 0) {
        const fila = document.createElement("div");
        fila.className = "fila-telefono";

        const etiqueta = document.createElement("label");
        etiqueta.textContent = `Teléfono ${indice + 1}`;

        const entrada = document.createElement("input");
        entrada.type = "tel";
        entrada.name = "telefonos";
        entrada.className = "campo-telefono";
        entrada.placeholder = "Ej. 5512345678";
        entrada.maxLength = 10;
        entrada.autocomplete = "tel";
        entrada.value = valor;

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "btn-eliminar-telefono";
        botonEliminar.title = "Eliminar teléfono";
        botonEliminar.setAttribute("aria-label", `Eliminar teléfono ${indice + 1}`);
        botonEliminar.innerHTML = '<i class="bi bi-trash3"></i>';
        botonEliminar.addEventListener("click", () => {
            fila.remove();
            actualizarEtiquetasTelefonos();
        });

        fila.append(etiqueta, entrada, botonEliminar);
        return fila;
    }

    function actualizarEtiquetasTelefonos() {
        const filas = contenedorTelefonos.querySelectorAll(".fila-telefono");

        filas.forEach((fila, indice) => {
            const etiqueta = fila.querySelector("label");
            const entrada = fila.querySelector("input");
            const botonEliminar = fila.querySelector("button");

            etiqueta.textContent = `Teléfono ${indice + 1}`;
            etiqueta.htmlFor = `cliente-telefono-${indice + 1}`;
            entrada.id = `cliente-telefono-${indice + 1}`;

            botonEliminar.setAttribute("aria-label", `Eliminar teléfono ${indice + 1}`
            );
        });
    }

    function establecerTelefonos(telefonos = []) {
        contenedorTelefonos.replaceChildren();

        const lista = Array.isArray(telefonos) ? telefonos : [];

        // Siempre mostramos al menos un campo vacío.
        const valores = lista.length > 0 ? lista : [""];

        valores.forEach((telefono, indice) => {
            contenedorTelefonos.appendChild(
                crearCampoTelefono(telefono, indice)
            );
        });

        actualizarEtiquetasTelefonos();
    }

    function obtenerTelefonosFormulario() {
        const entradas = contenedorTelefonos.querySelectorAll(".campo-telefono");
        return [...entradas].map(entrada => normalizarTelefono(entrada.value.trim())).filter(Boolean);
    }

    function cambiarEstadoTelefonos(deshabilitados) {
        const entradas = contenedorTelefonos.querySelectorAll(".campo-telefono");
        const botonesEliminar = contenedorTelefonos.querySelectorAll(".btn-eliminar-telefono");

        entradas.forEach(entrada => {
            entrada.disabled = deshabilitados;
        });

        botonesEliminar.forEach(boton => {
            boton.hidden = deshabilitados;
        });

        btnAgregarTelefono.hidden = deshabilitados;
    }

    btnAgregarTelefono.addEventListener("click", () => {
        if (modo === "consulta") return;

        const cantidad = contenedorTelefonos.querySelectorAll(
            ".fila-telefono"
        ).length;

        contenedorTelefonos.appendChild(
            crearCampoTelefono("", cantidad)
        );

        actualizarEtiquetasTelefonos();
    });

    // =====================================
    // CREAR FILA DE LA TABLA
    // =====================================
    function crearFila(cliente) {
        const fila = document.createElement("tr");

        const informacion = document.createElement("div");
        informacion.className = "informacion-cliente";

        const nombre = document.createElement("strong");
        nombre.textContent = obtenerNombreCompleto(cliente);

        const correoResumen = document.createElement("span");
        correoResumen.textContent = cliente.correo || "";

        informacion.append(nombre, correoResumen);

        const celdaNombre = document.createElement("td");
        celdaNombre.appendChild(informacion);

        // const celdaTipo = document.createElement("td");
        // celdaTipo.textContent = "—";

        // const celdaRfc = document.createElement("td");
        // celdaRfc.textContent = "—";

        const celdaTelefono = document.createElement("td");
        celdaTelefono.textContent =
            cliente.telefonos?.join(", ") || "—";

        const celdaCorreo = document.createElement("td");
        celdaCorreo.textContent = cliente.correo || "—";

        // ACCIONES
        const celdaAcciones = document.createElement("td");
        const acciones = document.createElement("div");

        acciones.className = "acciones-cliente";

        const botonConsultar = document.createElement("button");
        botonConsultar.type = "button";
        botonConsultar.className = "btn-accion";
        botonConsultar.title = "Consultar";
        botonConsultar.setAttribute(
            "aria-label",
            `Consultar ${obtenerNombreCompleto(cliente)}`
        );
        botonConsultar.innerHTML = '<i class="bi bi-eye"></i>';

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.className = "btn-accion";
        botonEditar.title = "Editar";
        botonEditar.setAttribute("aria-label", `Editar ${obtenerNombreCompleto(cliente)}`
        );
        botonEditar.innerHTML = '<i class="bi bi-pencil-square"></i>';

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "btn-accion btn-accion-eliminar";
        botonEliminar.hidden = !esAdministrador;
        botonEliminar.style.display = esAdministrador ? "" : "none";
        botonEliminar.title = "Eliminar";
        botonEliminar.setAttribute(
            "aria-label",
            `Eliminar ${obtenerNombreCompleto(cliente)}`
        );
        botonEliminar.innerHTML = '<i class="bi bi-trash3"></i>';

        acciones.append(
            botonConsultar,
            botonEditar,
            botonEliminar
        );

        celdaAcciones.appendChild(acciones);

        fila.append(
            celdaNombre,
            celdaTelefono,
            celdaCorreo,
            celdaAcciones
        );

        fila.dataset.id = cliente.id;

        return fila;
    }

    // =====================================
    // INDICADORES
    // =====================================

    function actualizarIndicadores() {
        const total = clientes.length;
        const indicadorTotal = document.getElementById("total-clientes");
        const indicadorActivos = document.getElementById("clientes-activos");
        const contador = document.getElementById("contador-clientes");

        if (indicadorActivos) {
            indicadorActivos.textContent = clientes.filter(
                cliente => (cliente.estadoCliente || "Activo") === "Activo"
            ).length;
        }

        if (indicadorTotal) {
            indicadorTotal.textContent = total;
        }

        if (contador) {
            contador.textContent = `${total} ${total === 1 ? "cliente" : "clientes"}`;
        }
    }

    // =====================================
    // BUSCAR Y RENDERIZAR
    // =====================================

    function renderizarClientes() {
        const termino = buscar
            ? buscar.value.trim().toLowerCase()
            : "";

        const selectorEstado = document.getElementById("filtro-estado-cliente");
        const estadoElegido = selectorEstado ? selectorEstado.value : "";

        const filtrados = clientes.filter(cliente => {
            if (
                estadoElegido &&
                (cliente.estadoCliente || "Activo") !== estadoElegido
            ) {
                return false;
            }

            const valores = [
                obtenerNombreCompleto(cliente),
                cliente.correo || "",
                ...(cliente.telefonos || [])
            ];

            return valores.some(valor =>
                String(valor).toLowerCase().includes(termino)
            );
        });

        cuerpoTabla.replaceChildren();

        filtrados.forEach(cliente => {
            cuerpoTabla.appendChild(crearFila(cliente));
        });

        const sinResultados = document.getElementById(
            "sin-resultados-clientes"
        );

        if (sinResultados) {
            sinResultados.hidden = filtrados.length !== 0;
        }

        actualizarIndicadores();
    }

    const filtroEstado = document.getElementById("filtro-estado-cliente");

    if (buscar) {
        buscar.addEventListener("input", renderizarClientes);
    }

    if (filtroEstado) {
        filtroEstado.addEventListener("change", renderizarClientes);
    }

    // =====================================
    // CARGAR DATOS EN EL FORMULARIO
    // =====================================
    function cargarDatos(cliente) {
        campos.nombre.value = cliente.nombre || "";
        campos.apellidoPaterno.value =
            cliente.apellido_paterno || "";

        campos.apellidoMaterno.value =
            cliente.apellido_materno || "";

        campos.correo.value = cliente.correo || "";
        campos.calle.value = cliente.calle || "";
        campos.numero.value = cliente.numero || "";
        campos.colonia.value = cliente.colonia || "";
        campos.codigoPostal.value = cliente.codigoPostal || "";
        campos.alcaldiaMunicipio.value = cliente.alcaldiaMunicipio || "";
        campos.estadoCliente.value = cliente.estadoCliente || "Activo";

        establecerTelefonos(cliente.telefonos || []);
    }

    // =====================================
    // CAMBIAR MODO
    // =====================================
    function cambiarModo(nuevoModo) {
        modo = nuevoModo;

        const esConsulta = modo === "consulta";
        const esRegistro = modo === "registro";
        const esEdicion = modo === "edicion";

        const clienteActual = clientes.find(
            cliente => cliente.id === clienteSeleccionadoId
        );

        Object.entries(campos).forEach(([nombre, campo]) => {

            // Un empleado, al editar, no puede cambiar nombre ni apellidos.
            const bloqueadoPorRol =
                esEdicion &&
                !esAdministrador &&
                !CAMPOS_EDITABLES_EMPLEADO.includes(nombre);

            campo.disabled = esConsulta || bloqueadoPorRol;
        });

        cambiarEstadoTelefonos(esConsulta);

        document.getElementById("modal-cliente-titulo").textContent =
            esRegistro
                ? "Registrar cliente"
                : esEdicion
                    ? "Editar cliente"
                    : obtenerNombreCompleto(clienteActual || {});

        btnSubtitulo.textContent =
            esRegistro
                ? "REGISTRAR NUEVO CLIENTE"
                : esEdicion
                    ? "MODIFICAR INFORMACIÓN DEL CLIENTE"
                    : "INFORMACIÓN DEL CLIENTE";

        document.getElementById("modal-cliente-descripcion").textContent =
            esRegistro
                ? "Ingresa los datos del nuevo cliente."
                : "Información general y datos de contacto.";

        btnCerrarSecundario.hidden = !esConsulta;
        btnCancelar.hidden = esConsulta;
        btnGuardar.hidden = esConsulta;

        btnGuardar.innerHTML =
            esRegistro
                ? '<i class="bi bi-check-lg"></i> Registrar cliente'
                : '<i class="bi bi-check-lg"></i> Guardar cambios';
    }

    // =====================================
    // ABRIR MODAL
    // =====================================
    function abrirModal(nuevoModo, cliente = null) {
        formulario.reset();

        clienteSeleccionadoId = cliente ? cliente.id : null;

        if (cliente) {
            cargarDatos(cliente);
        } else {
            establecerTelefonos([]);
        }

        cambiarModo(nuevoModo);
        modal.hidden = false;
    }

    // =====================================
    // CERRAR MODAL
    // =====================================
    function cerrarModal() {
        modal.hidden = true;
        formulario.reset();

        establecerTelefonos([]);

        clienteSeleccionadoId = null;
        modo = "consulta";
    }

    // =====================================
    // REGISTRAR NUEVO CLIENTE
    // =====================================
    btnNuevo.addEventListener("click", () => {
        abrirModal("registro");
    });

    // =====================================
    // CONSULTAR, EDITAR Y ELIMINAR
    // =====================================
    cuerpoTabla.addEventListener("click", async evento => {
        const boton = evento.target.closest(".btn-accion");

        if (!boton) return;

        const fila = boton.closest("tr");

        if (!fila) return;

        const id = Number(fila.dataset.id);

        const cliente = clientes.find(
            elemento => elemento.id === id
        );

        if (!cliente) return;

        if (boton.title === "Consultar") {
            abrirModal("consulta", cliente);
            return;
        }

        if (boton.title === "Editar") {
            abrirModal("edicion", cliente);
            return;
        }

        if (boton.title === "Eliminar") {
            const confirmar = window.confirm(
                `¿Deseas eliminar este cliente?\n\n` +
                `${obtenerNombreCompleto(cliente)}\n` +
                `${cliente.correo}\n\n` +
                "Esta acción no se puede deshacer."
            );

            if (!confirmar) return;

            boton.disabled = true;

            try {
                await eliminarClienteAPI(id);

                clientes = clientes.filter(
                    elemento => elemento.id !== id
                );

                renderizarClientes();
                notificarActualizacion();

                alert("El cliente se eliminó correctamente.");

            } catch (error) {
                mostrarError(error, "eliminar el cliente");

            } finally {
                boton.disabled = false;
            }
        }
    });

    // =====================================
    // VALIDAR Y GUARDAR
    // =====================================
    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        if (modo === "consulta") return;

        if (!formulario.reportValidity()) return;

        const telefonos = obtenerTelefonosFormulario();
        const codigoPostal = campos.codigoPostal.value.trim();

        // Validar cada teléfono.
        for (const telefono of telefonos) {
            if (!/^\+?\d{7,15}$/.test(telefono)) {
                alert(
                    `El teléfono "${telefono}" no es válido. ` +
                    "Debe contener entre 7 y 15 dígitos y puede comenzar con +."
                );

                const entradaInvalida = [
                    ...contenedorTelefonos.querySelectorAll(".campo-telefono")
                ].find(entrada =>
                    normalizarTelefono(entrada.value.trim()) === telefono
                );

                entradaInvalida?.focus();
                return;
            }
        }

        // Evitar teléfonos duplicados.
        const telefonosUnicos = new Set(telefonos);

        if (telefonosUnicos.size !== telefonos.length) {
            alert("No puedes registrar el mismo teléfono más de una vez.");
            return;
        }

        // Validar código postal.
        if (!/^\d{5}$/.test(codigoPostal)) {
            alert("El código postal debe contener exactamente 5 dígitos.");

            campos.codigoPostal.focus();
            return;
        }

        // Solo enviamos propiedades que existen en el backend.
        const datos = {
            nombre: campos.nombre.value.trim(),
            apellido_paterno: campos.apellidoPaterno.value.trim(),
            apellido_materno: campos.apellidoMaterno.value.trim() || null,
            correo: campos.correo.value.trim().toLowerCase(),
            calle: campos.calle.value.trim(),
            numero: campos.numero.value.trim(),
            colonia: campos.colonia.value.trim(),
            codigoPostal,
            alcaldiaMunicipio: campos.alcaldiaMunicipio.value.trim(),
            estadoCliente: campos.estadoCliente.value,
            telefonos
        };

        // Un empleado solo envía lo que el backend le permite modificar.
        const datosEnvio = (modo === "edicion" && !esAdministrador)
            ? {
                correo: datos.correo,
                calle: datos.calle,
                numero: datos.numero,
                colonia: datos.colonia,
                codigoPostal: datos.codigoPostal,
                alcaldiaMunicipio: datos.alcaldiaMunicipio,
                telefonos: datos.telefonos
            }
            : datos;

        btnGuardar.disabled = true;

        try {
            if (modo === "registro") {
                const nuevoCliente = await registrarClienteAPI(datos);

                clientes.push(nuevoCliente);

                if (buscar) {
                    buscar.value = "";
                }

                cerrarModal();
                renderizarClientes();
                notificarActualizacion();

                alert("El cliente se registró correctamente.");
            }

            else if (modo === "edicion") {
                const clienteActualizado = await actualizarClienteAPI(
                    clienteSeleccionadoId,
                    datosEnvio
                );

                const indice = clientes.findIndex(
                    cliente => cliente.id === clienteSeleccionadoId
                );

                if (indice !== -1) {
                    clientes[indice] = clienteActualizado;
                }

                cerrarModal();
                renderizarClientes();
                notificarActualizacion();

                alert("Los datos del cliente se actualizaron correctamente.");
            }

        } catch (error) {
            mostrarError(
                error,
                modo === "registro"
                    ? "registrar el cliente"
                    : "actualizar el cliente"
            );

        } finally {
            btnGuardar.disabled = false;
        }
    });

    // =====================================
    // CANCELAR
    // =====================================

    btnCancelar.addEventListener("click", () => {
        if (modo === "registro") {
            cerrarModal();
            return;
        }

        if (modo === "edicion") {
            const cliente = clientes.find(
                elemento => elemento.id === clienteSeleccionadoId
            );

            if (!cliente) return;

            cargarDatos(cliente);
            cambiarModo("consulta");
        }
    });

    // =====================================
    // CERRAR MODAL
    // =====================================

    btnCerrar.addEventListener("click", cerrarModal);
    btnCerrarSecundario.addEventListener("click", cerrarModal);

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

    // =====================================
    // INTERFAZ COMPARTIDA
    // =====================================

    if (window.AutomeriDatos) {
        window.AutomeriDatos.registrar("obtenerClientes", () => {
            return clientes.map(cliente => ({
                ...cliente,
                telefonos: [...(cliente.telefonos || [])]
            }));
        });
    }

    // =====================================
    // CARGA INICIAL DESDE EL BACKEND
    // =====================================
    cuerpoTabla.innerHTML = `
        <tr>
            <td colspan="4">Cargando clientes...</td>
        </tr>
    `;

    try {
        clientes = await obtenerClientesAPI();
        renderizarClientes();
    } catch (error) {
        console.error("Error al cargar los clientes:", error);

        cuerpoTabla.innerHTML = `
            <tr>
                <td colspan="4">
                    No fue posible cargar los clientes.
                    Revisa la conexión con el servidor.
                </td>
            </tr>
        `;

        mostrarError(error, "cargar los clientes");
    }
}

window.inicializarModuloClientes = inicializarModuloClientes;