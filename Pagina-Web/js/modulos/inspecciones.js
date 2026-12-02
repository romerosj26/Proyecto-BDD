
let inspeccionesInicializadas = false;

async function inicializarModuloInspecciones() {
    if (inspeccionesInicializadas) return;
    inspeccionesInicializadas = true;

    const datos = window.AutomeriDatos;
    if(!datos || typeof datos.obtenerInspeccionesRenta !== "function" || typeof datos.obtenerRentasParaInspecciones !== "function" || 
        typeof datos.iniciarInspeccionRenta !== "function") {
            console.error("La API de Rentas no está disponible para el módulo Inspecciones.");
            return;
    }

    const cuerpoTabla = document.getElementById("cuerpo-tabla-inspecciones");
    const cuerpoPendientes = document.getElementById("cuerpo-pendientes-inspeccion");

    const buscador = document.getElementById("buscar-inspeccion");
    const filtroTipo = document.getElementById("filtro-tipo-inspeccion");
    const filtroEstado = document.getElementById("filtro-estado-inspeccion");

    const modalDetalle = document.getElementById("modal-detalle-inspeccion");

    const sinResultados = document.getElementById("sin-resultados-inspecciones");
    const sinPendientes = document.getElementById("sin-pendientes-inspeccion");

    // ==========================================
    // UTILIDADES
    // ==========================================
    const {
        escaparHTML,
        formatearFechaHora: formatoFecha,
        formatoNumero
    } = window.AutomeriUtilidades;

    let inspecciones = [];
    let rentas = [];
    let vehiculos = [];
    let clientes = [];
    let actualizando = false;

    function obtenerClaseTipo(tipo) {
        return tipo === "Entrega" ? "entrega" : "devolucion";
    }

    function obtenerClaseEstado(estado) {
        return String(estado || "").toLowerCase();
    }

    function abrirModal() {
        modalDetalle.hidden = false;
    }

    function cerrarModal() {
        modalDetalle.hidden = true;
    }

    function obtenerNombreCliente(cliente) {
        if(!cliente) return "Cliente no disponible";

        return [
            cliente.nombre,
            cliente.apellido_paterno ?? cliente.apellidoPaterno,
            cliente.apellido_materno ?? cliente.apellidoMaterno
        ].filter(Boolean).join(" ");
    }

    function obtenerNombreVehiculo(vehiculo) {
        if (!vehiculo) return "Vehículo no disponible";

        return vehiculo.nombre || [vehiculo.marca, vehiculo.modelo, vehiculo.anio].filter(Boolean).join(" ") || "Vehículo no disponible";
    }

    function obtenerRentaPorId(id) {
        return rentas.find(renta => Number(renta.id) === Number(id));
    }

    // ==========================================
    // OBTENCIÓN Y PREPARACIÓN DE DATOS
    // ==========================================
    async function cargarDatos() {
        const resultados = await Promise.all([
            datos.obtenerInspeccionesRenta(),
            datos.obtenerRentasParaInspecciones(),

            typeof datos.obtenerVehiculos === "function" ? datos.obtenerVehiculos() : Promise.resolve([]),
            typeof datos.obtenerClientes === "function" ? datos.obtenerClientes() : Promise.resolve([])
        ]);

        inspecciones = resultados[0] || [];
        rentas = resultados[1] || [];
        vehiculos = resultados[2] || [];
        clientes = resultados[3] || [];

        enriquecerInspecciones();
    }

    function enriquecerInspecciones() {
        inspecciones = inspecciones.map(inspeccion => {

            const idInspeccion = inspeccion.idInspeccion ?? inspeccion.id;
            const idRenta = inspeccion.idRenta ?? inspeccion.id_renta;
            const renta = obtenerRentaPorId(idRenta);
            const vehiculo = renta ? vehiculos.find(elemento => Number(elemento.id) === Number(renta.idVehiculo)) : null;
            const cliente = renta ? clientes.find(elemento => Number(elemento.id) === Number(renta.idCliente)) : null;

            return {
                ...inspeccion,
                idInspeccion,
                idRenta,
                folioInspeccion: inspeccion.folioInspeccion || `INS-${idInspeccion}`,
                folioRenta: inspeccion.folioRenta || `REN-${idRenta}`,
                nombreCliente: inspeccion.nombreCliente || obtenerNombreCliente(cliente),
                nombreVehiculo: inspeccion.nombreVehiculo || obtenerNombreVehiculo(vehiculo),
                placas: inspeccion.placas || vehiculo?.placas || "",
                estadoRenta: inspeccion.estadoRenta || renta?.estado || "Desconocido",
                fechaHoraInicio: inspeccion.fechaHoraInicio || renta?.fechaHoraInicio,
                fechaHoraDevPrevista: inspeccion.fechaHoraDevPrevista || renta?.fechaHoraDevPrevista
            };
        });
    }

    function obtenerInspeccionesPendientes() {
        return rentas.filter(renta => renta.estado === "Reservada" || renta.estado === "Activa").map(renta => ({...renta,
                folioRenta: renta.folioRenta || `REN-${renta.id}`,

                nombreVehiculo: obtenerNombreVehiculo(
                    vehiculos.find(
                        vehiculo => Number(vehiculo.id) === Number(renta.idVehiculo)
                    )
                ),

                placas: vehiculos.find(
                    vehiculo => Number(vehiculo.id) === Number(renta.idVehiculo)
                )?.placas || "",

                nombreCliente: obtenerNombreCliente(
                    clientes.find(
                        cliente => Number(cliente.id) === Number(renta.idCliente)
                    )
                ),

                tipoPendiente: renta.estado === "Reservada" ? "Entrega" : "Devolución"
            }));
    }

    // ==========================================
    // INDICADORES
    // ==========================================

    function actualizarIndicadores() {

        const pendientes = obtenerInspeccionesPendientes();

        const entregas = inspecciones.filter(
            inspeccion => inspeccion.tipo === "Entrega"
        ).length;

        const devoluciones = inspecciones.filter(
            inspeccion => inspeccion.tipo === "Devolución"
        ).length;

        document.getElementById("total-inspecciones").textContent =
            inspecciones.length;

        document.getElementById("total-entregas").textContent =
            entregas;

        document.getElementById("total-devoluciones").textContent =
            devoluciones;

        document.getElementById("total-pendientes-inspeccion").textContent =
            pendientes.length;

        document.getElementById("contador-inspecciones").textContent =
            `${inspecciones.length} ${
                inspecciones.length === 1 ? "registro" : "registros"
            }`;
    }

    // ==========================================
    // HISTORIAL DE INSPECCIONES
    // ==========================================

    function renderizarInspecciones() {

        const texto = buscador.value.trim().toLowerCase();
        const tipo = filtroTipo.value;
        const estado = filtroEstado.value;

        const filtradas = inspecciones.filter(inspeccion => {

            const contenido = [
                inspeccion.folioInspeccion,
                inspeccion.folioRenta,
                inspeccion.nombreCliente,
                inspeccion.nombreVehiculo,
                inspeccion.placas,
                inspeccion.tipo
            ].join(" ").toLowerCase();

            const coincideTexto = contenido.includes(texto);
            const coincideTipo = !tipo || inspeccion.tipo === tipo;
            const coincideEstado = !estado || inspeccion.estadoRenta === estado;

            return coincideTexto && coincideTipo && coincideEstado;
        });

        cuerpoTabla.innerHTML = "";

        sinResultados.hidden = filtradas.length > 0;

        filtradas.sort((a, b) =>
            new Date(b.fechaHora).getTime() -
            new Date(a.fechaHora).getTime()
        );

        filtradas.forEach(inspeccion => {

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    <div class="dato-principal-inspeccion">
                        <strong>${escaparHTML(inspeccion.folioInspeccion)}</strong>
                        <span>${escaparHTML(inspeccion.idInspeccion)}</span>
                    </div>
                </td>

                <td>
                    <strong>${escaparHTML(inspeccion.folioRenta)}</strong>
                </td>

                <td>
                    <div class="dato-principal-inspeccion">
                        <strong>${escaparHTML(inspeccion.nombreVehiculo)}</strong>
                        <span>${escaparHTML(inspeccion.placas || "Sin placas")}</span>
                    </div>
                </td>

                <td>${escaparHTML(inspeccion.nombreCliente)}</td>

                <td>
                    <span class="etiqueta-tipo-inspeccion ${obtenerClaseTipo(inspeccion.tipo)}">
                        ${escaparHTML(inspeccion.tipo)}
                    </span>
                </td>

                <td>${formatoFecha(inspeccion.fechaHora)}</td>

                <td>${formatoNumero(inspeccion.kilometraje)} km</td>

                <td>
                    <div class="acciones-inspeccion">
                        <button
                            type="button"
                            class="btn-accion-inspeccion"
                            data-accion-inspeccion="detalle"
                            data-id="${inspeccion.idInspeccion}"
                            title="Consultar inspección"
                            aria-label="Consultar inspección">
                            <i class="bi bi-eye"></i>
                        </button>
                    </div>
                </td>
            `;

            cuerpoTabla.appendChild(fila);
        });
    }

    // ==========================================
    // INSPECCIONES PENDIENTES
    // ==========================================

    function renderizarPendientes() {

        const pendientes = obtenerInspeccionesPendientes();

        cuerpoPendientes.innerHTML = "";

        sinPendientes.hidden = pendientes.length > 0;

        pendientes.forEach(renta => {

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    <strong>${escaparHTML(renta.folioRenta)}</strong>
                </td>

                <td>
                    <div class="dato-principal-inspeccion">
                        <strong>${escaparHTML(renta.nombreVehiculo)}</strong>
                        <span>${escaparHTML(renta.placas || "Sin placas")}</span>
                    </div>
                </td>

                <td>${escaparHTML(renta.nombreCliente)}</td>

                <td>
                    <span class="etiqueta-estado-renta ${obtenerClaseEstado(renta.estado)}">
                        ${escaparHTML(renta.estado)}
                    </span>
                </td>

                <td>
                    <span class="etiqueta-tipo-inspeccion ${obtenerClaseTipo(renta.tipoPendiente)}">
                        ${escaparHTML(renta.tipoPendiente)}
                    </span>
                </td>

                <td>
                    <button
                        type="button"
                        class="btn-continuar-inspeccion"
                        data-accion-inspeccion="continuar"
                        data-id="${renta.id}">
                        Continuar
                        <i class="bi bi-arrow-right"></i>
                    </button>
                </td>
            `;

            cuerpoPendientes.appendChild(fila);
        });
    }

    // ==========================================
    // DETALLE DE INSPECCIÓN
    // ==========================================

    function abrirDetalleInspeccion(id) {

        const inspeccion = inspecciones.find(
            registro => Number(registro.idInspeccion) === Number(id)
        );

        if (!inspeccion) {
            alert("No se encontró la inspección seleccionada.");
            return;
        }

        document.getElementById("titulo-detalle-inspeccion").textContent =
            inspeccion.folioInspeccion;

        document.getElementById("subtitulo-detalle-inspeccion").textContent =
            `${inspeccion.tipo} · ${formatoFecha(inspeccion.fechaHora)}`;

        const observaciones = inspeccion.observaciones?.trim()
            ? escaparHTML(inspeccion.observaciones)
            : "Sin observaciones registradas.";

        document.getElementById("contenido-detalle-inspeccion").innerHTML = `

            <section class="detalle-inspeccion-seccion">

                <h3>Información de la inspección</h3>

                <div class="detalle-inspeccion-grid">

                    <div class="detalle-inspeccion-item">
                        <span>Folio de inspección</span>
                        <strong>${escaparHTML(inspeccion.folioInspeccion)}</strong>
                    </div>

                    <div class="detalle-inspeccion-item">
                        <span>Tipo de inspección</span>
                        <strong>${escaparHTML(inspeccion.tipo)}</strong>
                    </div>

                    <div class="detalle-inspeccion-item">
                        <span>Fecha y hora</span>
                        <strong>${formatoFecha(inspeccion.fechaHora)}</strong>
                    </div>

                    <div class="detalle-inspeccion-item">
                        <span>Kilometraje</span>
                        <strong>${formatoNumero(inspeccion.kilometraje)} km</strong>
                    </div>

                    <div class="detalle-inspeccion-item">
                        <span>Nivel de combustible</span>
                        <strong>${formatoNumero(inspeccion.nivelCombustible)}%</strong>
                    </div>

                </div>

            </section>

            <section class="detalle-inspeccion-seccion">
                <h3>Vehículo</h3>
                <div class="detalle-inspeccion-grid">
                    <div class="detalle-inspeccion-item">
                        <span>Vehículo</span>
                        <strong>${escaparHTML(inspeccion.nombreVehiculo)}</strong>
                    </div>
                    <div class="detalle-inspeccion-item">
                        <span>Placas</span>
                        <strong>${escaparHTML(inspeccion.placas || "Sin placas")}</strong>
                    </div>
                </div>
            </section>
            <section class="detalle-inspeccion-seccion">
                <h3>Renta relacionada</h3>
                <div class="detalle-inspeccion-grid">
                    <div class="detalle-inspeccion-item">
                        <span>Folio de renta</span>
                        <strong>${escaparHTML(inspeccion.folioRenta)}</strong>
                    </div>
                    <div class="detalle-inspeccion-item">
                        <span>Cliente</span>
                        <strong>${escaparHTML(inspeccion.nombreCliente)}</strong>
                    </div>
                    <div class="detalle-inspeccion-item">
                        <span>Estado de renta</span>
                        <strong>${escaparHTML(inspeccion.estadoRenta)}</strong>
                    </div>
                    <div class="detalle-inspeccion-item">
                        <span>Inicio de renta</span>
                        <strong>${formatoFecha(inspeccion.fechaHoraInicio)}</strong>
                    </div>
                    <div class="detalle-inspeccion-item">
                        <span>Devolución prevista</span>
                        <strong>${formatoFecha(inspeccion.fechaHoraDevPrevista)}</strong>
                    </div>
                </div>
            </section>
            <section class="detalle-inspeccion-seccion">
                <h3>Observaciones</h3>
                <div class="detalle-inspeccion-observaciones">
                    ${observaciones}
                </div>
            </section>
        `;
        abrirModal();
    }

    // ==========================================
    // CONTINUAR INSPECCIÓN DESDE RENTAS
    // ==========================================
    async function continuarInspeccion(id) {
        const renta = obtenerRentaPorId(id);
        if(!renta) {
            alert("No se encontró la renta seleccionada.");
            return;
        }

        const tipo = renta.estado === "Reservada" ? "Entrega" : renta.estado === "Activa" ? "Devolución" : null;

        if (!tipo) {
            alert("Esta renta no requiere una inspección pendiente.");
            return;
        }

        const botonRentas = document.querySelector(
            '.elemento-navegacion[data-modulo="rentas"]'
        );

        if (!botonRentas) {
            alert("No se encontró el acceso al módulo Rentas.");
            return;
        }

        try {
            // Cambiar al módulo Rentas para mostrar su formulario.
            botonRentas.click();

            // Reutilizar las validaciones y el formulario del módulo Rentas.
            await datos.iniciarInspeccionRenta(id, tipo);

        } catch (error) {

            console.error("Error al abrir la inspección:", error);
            alert(error.message || "No fue posible abrir la inspección.");
        }
    }

    // ==========================================
    // ACTUALIZACIÓN DEL MÓDULO
    // ==========================================

    async function actualizarModulo() {

        if (actualizando) return;

        actualizando = true;

        try {
            await cargarDatos();

            actualizarIndicadores();
            renderizarInspecciones();
            renderizarPendientes();
        } catch (error) {
            console.error("Error al cargar el módulo Inspecciones:", error);

            cuerpoTabla.innerHTML = "";
            cuerpoPendientes.innerHTML = "";

            sinResultados.hidden = false;
            sinPendientes.hidden = false;

            alert(error.message || "No fue posible cargar la información de Inspecciones.");
        } finally {
            actualizando = false;
        }
    }

    // ==========================================
    // EVENTOS
    // ==========================================
    buscador.addEventListener("input", renderizarInspecciones);
    filtroTipo.addEventListener("change", renderizarInspecciones);
    filtroEstado.addEventListener("change", renderizarInspecciones);

    document.getElementById("cerrar-detalle-inspeccion")
        .addEventListener("click", cerrarModal);

    document.getElementById("cerrar-detalle-inspeccion-secundario")
        .addEventListener("click", cerrarModal);

    modalDetalle.addEventListener("click", evento => {

        if (evento.target === modalDetalle) {
            cerrarModal();
        }
    });

    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape" && !modalDetalle.hidden) {
            cerrarModal();
        }
    });

    document.addEventListener("click", evento => {

        const boton = evento.target.closest("[data-accion-inspeccion]");

        if (!boton) return;

        const accion = boton.dataset.accionInspeccion;
        const id = Number(boton.dataset.id);

        if (accion === "detalle") {
            abrirDetalleInspeccion(id);
        }

        if (accion === "continuar") {
            continuarInspeccion(id);
        }
    });

    // ==========================================
    // SINCRONIZACIÓN
    // ==========================================

    document.addEventListener("inspecciones:actualizadas", actualizarModulo);
    document.addEventListener("rentas:actualizadas", actualizarModulo);

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    await actualizarModulo();

    console.log("Módulo Inspecciones inicializado correctamente.");
}

window.inicializarModuloInspecciones = inicializarModuloInspecciones;