
// // import {
// //     obtenerRentasAPI,
// //     registrarRentaAPI,
// //     cancelarRentaAPI
// // } from "../servicios/rentas.service.js";

// // import {
// //     obtenerVehiculosAPI,
// //     habilitarVehiculoRentaAPI,
// //     deshabilitarVehiculoRentaAPI
// // } from "../servicios/vehiculos.service.js";

// // import { obtenerClientesAPI } from "../servicios/clientes.service.js";
// // import { obtenerEmpleadosAPI } from "../servicios/empleados.service.js";

// // import {
// //     obtenerInspeccionesRentaAPI,
// //     registrarInspeccionAPI
// // } from "../servicios/inspecciones.service.js";

// // let rentasInicializado = false;

// // function inicializarModuloRentas() {
// //     if (rentasInicializado) return;

// //     const datos = window.AutomeriDatos;
// //     const utilidades = window.AutomeriUtilidades;

// //     if (!datos || typeof datos.registrar !== "function") {
// //         console.error("AutomeriDatos no está disponible.");
// //         return;
// //     }

// //     if(!utilidades || typeof utilidades.escaparHTML !== "function" || typeof utilidades.formatoMoneda !== "function" ||
// //         typeof utilidades.obtenerFechaLocal !== "function" ||
// //         typeof utilidades.formatearFechaHora !== "function"
// //     ) {
// //         console.error("AutomeriUtilidades no está disponible o está incompleto.");
// //         return;
// //     }

// //     rentasInicializado = true;

// //     // ==========================================
// //     // REFERENCIAS AL DOM
// //     // ==========================================

// //     const cuerpoVehiculos = document.getElementById("cuerpo-vehiculos-renta");
// //     const cuerpoRentas = document.getElementById("cuerpo-tabla-rentas");

// //     const modalHabilitar = document.getElementById("modal-habilitar-renta");
// //     const modalNuevaRenta = document.getElementById("modal-nueva-renta");
// //     const modalDetalle = document.getElementById("modal-detalle-renta");
// //     const modalInspeccion = document.getElementById("modal-inspeccion-renta");

// //     const formularioHabilitar = document.getElementById("formulario-habilitar-renta");
// //     const formularioRenta = document.getElementById("formulario-nueva-renta");
// //     const formularioInspeccion = document.getElementById("formulario-inspeccion-renta");

// //     const selectorVehiculoHabilitar = document.getElementById("vehiculo-habilitar");
// //     const selectorVehiculoRenta = document.getElementById("renta-vehiculo");
// //     const selectorCliente = document.getElementById("renta-cliente");
// //     const selectorEmpleado = document.getElementById("renta-empleado");

// //     const fechaInicio = document.getElementById("renta-fecha-inicio");
// //     const fechaFin = document.getElementById("renta-fecha-fin");

// //     const buscador = document.getElementById("buscar-renta");
// //     const filtroEstado = document.getElementById("filtro-estado-renta");

// //     // ==========================================
// //     // ESTADO DEL MÓDULO
// //     // ==========================================

// //     let vehiculos = [];
// //     let clientes = [];
// //     let empleados = [];

// //     let vehiculosHabilitados = [];
// //     let rentas = [];

// //     let rentaSeleccionadaId = null;
// //     let tipoInspeccionActual = null;

// //     let inicializado = false;

// //     // ==========================================
// //     // UTILIDADES
// //     // ==========================================

// //     const {
// //         escaparHTML,
// //         formatoMoneda,
// //         obtenerFechaLocal,
// //         formatearFechaHora: formatearFecha
// //     } = utilidades;

// //     function abrirModal(modal) {
// //         modal.hidden = false;
// //     }

// //     function cerrarModal(modal) {
// //         modal.hidden = true;
// //     }

// //     function mostrarMensaje(mensaje) {
// //         alert(mensaje);
// //     }

// //     function obtenerVehiculo(id) {
// //         return vehiculos.find(v => Number(v.id) === Number(id));
// //     }

// //     function obtenerCliente(id) {
// //         return clientes.find(c => Number(c.id) === Number(id));
// //     }

// //     function obtenerEmpleado(id) {
// //         return empleados.find(e => Number(e.id) === Number(id));
// //     }

// //     function obtenerHabilitacion(idVehiculo) {
// //         return vehiculosHabilitados.find(
// //             v => Number(v.idVehiculo) === Number(idVehiculo)
// //         );
// //     }

// //     function obtenerRenta(id) {
// //         return rentas.find(r => Number(r.id) === Number(id));
// //     }

// //     function nombreCliente(cliente) {
// //         if (!cliente) return "Cliente no disponible";

// //         return [
// //             cliente.nombre,
// //             cliente.apellido_paterno,
// //             cliente.apellido_materno
// //         ].filter(Boolean).join(" ") || "Cliente sin nombre";
// //     }

// //     function nombreEmpleado(empleado) {
// //         if (!empleado) return "Empleado no disponible";

// //         return [
// //             empleado.nombre,
// //             empleado.apellidoPaterno,
// //             empleado.apellidoMaterno
// //         ].filter(Boolean).join(" ");
// //     }

// //     function obtenerNombreVehiculo(vehiculo) {
// //         if (!vehiculo) return "Vehículo no disponible";

// //         return [
// //             vehiculo.nombre,
// //             vehiculo.version
// //         ].filter(Boolean).join(" ");
// //     }

// //     function obtenerClaseEstado(estado) {
// //         return String(estado || "").toLowerCase();
// //     }

// //     function generarFolio(prefijo, id) {
// //         return `${prefijo}-${String(id).padStart(4, "0")}`;
// //     }

// //     function obtenerFechaInicioReal(renta) {
// //     const inspeccionEntrega = (renta.inspecciones || []).find(
// //         inspeccion => inspeccion.tipo === "Entrega"
// //     );

// //     return inspeccionEntrega?.fechaHora || renta.fechaHoraInicio;
// // }

// //     function emitirActualizaciones() {
// //         document.dispatchEvent(new CustomEvent("rentas:actualizadas"));
// //         document.dispatchEvent(new CustomEvent("inspecciones:actualizadas"));
// //     }

// //     // ==========================================
// //     // CARGA DE DATOS DESDE LA API
// //     // ==========================================

// //     async function cargarDatosIniciales() {

// //         try {

// //             const resultados = await Promise.allSettled([
// //                 obtenerRentasAPI(),
// //                 obtenerVehiculosAPI(),
// //                 obtenerClientesAPI(),
// //                 obtenerEmpleadosAPI()
// //             ]);

// //             // Rentas, vehículos y clientes son indispensables.
// //             const erroresPrincipales = resultados.slice(0, 3)
// //                 .filter(resultado => resultado.status === "rejected");

// //             if (erroresPrincipales.length > 0) {
// //                 throw erroresPrincipales[0].reason;
// //             }

// //             rentas = resultados[0].value;
// //             vehiculos = resultados[1].value;
// //             clientes = resultados[2].value;

// //             // La consulta de empleados puede estar restringida
// //             // por permisos. Si falla, el módulo sigue funcionando.
// //             empleados = resultados[3].status === "fulfilled"
// //                 ? resultados[3].value
// //                 : [];

// //             // Los vehículos habilitados para renta vienen
// //             // incluidos en la consulta general de vehículos.
// //             vehiculosHabilitados = vehiculos
// //                 .filter(vehiculo => vehiculo.habilitadoRenta)
// //                 .map(vehiculo => ({
// //                     idVehiculo: Number(vehiculo.id),
// //                     categoria: vehiculo.categoriaRenta,
// //                     tarifaDiaria: Number(vehiculo.tarifaDiaria)
// //                 }));

// //             // El backend no tiene un endpoint global de inspecciones.
// //             // Consultamos las inspecciones de cada renta.
// //             const resultadosInspecciones = await Promise.allSettled(
// //                 rentas.map(renta =>
// //                     obtenerInspeccionesRentaAPI(renta.id)
// //                 )
// //             );

// //             rentas.forEach((renta, indice) => {

// //                 const resultado = resultadosInspecciones[indice];

// //                 renta.inspecciones = resultado.status === "fulfilled"
// //                     ? resultado.value
// //                     : [];
// //             });

// //             cargarClientesYEmpleados();

// //             renderizarVehiculosHabilitados();
// //             renderizarRentas();
// //             actualizarIndicadores();

// //             emitirActualizaciones();

// //             console.log("Módulo Rentas conectado correctamente con la API.");

// //         } catch (error) {

// //             console.error("Error al cargar los datos de Rentas:", error);

// //             mostrarMensaje(
// //                 error.message || "No fue posible cargar los datos de Rentas."
// //             );
// //         }
// //     }

// //     async function recargarDatos() {
// //         await cargarDatosIniciales();
// //     }

// //     // ==========================================
// //     // DISPONIBILIDAD POR FECHAS
// //     // ==========================================

// //     function existeCruce(idVehiculo, inicio, fin, excluirId = null) {

// //         const nuevaInicio = new Date(inicio).getTime();
// //         const nuevaFin = new Date(fin).getTime();

// //         return rentas.some(renta => {

// //             if (Number(renta.idVehiculo) !== Number(idVehiculo)) {
// //                 return false;
// //             }

// //             if (Number(renta.id) === Number(excluirId)) {
// //                 return false;
// //             }

// //             if (!["Reservada", "Activa"].includes(renta.estado)) {
// //                 return false;
// //             }

// //             const inicioExistente = new Date(renta.fechaHoraInicio).getTime();
// //             const finExistente = new Date(renta.fechaHoraDevPrevista).getTime();

// //             // Intervalos [inicio, fin).
// //             return nuevaInicio < finExistente &&
// //                 nuevaFin > inicioExistente;
// //         });
// //     }

// //     function calcularDuracion(inicio, fin) {

// //         if (!inicio || !fin) return null;

// //         const diferencia =
// //             new Date(fin).getTime() - new Date(inicio).getTime();

// //         if (!Number.isFinite(diferencia) || diferencia <= 0) {
// //             return null;
// //         }

// //         return diferencia / (1000 * 60 * 60 * 24);
// //     }

// //     // ==========================================
// //     // VEHÍCULOS HABILITADOS
// //     // ==========================================

// //     function renderizarVehiculosHabilitados() {

// //         cuerpoVehiculos.innerHTML = "";

// //         document.getElementById("vacio-vehiculos-renta").hidden =
// //             vehiculosHabilitados.length > 0;

// //         vehiculosHabilitados.forEach(habilitacion => {

// //             const vehiculo = obtenerVehiculo(habilitacion.idVehiculo);

// //             if (!vehiculo) return;

// //             const fila = document.createElement("tr");

// //             fila.innerHTML = `
// //                 <td>
// //                     <div class="dato-principal-renta">
// //                         <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
// //                         <span>${escaparHTML(vehiculo.tipo || "")} · ${escaparHTML(vehiculo.anio || "")}</span>
// //                     </div>
// //                 </td>

// //                 <td>${escaparHTML(habilitacion.categoria || "Sin categoría")}</td>

// //                 <td>
// //                     <strong>${formatoMoneda(habilitacion.tarifaDiaria)}</strong>
// //                 </td>

// //                 <td>
// //                     <span class="estado-renta ${obtenerClaseEstado(vehiculo.estado)}">
// //                         ${escaparHTML(vehiculo.estado)}
// //                     </span>
// //                 </td>

// //                 <td>
// //                     <div class="acciones-renta">
// //                         <button class="btn-icono-renta"
// //                                 data-accion="retirar"
// //                                 data-id="${habilitacion.idVehiculo}"
// //                                 title="Retirar de renta">
// //                             <i class="bi bi-trash3"></i>
// //                         </button>
// //                     </div>
// //                 </td>
// //             `;

// //             cuerpoVehiculos.appendChild(fila);
// //         });

// //         actualizarSelectorVehiculosHabilitar();
// //         actualizarSelectorVehiculosRenta();
// //     }

// //     function actualizarSelectorVehiculosHabilitar() {

// //         const habilitados = vehiculosHabilitados.map(
// //             v => Number(v.idVehiculo)
// //         );

// //         const disponibles = vehiculos.filter(vehiculo =>
// //             !habilitados.includes(Number(vehiculo.id)) &&
// //             vehiculo.estado === "Disponible"
// //         );

// //         selectorVehiculoHabilitar.innerHTML =
// //             '<option value="">Selecciona un vehículo</option>';

// //         disponibles.forEach(vehiculo => {

// //             const opcion = document.createElement("option");

// //             opcion.value = vehiculo.id;

// //             opcion.textContent =
// //                 `${obtenerNombreVehiculo(vehiculo)} · ${vehiculo.placas || "Sin placas"}`;

// //             selectorVehiculoHabilitar.appendChild(opcion);
// //         });
// //     }

// //     function actualizarSelectorVehiculosRenta() {
// //         const valorAnterior = selectorVehiculoRenta.value;

// //         selectorVehiculoRenta.innerHTML = '<option value="">Selecciona un vehículo</option>';

// //         vehiculosHabilitados.forEach(habilitacion => {

// //             const vehiculo = obtenerVehiculo(habilitacion.idVehiculo);

// //             if (!vehiculo) return;

// //             if (
// //                 ["Vendido", "Mantenimiento", "Fuera de servicio"]
// //                     .includes(vehiculo.estado)
// //             ) {
// //                 return;
// //             }

// //             const opcion = document.createElement("option");

// //             opcion.value = vehiculo.id;

// //             opcion.textContent =
// //                 `${obtenerNombreVehiculo(vehiculo)} · ${formatoMoneda(habilitacion.tarifaDiaria)}/día`;

// //             selectorVehiculoRenta.appendChild(opcion);
// //         });

// //         if (valorAnterior) {
// //             selectorVehiculoRenta.value = valorAnterior;
// //         }

// //         actualizarResumenRenta();
// //     }

// //     async function habilitarVehiculo(idVehiculo, categoria, tarifaDiaria) {

// //         const vehiculo = obtenerVehiculo(idVehiculo);

// //         if (!vehiculo) {
// //             mostrarMensaje("No se encontró el vehículo seleccionado.");
// //             return;
// //         }

// //         if (vehiculo.estado !== "Disponible") {
// //             mostrarMensaje("Solo puedes habilitar vehículos disponibles.");
// //             return;
// //         }

// //         if (obtenerHabilitacion(idVehiculo)) {
// //             mostrarMensaje("Este vehículo ya está habilitado para renta.");
// //             return;
// //         }

// //         if (!Number.isFinite(tarifaDiaria) || tarifaDiaria <= 0) {
// //             mostrarMensaje("La tarifa diaria debe ser mayor que cero.");
// //             return;
// //         }

// //         try {

// //             await habilitarVehiculoRentaAPI(
// //                 idVehiculo,
// //                 { categoria, tarifaDiaria }
// //             );

// //             await recargarDatos();

// //             cerrarModal(modalHabilitar);

// //             mostrarMensaje("Vehículo habilitado para renta correctamente.");

// //         } catch (error) {

// //             console.error("Error al habilitar vehículo:", error);

// //             mostrarMensaje(
// //                 error.message || "No fue posible habilitar el vehículo."
// //             );
// //         }
// //     }

// //     async function retirarVehiculo(idVehiculo) {

// //         const tieneRentaPendiente = rentas.some(renta =>
// //             Number(renta.idVehiculo) === Number(idVehiculo) &&
// //             ["Reservada", "Activa"].includes(renta.estado)
// //         );

// //         if (tieneRentaPendiente) {
// //             mostrarMensaje(
// //                 "No puedes retirar este vehículo porque tiene una renta reservada o activa."
// //             );
// //             return;
// //         }

// //         const confirmar = confirm(
// //             "¿Deseas retirar este vehículo de la oferta de renta?"
// //         );

// //         if (!confirmar) return;

// //         try {

// //             await deshabilitarVehiculoRentaAPI(idVehiculo);

// //             await recargarDatos();

// //             mostrarMensaje("Se retiró el vehículo de la oferta de renta.");

// //         } catch (error) {

// //             console.error("Error al retirar vehículo:", error);

// //             mostrarMensaje(
// //                 error.message || "No fue posible retirar el vehículo."
// //             );
// //         }
// //     }

// //     // ==========================================
// //     // CLIENTES Y EMPLEADOS
// //     // ==========================================

// //     function cargarClientesYEmpleados() {

// //         selectorCliente.innerHTML =
// //             '<option value="">Selecciona un cliente</option>';

// //         // El servicio actual de clientes no proporciona
// //         // un estado. Por eso no filtramos por estado aquí.
// //         clientes.forEach(cliente => {

// //             const opcion = document.createElement("option");

// //             opcion.value = cliente.id;
// //             opcion.textContent = nombreCliente(cliente);

// //             selectorCliente.appendChild(opcion);
// //         });

// //         // El backend asigna automáticamente el empleado
// //         // autenticado. No enviamos un id_empleado manual.
// //         selectorEmpleado.innerHTML =
// //             '<option value="">Asignado al usuario autenticado</option>';

// //         selectorEmpleado.disabled = true;
// //     }

// //     // ==========================================
// //     // FORMULARIO DE NUEVA RENTA
// //     // ==========================================

// //     function actualizarResumenRenta() {

// //         const idVehiculo = Number(selectorVehiculoRenta.value);
// //         const habilitacion = obtenerHabilitacion(idVehiculo);

// //         const duracion = calcularDuracion(
// //             fechaInicio.value,
// //             fechaFin.value
// //         );

// //         const tarifa = habilitacion
// //             ? Number(habilitacion.tarifaDiaria)
// //             : 0;

// //         const total = duracion && tarifa
// //             ? Math.round((duracion * tarifa + Number.EPSILON) * 100) / 100
// //             : 0;

// //         document.getElementById("renta-duracion").textContent =
// //             duracion ? `${duracion.toFixed(2)} día(s)` : "—";

// //         document.getElementById("renta-tarifa-resumen").textContent =
// //             formatoMoneda(tarifa);

// //         document.getElementById("renta-total-resumen").textContent =
// //             formatoMoneda(total);

// //         document.getElementById("informacion-vehiculo-renta").textContent =
// //             habilitacion
// //                 ? `Categoría: ${habilitacion.categoria}. Tarifa diaria: ${formatoMoneda(tarifa)}.`
// //                 : "Selecciona un vehículo habilitado para consultar su tarifa.";

// //         return { duracion, tarifa, total };
// //     }

// //     function abrirNuevaRenta() {

// //         formularioRenta.reset();

// //         cargarClientesYEmpleados();
// //         actualizarSelectorVehiculosRenta();

// //         const ahora = obtenerFechaLocal();

// //         fechaInicio.min = ahora;
// //         fechaInicio.value = ahora;

// //         const manana = new Date();
// //         manana.setDate(manana.getDate() + 1);

// //         fechaFin.min = obtenerFechaLocal(manana);
// //         fechaFin.value = obtenerFechaLocal(manana);

// //         actualizarResumenRenta();

// //         abrirModal(modalNuevaRenta);
// //     }

// //     async function registrarRenta(evento) {

// //         evento.preventDefault();

// //         const idCliente = Number(selectorCliente.value);
// //         const idVehiculo = Number(selectorVehiculoRenta.value);

// //         const inicio = fechaInicio.value;
// //         const fin = fechaFin.value;

// //         const cliente = obtenerCliente(idCliente);
// //         const vehiculo = obtenerVehiculo(idVehiculo);
// //         const habilitacion = obtenerHabilitacion(idVehiculo);

// //         if (!cliente || !vehiculo || !habilitacion) {
// //             mostrarMensaje("Verifica que los datos seleccionados sean válidos.");
// //             return;
// //         }

// //         if (!inicio || !fin) {
// //             mostrarMensaje("Debes indicar las fechas de inicio y devolución.");
// //             return;
// //         }

// //         const duracion = calcularDuracion(inicio, fin);

// //         if (!duracion) {
// //             mostrarMensaje("La fecha de devolución debe ser posterior al inicio.");
// //             return;
// //         }

// //         if (new Date(inicio).getTime() < Date.now()) {
// //             mostrarMensaje("La fecha de inicio no puede estar en el pasado.");
// //             return;
// //         }

// //         if (existeCruce(idVehiculo, inicio, fin)) {
// //             mostrarMensaje(
// //                 "El vehículo ya tiene una reservación o renta activa durante ese periodo."
// //             );
// //             return;
// //         }

// //         if (
// //             ["Vendido", "Mantenimiento", "Fuera de servicio"]
// //                 .includes(vehiculo.estado)
// //         ) {
// //             mostrarMensaje("El vehículo no se encuentra disponible para rentarse.");
// //             return;
// //         }

// //         try {

// //             await registrarRentaAPI({
// //                 idCliente,
// //                 idVehiculo,
// //                 fechaHoraInicio: inicio,
// //                 fechaHoraDevPrevista: fin
// //             });

// //             await recargarDatos();

// //             cerrarModal(modalNuevaRenta);

// //             mostrarMensaje("La reservación se registró correctamente.");

// //         } catch (error) {

// //             console.error("Error al registrar renta:", error);

// //             mostrarMensaje(
// //                 error.message || "No fue posible registrar la reservación."
// //             );
// //         }
// //     }

// //     // ==========================================
// //     // TABLA E HISTORIAL DE RENTAS
// //     // ==========================================

// //     function renderizarRentas() {

// //         const texto = buscador.value.trim().toLowerCase();
// //         const estado = filtroEstado.value;

// //         const rentasFiltradas = rentas.filter(renta => {

// //             const cliente = obtenerCliente(renta.idCliente);
// //             const vehiculo = obtenerVehiculo(renta.idVehiculo);

// //             const contenido = [
// //                 renta.id,
// //                 nombreCliente(cliente),
// //                 obtenerNombreVehiculo(vehiculo)
// //             ].join(" ").toLowerCase();

// //             const coincideTexto = contenido.includes(texto);
// //             const coincideEstado = !estado || renta.estado === estado;

// //             return coincideTexto && coincideEstado;
// //         });

// //         cuerpoRentas.innerHTML = "";

// //         document.getElementById("vacio-tabla-rentas").hidden = rentasFiltradas.length > 0;

// //         rentasFiltradas.forEach(renta => {

// //             const cliente = obtenerCliente(renta.idCliente);
// //             const vehiculo = obtenerVehiculo(renta.idVehiculo);

// //             const fila = document.createElement("tr");

// //             fila.innerHTML = `
// //                 <td>
// //                     <div class="dato-principal-renta">
// //                         <strong>${generarFolio("REN", renta.id)}</strong>
// //                         <span>${formatearFecha(obtenerFechaInicioReal(renta))}</span>
// //                     </div>
// //                 </td>

// //                 <td>${escaparHTML(nombreCliente(cliente))}</td>

// //                 <td>
// //                     <div class="dato-principal-renta">
// //                         <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
// //                         <span>${escaparHTML(vehiculo?.placas || "Sin placas")}</span>
// //                     </div>
// //                 </td>

// //                 <td>
// //                     <div class="dato-principal-renta">
// //                         <strong>${formatearFecha(renta.fechaHoraInicio)}</strong>
// //                         <span>Hasta ${formatearFecha(renta.fechaHoraDevPrevista)}</span>
// //                     </div>
// //                 </td>

// //                 <td>
// //                     <strong>${formatoMoneda(renta.importeTotal)}</strong>
// //                 </td>

// //                 <td>
// //                     <span class="estado-renta ${obtenerClaseEstado(renta.estado)}">
// //                         ${escaparHTML(renta.estado)}
// //                     </span>
// //                 </td>

// //                 <td>
// //                     <div class="acciones-renta">

// //                         <button class="btn-icono-renta"
// //                                 data-accion="detalle"
// //                                 data-id="${renta.id}"
// //                                 title="Consultar renta">
// //                             <i class="bi bi-eye"></i>
// //                         </button>

// //                         ${renta.estado === "Reservada" ? `
// //                             <button class="btn-icono-renta"
// //                                     data-accion="entrega"
// //                                     data-id="${renta.id}"
// //                                     title="Registrar entrega">
// //                                 <i class="bi bi-box-arrow-up-right"></i>
// //                             </button>

// //                             <button class="btn-icono-renta"
// //                                     data-accion="cancelar"
// //                                     data-id="${renta.id}"
// //                                     title="Cancelar reservación">
// //                                 <i class="bi bi-x-circle"></i>
// //                             </button>
// //                         ` : ""}

// //                         ${renta.estado === "Activa" ? `
// //                             <button class="btn-icono-renta"
// //                                     data-accion="devolucion"
// //                                     data-id="${renta.id}"
// //                                     title="Registrar devolución">
// //                                 <i class="bi bi-box-arrow-in-left"></i>
// //                             </button>
// //                         ` : ""}

// //                     </div>
// //                 </td>
// //             `;

// //             cuerpoRentas.appendChild(fila);
// //         });
// //     }

// //     function actualizarIndicadores() {

// //         const total = rentas.length;

// //         const ingresos = rentas
// //             .filter(r => r.estado === "Finalizada")
// //             .reduce(
// //                 (suma, renta) => suma + Number(renta.importeTotal || 0),
// //                 0
// //             );

// //         const activas = rentas.filter(
// //             r => r.estado === "Activa"
// //         ).length;

// //         const reservadas = rentas.filter(
// //             r => r.estado === "Reservada"
// //         ).length;

// //         document.getElementById("total-rentas").textContent = total;

// //         document.getElementById("ingresos-rentas").textContent =
// //             formatoMoneda(ingresos);

// //         document.getElementById("vehiculos-rentados").textContent = activas;

// //         document.getElementById("rentas-reservadas").textContent = reservadas;
// //     }

// //     // ==========================================
// //     // DETALLE DE RENTA
// //     // ==========================================

// //     function abrirDetalleRenta(id) {

// //         const renta = obtenerRenta(id);

// //         if (!renta) return;

// //         rentaSeleccionadaId = renta.id;

// //         const cliente = obtenerCliente(renta.idCliente);
// //         const empleado = obtenerEmpleado(renta.idEmpleado);
// //         const vehiculo = obtenerVehiculo(renta.idVehiculo);

// //         document.getElementById("detalle-renta-titulo").textContent =
// //             `Renta ${generarFolio("REN", renta.id)}`;

// //         document.getElementById("detalle-renta-subtitulo").textContent =
// //             `Estado: ${renta.estado}`;

// //         document.getElementById("detalle-renta-contenido").innerHTML = `
// //             <div class="detalle-renta-grid">

// //                 <div class="detalle-renta-item">
// //                     <span>Cliente</span>
// //                     <strong>${escaparHTML(nombreCliente(cliente))}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Empleado responsable</span>
// //                     <strong>${escaparHTML(nombreEmpleado(empleado))}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Vehículo</span>
// //                     <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Placas</span>
// //                     <strong>${escaparHTML(vehiculo?.placas || "Sin placas")}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Fecha de inicio</span>
// //                     <strong>${formatearFecha(renta.fechaHoraInicio)}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Devolución prevista</span>
// //                     <strong>${formatearFecha(renta.fechaHoraDevPrevista)}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Devolución real</span>
// //                     <strong>${formatearFecha(renta.fechaHoraDevReal)}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Tarifa diaria aplicada</span>
// //                     <strong>${formatoMoneda(renta.tarifaAplicada)}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Importe total</span>
// //                     <strong>${formatoMoneda(renta.importeTotal)}</strong>
// //                 </div>

// //                 <div class="detalle-renta-item">
// //                     <span>Estado</span>
// //                     <strong>${escaparHTML(renta.estado)}</strong>
// //                 </div>

// //             </div>
// //         `;

// //         renderizarInspecciones(renta);

// //         const acciones = document.getElementById("acciones-detalle-renta");

// //         acciones.innerHTML = `
// //             <button type="button" class="btn-cancelar-rentas"
// //                     data-cerrar-modal="modal-detalle-renta">
// //                 Cerrar
// //             </button>
// //         `;

// //         if (renta.estado === "Reservada") {
// //             acciones.innerHTML += `
// //                 <button type="button" class="btn-guardar-rentas"
// //                         data-accion="entrega-detalle" data-id="${renta.id}">
// //                     Registrar entrega
// //                 </button>
// //             `;
// //         }

// //         if (renta.estado === "Activa") {
// //             acciones.innerHTML += `
// //                 <button type="button" class="btn-guardar-rentas"
// //                         data-accion="devolucion-detalle" data-id="${renta.id}">
// //                     Registrar devolución
// //                 </button>
// //             `;
// //         }

// //         abrirModal(modalDetalle);
// //     }

// //     // ==========================================
// //     // INSPECCIONES
// //     // ==========================================

// //     function renderizarInspecciones(renta) {

// //         const contenedor = document.getElementById("lista-inspecciones-renta");

// //         if (!renta.inspecciones || renta.inspecciones.length === 0) {
// //             contenedor.innerHTML = `
// //                 <div class="inspeccion-renta-vacia">
// //                     Todavía no hay inspecciones registradas.
// //                 </div>
// //             `;
// //             return;
// //         }

// //         contenedor.innerHTML = renta.inspecciones.map(inspeccion => `
// //             <div class="inspeccion-renta-item">
// //                 <div>
// //                     <strong>Inspección de ${escaparHTML(inspeccion.tipo)}</strong>
// //                     <span>${formatearFecha(inspeccion.fechaHora)}</span>
// //                     <br>
// //                     <span>
// //                         Kilometraje: ${Number(inspeccion.kilometraje).toLocaleString("es-MX")} km
// //                         · Combustible: ${inspeccion.nivelCombustible}%
// //                     </span>
// //                     ${inspeccion.observaciones ? `
// //                         <br><span>${escaparHTML(inspeccion.observaciones)}</span>
// //                     ` : ""}
// //                 </div>
// //             </div>
// //         `).join("");
// //     }

// //     function abrirInspeccion(id, tipo) {

// //         const renta = obtenerRenta(id);

// //         if (!renta) return;

// //         if (tipo === "Entrega" && renta.estado !== "Reservada") {
// //             mostrarMensaje("Esta renta no se encuentra en estado Reservada.");
// //             return;
// //         }

// //         if (tipo === "Devolución" && renta.estado !== "Activa") {
// //             mostrarMensaje("Esta renta no se encuentra activa.");
// //             return;
// //         }

// //         const yaExiste = renta.inspecciones.some(
// //             inspeccion => inspeccion.tipo === tipo
// //         );

// //         if (yaExiste) {
// //             mostrarMensaje(
// //                 `Ya existe una inspección de ${tipo.toLowerCase()} para esta renta.`
// //             );
// //             return;
// //         }

// //         rentaSeleccionadaId = renta.id;
// //         tipoInspeccionActual = tipo;

// //         document.getElementById("titulo-inspeccion-renta").textContent =
// //             `Inspección de ${tipo.toLowerCase()}`;

// //         formularioInspeccion.reset();

// //         abrirModal(modalInspeccion);
// //     }

// //     async function guardarInspeccion(evento) {
// //         evento.preventDefault();

// //         const renta = obtenerRenta(rentaSeleccionadaId);

// //         if (!renta) return;

// //         const kilometraje = Number(document.getElementById("inspeccion-kilometraje").value);
// //         const nivelCombustible = Number(document.getElementById("inspeccion-combustible").value);
// //         const observaciones =document.getElementById("inspeccion-observaciones").value.trim();

// //         if(!Number.isInteger(kilometraje) || kilometraje < 0) {
// //             mostrarMensaje("El kilometraje debe ser un entero igual o mayor a cero.");
// //             return;
// //         }

// //         if(!Number.isInteger(nivelCombustible) || nivelCombustible < 0 || nivelCombustible > 100) {
// //             mostrarMensaje("El nivel de combustible debe estar entre 0 y 100.");
// //             return;
// //         }

// //         if(renta.inspecciones.some(i => i.tipo === tipoInspeccionActual)) {
// //             mostrarMensaje("Esta inspección ya fue registrada.");
// //             return;
// //         }

// //         try {
// //             // Primero se persiste la inspección.
// //             await registrarInspeccionAPI(renta.id, {
// //                 tipo: tipoInspeccionActual,
// //                 kilometraje,
// //                 nivelCombustible,
// //                 observaciones
// //             });

// //             cerrarModal(modalInspeccion);

// //             await recargarDatos();

// //             if (!modalDetalle.hidden) {
// //                 abrirDetalleRenta(renta.id);
// //             }

// //             mostrarMensaje(`Inspección de ${tipoInspeccionActual.toLowerCase()} registrada correctamente.`);

// //         } catch (error) {
// //             console.error("Error al registrar inspección:", error);
// //             await recargarDatos();
// //             mostrarMensaje(error.message || "No fue posible completar el proceso de inspección.");
// //         }
// //     }

// //     // ==========================================
// //     // CANCELAR RESERVACIÓN
// //     // ==========================================

// //     async function cancelarRenta(id) {

// //         const renta = obtenerRenta(id);

// //         if (!renta || renta.estado !== "Reservada") {
// //             mostrarMensaje("Solo puedes cancelar rentas reservadas.");
// //             return;
// //         }

// //         const confirmar = confirm(
// //             "¿Estás seguro de cancelar esta reservación?"
// //         );

// //         if (!confirmar) return;

// //         try {

// //             await cancelarRentaAPI(id);

// //             await recargarDatos();

// //             if (!modalDetalle.hidden) {
// //                 cerrarModal(modalDetalle);
// //             }

// //             mostrarMensaje("La reservación fue cancelada correctamente.");

// //         } catch (error) {

// //             console.error("Error al cancelar renta:", error);

// //             mostrarMensaje(
// //                 error.message || "No fue posible cancelar la reservación."
// //             );
// //         }
// //     }

// //     // ==========================================
// //     // API COMPARTIDA CON INSPECCIONES
// //     // ==========================================

// //     // IMPORTANTE:
// //     // Estas dos consultas ahora son asíncronas porque
// //     // los datos proceden del backend.

    
// // datos.registrar("obtenerInspeccionesRenta", async function() {

// //     return rentas.flatMap(renta => {

// //         const cliente = obtenerCliente(renta.idCliente);
// //         const vehiculo = obtenerVehiculo(renta.idVehiculo);

// //         return (renta.inspecciones || []).map(inspeccion => ({

// //             idInspeccion: inspeccion.id,

// //             folioInspeccion:
// //                 generarFolio("INS", inspeccion.id),

// //             idRenta: renta.id,

// //             folioRenta:
// //                 generarFolio("REN", renta.id),

// //             idCliente: renta.idCliente,
// //             nombreCliente: nombreCliente(cliente),

// //             idVehiculo: renta.idVehiculo,
// //             nombreVehiculo: obtenerNombreVehiculo(vehiculo),
// //             placas: vehiculo?.placas || "",

// //             tipo: inspeccion.tipo,
// //             fechaHora: inspeccion.fechaHora,
// //             kilometraje: inspeccion.kilometraje,
// //             nivelCombustible: inspeccion.nivelCombustible,
// //             observaciones: inspeccion.observaciones || "",

// //             estadoRenta: renta.estado,

// //             fechaHoraInicio: renta.fechaHoraInicio,
// //             fechaHoraDevPrevista: renta.fechaHoraDevPrevista,
// //             fechaHoraDevReal: renta.fechaHoraDevReal
// //         }));
// //     });
// // });

// // datos.registrar("obtenerRentasParaInspecciones", async function() {

// //     return rentas.map(renta => {

// //         const cliente = obtenerCliente(renta.idCliente);
// //         const vehiculo = obtenerVehiculo(renta.idVehiculo);

// //         return {

// //             id: renta.id,

// //             folioRenta:
// //                 generarFolio("REN", renta.id),

// //             idCliente: renta.idCliente,
// //             nombreCliente: nombreCliente(cliente),

// //             idVehiculo: renta.idVehiculo,
// //             nombreVehiculo: obtenerNombreVehiculo(vehiculo),
// //             placas: vehiculo?.placas || "",

// //             estado: renta.estado,

// //             fechaHoraInicio: renta.fechaHoraInicio,
// //             fechaHoraDevPrevista: renta.fechaHoraDevPrevista,
// //             fechaHoraDevReal: renta.fechaHoraDevReal,

// //             inspecciones: (renta.inspecciones || []).map(
// //                 inspeccion => ({ ...inspeccion })
// //             )
// //         };
// //     });
// // });


// //     datos.registrar("iniciarInspeccionRenta", function(id, tipo) {

// //         const renta = obtenerRenta(id);

// //         if (!renta) {
// //             mostrarMensaje("No se encontró la renta seleccionada.");
// //             return false;
// //         }

// //         if (tipo !== "Entrega" && tipo !== "Devolución") {
// //             mostrarMensaje("El tipo de inspección no es válido.");
// //             return false;
// //         }

// //         if (tipo === "Entrega" && renta.estado !== "Reservada") {
// //             mostrarMensaje("La renta ya no se encuentra reservada.");
// //             return false;
// //         }

// //         if (tipo === "Devolución" && renta.estado !== "Activa") {
// //             mostrarMensaje("La renta no se encuentra activa.");
// //             return false;
// //         }

// //         const yaExiste = renta.inspecciones.some(
// //             inspeccion => inspeccion.tipo === tipo
// //         );

// //         if (yaExiste) {
// //             mostrarMensaje("Esta inspección ya fue registrada.");
// //             return false;
// //         }

// //         abrirInspeccion(id, tipo);

// //         return true;
// //     });

// //     // ==========================================
// //     // EVENTOS
// //     // ==========================================

// //     document.getElementById("btn-habilitar-vehiculo")
// //         .addEventListener("click", () => {

// //             formularioHabilitar.reset();
// //             actualizarSelectorVehiculosHabilitar();
// //             abrirModal(modalHabilitar);
// //         });

// //     document.getElementById("btn-nueva-renta")
// //         .addEventListener("click", abrirNuevaRenta);

// //     formularioHabilitar.addEventListener("submit", async evento => {

// //         evento.preventDefault();

// //         const idVehiculo = Number(selectorVehiculoHabilitar.value);
// //         const categoria = document.getElementById("categoria-renta").value;
// //         const tarifa = Number(
// //             document.getElementById("tarifa-diaria-renta").value
// //         );

// //         if (
// //             !idVehiculo ||
// //             !categoria ||
// //             !Number.isFinite(tarifa) ||
// //             tarifa <= 0
// //         ) {
// //             mostrarMensaje("Completa todos los campos correctamente.");
// //             return;
// //         }

// //         await habilitarVehiculo(idVehiculo, categoria, tarifa);
// //     });

// //     formularioRenta.addEventListener("submit", registrarRenta);
// //     formularioInspeccion.addEventListener("submit", guardarInspeccion);

// //     [
// //         selectorVehiculoRenta,
// //         fechaInicio,
// //         fechaFin
// //     ].forEach(elemento => {
// //         elemento.addEventListener("change", actualizarResumenRenta);
// //     });

// //     fechaInicio.addEventListener("change", () => {
// //         fechaFin.min = fechaInicio.value;
// //         actualizarResumenRenta();
// //     });

// //     buscador.addEventListener("input", renderizarRentas);
// //     filtroEstado.addEventListener("change", renderizarRentas);

// //     // Delegación de eventos para las tablas y acciones dinámicas.
// //     document.addEventListener("click", evento => {

// //         const botonCerrar = evento.target.closest("[data-cerrar-modal]");

// //         if (botonCerrar) {

// //             const modal = document.getElementById(
// //                 botonCerrar.dataset.cerrarModal
// //             );

// //             if (modal) cerrarModal(modal);

// //             return;
// //         }

// //         const boton = evento.target.closest("[data-accion]");

// //         if (!boton) return;

// //         const accion = boton.dataset.accion;
// //         const id = Number(boton.dataset.id);

// //         if (accion === "retirar") retirarVehiculo(id);
// //         if (accion === "detalle") abrirDetalleRenta(id);
// //         if (accion === "cancelar") cancelarRenta(id);
// //         if (accion === "entrega") abrirInspeccion(id, "Entrega");
// //         if (accion === "devolucion") abrirInspeccion(id, "Devolución");

// //         if (accion === "entrega-detalle") {
// //             cerrarModal(modalDetalle);
// //             abrirInspeccion(id, "Entrega");
// //         }

// //         if (accion === "devolucion-detalle") {
// //             cerrarModal(modalDetalle);
// //             abrirInspeccion(id, "Devolución");
// //         }
// //     });

// //     // Cerrar modal al hacer clic en el fondo.
// //     [
// //         modalHabilitar,
// //         modalNuevaRenta,
// //         modalDetalle,
// //         modalInspeccion
// //     ].forEach(modal => {

// //         modal.addEventListener("click", evento => {

// //             if (evento.target === modal) {
// //                 cerrarModal(modal);
// //             }
// //         });
// //     });

// //     // Mantener sincronizados los datos cuando cambian otros módulos.
// //     document.addEventListener("vehiculos:actualizados", async () => {

// //         try {
// //             vehiculos = await obtenerVehiculosAPI();

// //             vehiculosHabilitados = vehiculos
// //                 .filter(vehiculo => vehiculo.habilitadoRenta)
// //                 .map(vehiculo => ({
// //                     idVehiculo: Number(vehiculo.id),
// //                     categoria: vehiculo.categoriaRenta,
// //                     tarifaDiaria: Number(vehiculo.tarifaDiaria)
// //                 }));

// //             renderizarVehiculosHabilitados();
// //             renderizarRentas();

// //         } catch (error) {
// //             console.error("Error al actualizar vehículos:", error);
// //         }
// //     });

// //     document.addEventListener("clientes:actualizados", async () => {

// //         try {
// //             clientes = await obtenerClientesAPI();
// //             cargarClientesYEmpleados();
// //             renderizarRentas();
// //         } catch (error) {
// //             console.error("Error al actualizar clientes:", error);
// //         }
// //     });

// //     document.addEventListener("empleados:actualizados", async () => {

// //         try {
// //             empleados = await obtenerEmpleadosAPI();
// //             cargarClientesYEmpleados();
// //             renderizarRentas();
// //         } catch (error) {
// //             console.error("Error al actualizar empleados:", error);
// //         }
// //     });

// //     cargarDatosIniciales();
// // }

// // window.inicializarModuloRentas = inicializarModuloRentas;

// import {
//     obtenerRentasAPI,
//     registrarRentaAPI,
//     cancelarRentaAPI
// } from "../servicios/rentas.service.js";

// import {
//     obtenerVehiculosAPI,
//     habilitarVehiculoRentaAPI,
//     deshabilitarVehiculoRentaAPI
// } from "../servicios/vehiculos.service.js";

// import { obtenerClientesAPI } from "../servicios/clientes.service.js";
// import { obtenerEmpleadosAPI } from "../servicios/empleados.service.js";

// import {
//     obtenerInspeccionesRentaAPI,
//     registrarInspeccionAPI
// } from "../servicios/inspecciones.service.js";

// let rentasInicializado = false;

// async function inicializarModuloRentas() {
//     if (rentasInicializado) return;

//     const datos = window.AutomeriDatos;
//     const utilidades = window.AutomeriUtilidades;

//     if (!datos || typeof datos.registrar !== "function") {
//         console.error("AutomeriDatos no está disponible.");
//         return;
//     }

//     if(!utilidades || typeof utilidades.escaparHTML !== "function" || typeof utilidades.formatoMoneda !== "function" ||
//         typeof utilidades.obtenerFechaLocal !== "function" ||
//         typeof utilidades.formatearFechaHora !== "function"
//     ) {
//         console.error("AutomeriUtilidades no está disponible o está incompleto.");
//         return;
//     }

//     rentasInicializado = true;

//     // ==========================================
//     // REFERENCIAS AL DOM
//     // ==========================================

//     const cuerpoVehiculos = document.getElementById("cuerpo-vehiculos-renta");
//     const cuerpoRentas = document.getElementById("cuerpo-tabla-rentas");

//     const modalHabilitar = document.getElementById("modal-habilitar-renta");
//     const modalNuevaRenta = document.getElementById("modal-nueva-renta");
//     const modalDetalle = document.getElementById("modal-detalle-renta");
//     const modalInspeccion = document.getElementById("modal-inspeccion-renta");

//     const formularioHabilitar = document.getElementById("formulario-habilitar-renta");
//     const formularioRenta = document.getElementById("formulario-nueva-renta");
//     const formularioInspeccion = document.getElementById("formulario-inspeccion-renta");

//     const selectorVehiculoHabilitar = document.getElementById("vehiculo-habilitar");
//     const selectorVehiculoRenta = document.getElementById("renta-vehiculo");
//     const selectorCliente = document.getElementById("renta-cliente");
//     const selectorEmpleado = document.getElementById("renta-empleado");

//     const fechaInicio = document.getElementById("renta-fecha-inicio");
//     const fechaFin = document.getElementById("renta-fecha-fin");

//     const buscador = document.getElementById("buscar-renta");
//     const filtroEstado = document.getElementById("filtro-estado-renta");

//     // ==========================================
//     // ESTADO DEL MÓDULO
//     // ==========================================

//     let vehiculos = [];
//     let clientes = [];
//     let empleados = [];

//     let vehiculosHabilitados = [];
//     let rentas = [];

//     let rentaSeleccionadaId = null;
//     let tipoInspeccionActual = null;

//     let inicializado = false;

//     // ==========================================
//     // UTILIDADES
//     // ==========================================

//     const {
//         escaparHTML,
//         formatoMoneda,
//         obtenerFechaLocal,
//         formatearFechaHora: formatearFecha
//     } = utilidades;

//     function abrirModal(modal) {
//         modal.hidden = false;
//     }

//     function cerrarModal(modal) {
//         modal.hidden = true;
//     }

//     function mostrarMensaje(mensaje) {
//         alert(mensaje);
//     }

//     function obtenerVehiculo(id) {
//         return vehiculos.find(v => Number(v.id) === Number(id));
//     }

//     function obtenerCliente(id) {
//         return clientes.find(c => Number(c.id) === Number(id));
//     }

//     function obtenerEmpleado(id) {
//         return empleados.find(e => Number(e.id) === Number(id));
//     }

//     function obtenerHabilitacion(idVehiculo) {
//         return vehiculosHabilitados.find(
//             v => Number(v.idVehiculo) === Number(idVehiculo)
//         );
//     }

//     function obtenerRenta(id) {
//         return rentas.find(r => Number(r.id) === Number(id));
//     }

//     function nombreCliente(cliente) {
//         if (!cliente) return "Cliente no disponible";

//         return [
//             cliente.nombre,
//             cliente.apellido_paterno,
//             cliente.apellido_materno
//         ].filter(Boolean).join(" ") || "Cliente sin nombre";
//     }

//     function nombreEmpleado(empleado) {
//         if (!empleado) return "Empleado no disponible";

//         return [
//             empleado.nombre,
//             empleado.apellidoPaterno,
//             empleado.apellidoMaterno
//         ].filter(Boolean).join(" ");
//     }

//     function obtenerNombreVehiculo(vehiculo) {
//         if (!vehiculo) return "Vehículo no disponible";

//         return [
//             vehiculo.nombre,
//             vehiculo.version
//         ].filter(Boolean).join(" ");
//     }

//     function obtenerClaseEstado(estado) {
//         return String(estado || "").toLowerCase();
//     }

//     function generarFolio(prefijo, id) {
//         return `${prefijo}-${String(id).padStart(4, "0")}`;
//     }

//     function obtenerFechaInicioReal(renta) {
//     const inspeccionEntrega = (renta.inspecciones || []).find(
//         inspeccion => inspeccion.tipo === "Entrega"
//     );

//     return inspeccionEntrega?.fechaHora || renta.fechaHoraInicio;
// }

//     function emitirActualizaciones() {
//         document.dispatchEvent(new CustomEvent("rentas:actualizadas"));
//         document.dispatchEvent(new CustomEvent("inspecciones:actualizadas"));
//     }

//     // ==========================================
//     // CARGA DE DATOS DESDE LA API
//     // ==========================================

//     async function cargarDatosIniciales() {

//         try {

//             const resultados = await Promise.allSettled([
//                 obtenerRentasAPI(),
//                 obtenerVehiculosAPI(),
//                 obtenerClientesAPI(),
//                 obtenerEmpleadosAPI()
//             ]);

//             // Rentas, vehículos y clientes son indispensables.
//             const erroresPrincipales = resultados.slice(0, 3)
//                 .filter(resultado => resultado.status === "rejected");

//             if (erroresPrincipales.length > 0) {
//                 throw erroresPrincipales[0].reason;
//             }

//             rentas = resultados[0].value;
//             vehiculos = resultados[1].value;
//             clientes = resultados[2].value;

//             // La consulta de empleados puede estar restringida
//             // por permisos. Si falla, el módulo sigue funcionando.
//             empleados = resultados[3].status === "fulfilled"
//                 ? resultados[3].value
//                 : [];

//             // Los vehículos habilitados para renta vienen
//             // incluidos en la consulta general de vehículos.
//             vehiculosHabilitados = vehiculos
//                 .filter(vehiculo => vehiculo.habilitadoRenta)
//                 .map(vehiculo => ({
//                     idVehiculo: Number(vehiculo.id),
//                     categoria: vehiculo.categoriaRenta,
//                     tarifaDiaria: Number(vehiculo.tarifaDiaria)
//                 }));

//             // El backend no tiene un endpoint global de inspecciones.
//             // Consultamos las inspecciones de cada renta.
//             const resultadosInspecciones = await Promise.allSettled(
//                 rentas.map(renta =>
//                     obtenerInspeccionesRentaAPI(renta.id)
//                 )
//             );

//             rentas.forEach((renta, indice) => {

//                 const resultado = resultadosInspecciones[indice];

//                 renta.inspecciones = resultado.status === "fulfilled"
//                     ? resultado.value
//                     : [];
//             });

//             cargarClientesYEmpleados();

//             renderizarVehiculosHabilitados();
//             renderizarRentas();
//             actualizarIndicadores();

//             emitirActualizaciones();

//             console.log("Módulo Rentas conectado correctamente con la API.");

//         } catch (error) {

//             console.error("Error al cargar los datos de Rentas:", error);

//             mostrarMensaje(
//                 error.message || "No fue posible cargar los datos de Rentas."
//             );
//         }
//     }

//     async function recargarDatos() {
//         await cargarDatosIniciales();
//     }

//     // ==========================================
//     // DISPONIBILIDAD POR FECHAS
//     // ==========================================

//     function existeCruce(idVehiculo, inicio, fin, excluirId = null) {

//         const nuevaInicio = new Date(inicio).getTime();
//         const nuevaFin = new Date(fin).getTime();

//         return rentas.some(renta => {

//             if (Number(renta.idVehiculo) !== Number(idVehiculo)) {
//                 return false;
//             }

//             if (Number(renta.id) === Number(excluirId)) {
//                 return false;
//             }

//             if (!["Reservada", "Activa"].includes(renta.estado)) {
//                 return false;
//             }

//             const inicioExistente = new Date(renta.fechaHoraInicio).getTime();
//             const finExistente = new Date(renta.fechaHoraDevPrevista).getTime();

//             // Intervalos [inicio, fin).
//             return nuevaInicio < finExistente &&
//                 nuevaFin > inicioExistente;
//         });
//     }

//     function calcularDuracion(inicio, fin) {

//         if (!inicio || !fin) return null;

//         const diferencia =
//             new Date(fin).getTime() - new Date(inicio).getTime();

//         if (!Number.isFinite(diferencia) || diferencia <= 0) {
//             return null;
//         }

//         return diferencia / (1000 * 60 * 60 * 24);
//     }

//     // ==========================================
//     // VEHÍCULOS HABILITADOS
//     // ==========================================

//     // La clase .estado-vacio-rentas define su propio "display", que anula el
//     // atributo hidden; por eso se controla también con style.display.
//     function mostrarEstadoVacio(id, mostrar) {

//         const elemento = document.getElementById(id);

//         if (!elemento) return;

//         elemento.hidden = !mostrar;
//         elemento.style.display = mostrar ? "" : "none";
//     }

//     function renderizarVehiculosHabilitados() {

//         cuerpoVehiculos.innerHTML = "";

//         mostrarEstadoVacio(
//             "vacio-vehiculos-renta",
//             vehiculosHabilitados.length === 0
//         );

//         vehiculosHabilitados.forEach(habilitacion => {

//             const vehiculo = obtenerVehiculo(habilitacion.idVehiculo);

//             if (!vehiculo) return;

//             const fila = document.createElement("tr");

//             fila.innerHTML = `
//                 <td>
//                     <div class="dato-principal-renta">
//                         <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
//                         <span>${escaparHTML(vehiculo.tipo || "")} · ${escaparHTML(vehiculo.anio || "")}</span>
//                     </div>
//                 </td>

//                 <td>${escaparHTML(habilitacion.categoria || "Sin categoría")}</td>

//                 <td>
//                     <strong>${formatoMoneda(habilitacion.tarifaDiaria)}</strong>
//                 </td>

//                 <td>
//                     <span class="estado-renta ${obtenerClaseEstado(vehiculo.estado)}">
//                         ${escaparHTML(vehiculo.estado)}
//                     </span>
//                 </td>

//                 <td>
//                     <div class="acciones-renta">
//                         <button class="btn-icono-renta"
//                                 data-accion="retirar"
//                                 data-id="${habilitacion.idVehiculo}"
//                                 title="Retirar de renta">
//                             <i class="bi bi-trash3"></i>
//                         </button>
//                     </div>
//                 </td>
//             `;

//             cuerpoVehiculos.appendChild(fila);
//         });

//         actualizarSelectorVehiculosHabilitar();
//         actualizarSelectorVehiculosRenta();
//     }

//     function actualizarSelectorVehiculosHabilitar() {

//         const habilitados = vehiculosHabilitados.map(
//             v => Number(v.idVehiculo)
//         );

//         const disponibles = vehiculos.filter(vehiculo =>
//             !habilitados.includes(Number(vehiculo.id)) &&
//             vehiculo.estado === "Disponible"
//         );

//         selectorVehiculoHabilitar.innerHTML =
//             '<option value="">Selecciona un vehículo</option>';

//         disponibles.forEach(vehiculo => {

//             const opcion = document.createElement("option");

//             opcion.value = vehiculo.id;

//             opcion.textContent =
//                 `${obtenerNombreVehiculo(vehiculo)} · ${vehiculo.placas || "Sin placas"}`;

//             selectorVehiculoHabilitar.appendChild(opcion);
//         });
//     }

//     function actualizarSelectorVehiculosRenta() {
//         const valorAnterior = selectorVehiculoRenta.value;

//         selectorVehiculoRenta.innerHTML = '<option value="">Selecciona un vehículo</option>';

//         vehiculosHabilitados.forEach(habilitacion => {

//             const vehiculo = obtenerVehiculo(habilitacion.idVehiculo);

//             if (!vehiculo) return;

//             if (
//                 ["Vendido", "Mantenimiento", "Fuera de servicio"]
//                     .includes(vehiculo.estado)
//             ) {
//                 return;
//             }

//             const opcion = document.createElement("option");

//             opcion.value = vehiculo.id;

//             opcion.textContent =
//                 `${obtenerNombreVehiculo(vehiculo)} · ${formatoMoneda(habilitacion.tarifaDiaria)}/día`;

//             selectorVehiculoRenta.appendChild(opcion);
//         });

//         if (valorAnterior) {
//             selectorVehiculoRenta.value = valorAnterior;
//         }

//         actualizarResumenRenta();
//     }

//     async function habilitarVehiculo(idVehiculo, categoria, tarifaDiaria) {

//         const vehiculo = obtenerVehiculo(idVehiculo);

//         if (!vehiculo) {
//             mostrarMensaje("No se encontró el vehículo seleccionado.");
//             return;
//         }

//         if (vehiculo.estado !== "Disponible") {
//             mostrarMensaje("Solo puedes habilitar vehículos disponibles.");
//             return;
//         }

//         if (obtenerHabilitacion(idVehiculo)) {
//             mostrarMensaje("Este vehículo ya está habilitado para renta.");
//             return;
//         }

//         if (!Number.isFinite(tarifaDiaria) || tarifaDiaria <= 0) {
//             mostrarMensaje("La tarifa diaria debe ser mayor que cero.");
//             return;
//         }

//         try {

//             await habilitarVehiculoRentaAPI(
//                 idVehiculo,
//                 { categoria, tarifaDiaria }
//             );

//             await recargarDatos();

//             cerrarModal(modalHabilitar);

//             mostrarMensaje("Vehículo habilitado para renta correctamente.");

//         } catch (error) {

//             console.error("Error al habilitar vehículo:", error);

//             mostrarMensaje(
//                 error.message || "No fue posible habilitar el vehículo."
//             );
//         }
//     }

//     async function retirarVehiculo(idVehiculo) {

//         const tieneRentaPendiente = rentas.some(renta =>
//             Number(renta.idVehiculo) === Number(idVehiculo) &&
//             ["Reservada", "Activa"].includes(renta.estado)
//         );

//         if (tieneRentaPendiente) {
//             mostrarMensaje(
//                 "No puedes retirar este vehículo porque tiene una renta reservada o activa."
//             );
//             return;
//         }

//         const confirmar = confirm(
//             "¿Deseas retirar este vehículo de la oferta de renta?"
//         );

//         if (!confirmar) return;

//         try {

//             await deshabilitarVehiculoRentaAPI(idVehiculo);

//             await recargarDatos();

//             mostrarMensaje("Se retiró el vehículo de la oferta de renta.");

//         } catch (error) {

//             console.error("Error al retirar vehículo:", error);

//             mostrarMensaje(
//                 error.message || "No fue posible retirar el vehículo."
//             );
//         }
//     }

//     // ==========================================
//     // CLIENTES Y EMPLEADOS
//     // ==========================================

//     function cargarClientesYEmpleados() {

//         selectorCliente.innerHTML =
//             '<option value="">Selecciona un cliente</option>';

//         // El servicio actual de clientes no proporciona
//         // un estado. Por eso no filtramos por estado aquí.
//         clientes.forEach(cliente => {

//             const opcion = document.createElement("option");

//             opcion.value = cliente.id;
//             opcion.textContent = nombreCliente(cliente);

//             selectorCliente.appendChild(opcion);
//         });

//         // El backend asigna automáticamente el empleado
//         // autenticado. No enviamos un id_empleado manual.
//         selectorEmpleado.innerHTML =
//             '<option value="">Asignado al usuario autenticado</option>';

//         selectorEmpleado.disabled = true;
//     }

//     // ==========================================
//     // FORMULARIO DE NUEVA RENTA
//     // ==========================================

//     function actualizarResumenRenta() {

//         const idVehiculo = Number(selectorVehiculoRenta.value);
//         const habilitacion = obtenerHabilitacion(idVehiculo);

//         const duracion = calcularDuracion(
//             fechaInicio.value,
//             fechaFin.value
//         );

//         const tarifa = habilitacion
//             ? Number(habilitacion.tarifaDiaria)
//             : 0;

//         const total = duracion && tarifa
//             ? Math.round((duracion * tarifa + Number.EPSILON) * 100) / 100
//             : 0;

//         document.getElementById("renta-duracion").textContent =
//             duracion ? `${duracion.toFixed(2)} día(s)` : "—";

//         document.getElementById("renta-tarifa-resumen").textContent =
//             formatoMoneda(tarifa);

//         document.getElementById("renta-total-resumen").textContent =
//             formatoMoneda(total);

//         document.getElementById("informacion-vehiculo-renta").textContent =
//             habilitacion
//                 ? `Categoría: ${habilitacion.categoria}. Tarifa diaria: ${formatoMoneda(tarifa)}.`
//                 : "Selecciona un vehículo habilitado para consultar su tarifa.";

//         return { duracion, tarifa, total };
//     }

//     function abrirNuevaRenta() {

//         formularioRenta.reset();

//         cargarClientesYEmpleados();
//         actualizarSelectorVehiculosRenta();

//         const ahora = obtenerFechaLocal();

//         fechaInicio.min = ahora;
//         fechaInicio.value = ahora;

//         const manana = new Date();
//         manana.setDate(manana.getDate() + 1);

//         fechaFin.min = obtenerFechaLocal(manana);
//         fechaFin.value = obtenerFechaLocal(manana);

//         actualizarResumenRenta();

//         abrirModal(modalNuevaRenta);
//     }

//     async function registrarRenta(evento) {

//         evento.preventDefault();

//         const idCliente = Number(selectorCliente.value);
//         const idVehiculo = Number(selectorVehiculoRenta.value);

//         const inicio = fechaInicio.value;
//         const fin = fechaFin.value;

//         const cliente = obtenerCliente(idCliente);
//         const vehiculo = obtenerVehiculo(idVehiculo);
//         const habilitacion = obtenerHabilitacion(idVehiculo);

//         if (!cliente || !vehiculo || !habilitacion) {
//             mostrarMensaje("Verifica que los datos seleccionados sean válidos.");
//             return;
//         }

//         if (!inicio || !fin) {
//             mostrarMensaje("Debes indicar las fechas de inicio y devolución.");
//             return;
//         }

//         const duracion = calcularDuracion(inicio, fin);

//         if (!duracion) {
//             mostrarMensaje("La fecha de devolución debe ser posterior al inicio.");
//             return;
//         }

//         if (new Date(inicio).getTime() < Date.now()) {
//             mostrarMensaje("La fecha de inicio no puede estar en el pasado.");
//             return;
//         }

//         if (existeCruce(idVehiculo, inicio, fin)) {
//             mostrarMensaje(
//                 "El vehículo ya tiene una reservación o renta activa durante ese periodo."
//             );
//             return;
//         }

//         if (
//             ["Vendido", "Mantenimiento", "Fuera de servicio"]
//                 .includes(vehiculo.estado)
//         ) {
//             mostrarMensaje("El vehículo no se encuentra disponible para rentarse.");
//             return;
//         }

//         try {

//             await registrarRentaAPI({
//                 idCliente,
//                 idVehiculo,
//                 fechaHoraInicio: inicio,
//                 fechaHoraDevPrevista: fin
//             });

//             await recargarDatos();

//             cerrarModal(modalNuevaRenta);

//             mostrarMensaje("La reservación se registró correctamente.");

//         } catch (error) {

//             console.error("Error al registrar renta:", error);

//             mostrarMensaje(
//                 error.message || "No fue posible registrar la reservación."
//             );
//         }
//     }

//     // ==========================================
//     // TABLA E HISTORIAL DE RENTAS
//     // ==========================================

//     function renderizarRentas() {

//         const texto = buscador.value.trim().toLowerCase();
//         const estado = filtroEstado.value;

//         const rentasFiltradas = rentas.filter(renta => {

//             const cliente = obtenerCliente(renta.idCliente);
//             const vehiculo = obtenerVehiculo(renta.idVehiculo);

//             const contenido = [
//                 renta.id,
//                 nombreCliente(cliente),
//                 obtenerNombreVehiculo(vehiculo)
//             ].join(" ").toLowerCase();

//             const coincideTexto = contenido.includes(texto);
//             const coincideEstado = !estado || renta.estado === estado;

//             return coincideTexto && coincideEstado;
//         });

//         cuerpoRentas.innerHTML = "";

//         mostrarEstadoVacio("vacio-tabla-rentas", rentasFiltradas.length === 0);

//         rentasFiltradas.forEach(renta => {

//             const cliente = obtenerCliente(renta.idCliente);
//             const vehiculo = obtenerVehiculo(renta.idVehiculo);

//             const fila = document.createElement("tr");

//             fila.innerHTML = `
//                 <td>
//                     <div class="dato-principal-renta">
//                         <strong>${generarFolio("REN", renta.id)}</strong>
//                         <span>${formatearFecha(obtenerFechaInicioReal(renta))}</span>
//                     </div>
//                 </td>

//                 <td>${escaparHTML(nombreCliente(cliente))}</td>

//                 <td>
//                     <div class="dato-principal-renta">
//                         <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
//                         <span>${escaparHTML(vehiculo?.placas || "Sin placas")}</span>
//                     </div>
//                 </td>

//                 <td>
//                     <div class="dato-principal-renta">
//                         <strong>${formatearFecha(renta.fechaHoraInicio)}</strong>
//                         <span>Hasta ${formatearFecha(renta.fechaHoraDevPrevista)}</span>
//                     </div>
//                 </td>

//                 <td>
//                     <strong>${formatoMoneda(renta.importeTotal)}</strong>
//                 </td>

//                 <td>
//                     <span class="estado-renta ${obtenerClaseEstado(renta.estado)}">
//                         ${escaparHTML(renta.estado)}
//                     </span>
//                 </td>

//                 <td>
//                     <div class="acciones-renta">

//                         <button class="btn-icono-renta"
//                                 data-accion="detalle"
//                                 data-id="${renta.id}"
//                                 title="Consultar renta">
//                             <i class="bi bi-eye"></i>
//                         </button>

//                         ${renta.estado === "Reservada" ? `
//                             <button class="btn-icono-renta"
//                                     data-accion="entrega"
//                                     data-id="${renta.id}"
//                                     title="Registrar entrega">
//                                 <i class="bi bi-box-arrow-up-right"></i>
//                             </button>

//                             <button class="btn-icono-renta"
//                                     data-accion="cancelar"
//                                     data-id="${renta.id}"
//                                     title="Cancelar reservación">
//                                 <i class="bi bi-x-circle"></i>
//                             </button>
//                         ` : ""}

//                         ${renta.estado === "Activa" ? `
//                             <button class="btn-icono-renta"
//                                     data-accion="devolucion"
//                                     data-id="${renta.id}"
//                                     title="Registrar devolución">
//                                 <i class="bi bi-box-arrow-in-left"></i>
//                             </button>
//                         ` : ""}

//                     </div>
//                 </td>
//             `;

//             cuerpoRentas.appendChild(fila);
//         });
//     }

//     function actualizarIndicadores() {

//         const total = rentas.length;

//         const ingresos = rentas
//             .filter(r => r.estado === "Finalizada")
//             .reduce(
//                 (suma, renta) => suma + Number(renta.importeTotal || 0),
//                 0
//             );

//         const activas = rentas.filter(
//             r => r.estado === "Activa"
//         ).length;

//         const reservadas = rentas.filter(
//             r => r.estado === "Reservada"
//         ).length;

//         document.getElementById("total-rentas").textContent = total;

//         document.getElementById("ingresos-rentas").textContent =
//             formatoMoneda(ingresos);

//         document.getElementById("vehiculos-rentados").textContent = activas;

//         document.getElementById("rentas-reservadas").textContent = reservadas;
//     }

//     // ==========================================
//     // DETALLE DE RENTA
//     // ==========================================

//     function abrirDetalleRenta(id) {

//         const renta = obtenerRenta(id);

//         if (!renta) return;

//         rentaSeleccionadaId = renta.id;

//         const cliente = obtenerCliente(renta.idCliente);
//         const empleado = obtenerEmpleado(renta.idEmpleado);
//         const vehiculo = obtenerVehiculo(renta.idVehiculo);

//         document.getElementById("detalle-renta-titulo").textContent =
//             `Renta ${generarFolio("REN", renta.id)}`;

//         document.getElementById("detalle-renta-subtitulo").textContent =
//             `Estado: ${renta.estado}`;

//         document.getElementById("detalle-renta-contenido").innerHTML = `
//             <div class="detalle-renta-grid">

//                 <div class="detalle-renta-item">
//                     <span>Cliente</span>
//                     <strong>${escaparHTML(nombreCliente(cliente))}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Empleado responsable</span>
//                     <strong>${escaparHTML(nombreEmpleado(empleado))}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Vehículo</span>
//                     <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Placas</span>
//                     <strong>${escaparHTML(vehiculo?.placas || "Sin placas")}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Fecha de inicio</span>
//                     <strong>${formatearFecha(renta.fechaHoraInicio)}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Devolución prevista</span>
//                     <strong>${formatearFecha(renta.fechaHoraDevPrevista)}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Devolución real</span>
//                     <strong>${formatearFecha(renta.fechaHoraDevReal)}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Tarifa diaria aplicada</span>
//                     <strong>${formatoMoneda(renta.tarifaAplicada)}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Importe total</span>
//                     <strong>${formatoMoneda(renta.importeTotal)}</strong>
//                 </div>

//                 <div class="detalle-renta-item">
//                     <span>Estado</span>
//                     <strong>${escaparHTML(renta.estado)}</strong>
//                 </div>

//             </div>
//         `;

//         renderizarInspecciones(renta);

//         const acciones = document.getElementById("acciones-detalle-renta");

//         acciones.innerHTML = `
//             <button type="button" class="btn-cancelar-rentas"
//                     data-cerrar-modal="modal-detalle-renta">
//                 Cerrar
//             </button>
//         `;

//         if (renta.estado === "Reservada") {
//             acciones.innerHTML += `
//                 <button type="button" class="btn-guardar-rentas"
//                         data-accion="entrega-detalle" data-id="${renta.id}">
//                     Registrar entrega
//                 </button>
//             `;
//         }

//         if (renta.estado === "Activa") {
//             acciones.innerHTML += `
//                 <button type="button" class="btn-guardar-rentas"
//                         data-accion="devolucion-detalle" data-id="${renta.id}">
//                     Registrar devolución
//                 </button>
//             `;
//         }

//         abrirModal(modalDetalle);
//     }

//     // ==========================================
//     // INSPECCIONES
//     // ==========================================

//     function renderizarInspecciones(renta) {

//         const contenedor = document.getElementById("lista-inspecciones-renta");

//         if (!renta.inspecciones || renta.inspecciones.length === 0) {
//             contenedor.innerHTML = `
//                 <div class="inspeccion-renta-vacia">
//                     Todavía no hay inspecciones registradas.
//                 </div>
//             `;
//             return;
//         }

//         contenedor.innerHTML = renta.inspecciones.map(inspeccion => `
//             <div class="inspeccion-renta-item">
//                 <div>
//                     <strong>Inspección de ${escaparHTML(inspeccion.tipo)}</strong>
//                     <span>${formatearFecha(inspeccion.fechaHora)}</span>
//                     <br>
//                     <span>
//                         Kilometraje: ${Number(inspeccion.kilometraje).toLocaleString("es-MX")} km
//                         · Combustible: ${inspeccion.nivelCombustible}%
//                     </span>
//                     ${inspeccion.observaciones ? `
//                         <br><span>${escaparHTML(inspeccion.observaciones)}</span>
//                     ` : ""}
//                 </div>
//             </div>
//         `).join("");
//     }

//     function abrirInspeccion(id, tipo) {

//         const renta = obtenerRenta(id);

//         if (!renta) return;

//         if (tipo === "Entrega" && renta.estado !== "Reservada") {
//             mostrarMensaje("Esta renta no se encuentra en estado Reservada.");
//             return;
//         }

//         if (tipo === "Devolución" && renta.estado !== "Activa") {
//             mostrarMensaje("Esta renta no se encuentra activa.");
//             return;
//         }

//         const yaExiste = renta.inspecciones.some(
//             inspeccion => inspeccion.tipo === tipo
//         );

//         if (yaExiste) {
//             mostrarMensaje(
//                 `Ya existe una inspección de ${tipo.toLowerCase()} para esta renta.`
//             );
//             return;
//         }

//         rentaSeleccionadaId = renta.id;
//         tipoInspeccionActual = tipo;

//         document.getElementById("titulo-inspeccion-renta").textContent =
//             `Inspección de ${tipo.toLowerCase()}`;

//         formularioInspeccion.reset();

//         abrirModal(modalInspeccion);
//     }

//     async function guardarInspeccion(evento) {
//         evento.preventDefault();

//         const renta = obtenerRenta(rentaSeleccionadaId);

//         if (!renta) return;

//         const kilometraje = Number(document.getElementById("inspeccion-kilometraje").value);
//         const nivelCombustible = Number(document.getElementById("inspeccion-combustible").value);
//         const observaciones =document.getElementById("inspeccion-observaciones").value.trim();

//         if(!Number.isInteger(kilometraje) || kilometraje < 0) {
//             mostrarMensaje("El kilometraje debe ser un entero igual o mayor a cero.");
//             return;
//         }

//         if(!Number.isInteger(nivelCombustible) || nivelCombustible < 0 || nivelCombustible > 100) {
//             mostrarMensaje("El nivel de combustible debe estar entre 0 y 100.");
//             return;
//         }

//         if(renta.inspecciones.some(i => i.tipo === tipoInspeccionActual)) {
//             mostrarMensaje("Esta inspección ya fue registrada.");
//             return;
//         }

//         try {
//             // Primero se persiste la inspección.
//             await registrarInspeccionAPI(renta.id, {
//                 tipo: tipoInspeccionActual,
//                 kilometraje,
//                 nivelCombustible,
//                 observaciones
//             });

//             cerrarModal(modalInspeccion);

//             await recargarDatos();

//             if (!modalDetalle.hidden) {
//                 abrirDetalleRenta(renta.id);
//             }

//             mostrarMensaje(`Inspección de ${tipoInspeccionActual.toLowerCase()} registrada correctamente.`);

//         } catch (error) {
//             console.error("Error al registrar inspección:", error);
//             await recargarDatos();
//             mostrarMensaje(error.message || "No fue posible completar el proceso de inspección.");
//         }
//     }

//     // ==========================================
//     // CANCELAR RESERVACIÓN
//     // ==========================================

//     async function cancelarRenta(id) {

//         const renta = obtenerRenta(id);

//         if (!renta || renta.estado !== "Reservada") {
//             mostrarMensaje("Solo puedes cancelar rentas reservadas.");
//             return;
//         }

//         const confirmar = confirm(
//             "¿Estás seguro de cancelar esta reservación?"
//         );

//         if (!confirmar) return;

//         try {

//             await cancelarRentaAPI(id);

//             await recargarDatos();

//             if (!modalDetalle.hidden) {
//                 cerrarModal(modalDetalle);
//             }

//             mostrarMensaje("La reservación fue cancelada correctamente.");

//         } catch (error) {

//             console.error("Error al cancelar renta:", error);

//             mostrarMensaje(
//                 error.message || "No fue posible cancelar la reservación."
//             );
//         }
//     }

//     // ==========================================
//     // API COMPARTIDA CON INSPECCIONES
//     // ==========================================

//     // IMPORTANTE:
//     // Estas dos consultas ahora son asíncronas porque
//     // los datos proceden del backend.

    
// datos.registrar("obtenerInspeccionesRenta", async function() {

//     return rentas.flatMap(renta => {

//         const cliente = obtenerCliente(renta.idCliente);
//         const vehiculo = obtenerVehiculo(renta.idVehiculo);

//         return (renta.inspecciones || []).map(inspeccion => ({

//             idInspeccion: inspeccion.id,

//             folioInspeccion:
//                 generarFolio("INS", inspeccion.id),

//             idRenta: renta.id,

//             folioRenta:
//                 generarFolio("REN", renta.id),

//             idCliente: renta.idCliente,
//             nombreCliente: nombreCliente(cliente),

//             idVehiculo: renta.idVehiculo,
//             nombreVehiculo: obtenerNombreVehiculo(vehiculo),
//             placas: vehiculo?.placas || "",

//             tipo: inspeccion.tipo,
//             fechaHora: inspeccion.fechaHora,
//             kilometraje: inspeccion.kilometraje,
//             nivelCombustible: inspeccion.nivelCombustible,
//             observaciones: inspeccion.observaciones || "",

//             estadoRenta: renta.estado,

//             fechaHoraInicio: renta.fechaHoraInicio,
//             fechaHoraDevPrevista: renta.fechaHoraDevPrevista,
//             fechaHoraDevReal: renta.fechaHoraDevReal
//         }));
//     });
// });

// datos.registrar("obtenerRentasParaInspecciones", async function() {

//     return rentas.map(renta => {

//         const cliente = obtenerCliente(renta.idCliente);
//         const vehiculo = obtenerVehiculo(renta.idVehiculo);

//         return {

//             id: renta.id,

//             folioRenta:
//                 generarFolio("REN", renta.id),

//             idCliente: renta.idCliente,
//             nombreCliente: nombreCliente(cliente),

//             idVehiculo: renta.idVehiculo,
//             nombreVehiculo: obtenerNombreVehiculo(vehiculo),
//             placas: vehiculo?.placas || "",

//             estado: renta.estado,

//             fechaHoraInicio: renta.fechaHoraInicio,
//             fechaHoraDevPrevista: renta.fechaHoraDevPrevista,
//             fechaHoraDevReal: renta.fechaHoraDevReal,

//             inspecciones: (renta.inspecciones || []).map(
//                 inspeccion => ({ ...inspeccion })
//             )
//         };
//     });
// });


//     datos.registrar("iniciarInspeccionRenta", function(id, tipo) {

//         const renta = obtenerRenta(id);

//         if (!renta) {
//             mostrarMensaje("No se encontró la renta seleccionada.");
//             return false;
//         }

//         if (tipo !== "Entrega" && tipo !== "Devolución") {
//             mostrarMensaje("El tipo de inspección no es válido.");
//             return false;
//         }

//         if (tipo === "Entrega" && renta.estado !== "Reservada") {
//             mostrarMensaje("La renta ya no se encuentra reservada.");
//             return false;
//         }

//         if (tipo === "Devolución" && renta.estado !== "Activa") {
//             mostrarMensaje("La renta no se encuentra activa.");
//             return false;
//         }

//         const yaExiste = renta.inspecciones.some(
//             inspeccion => inspeccion.tipo === tipo
//         );

//         if (yaExiste) {
//             mostrarMensaje("Esta inspección ya fue registrada.");
//             return false;
//         }

//         abrirInspeccion(id, tipo);

//         return true;
//     });

//     // ==========================================
//     // EVENTOS
//     // ==========================================

//     document.getElementById("btn-habilitar-vehiculo")
//         .addEventListener("click", () => {

//             formularioHabilitar.reset();
//             actualizarSelectorVehiculosHabilitar();
//             abrirModal(modalHabilitar);
//         });

//     document.getElementById("btn-nueva-renta")
//         .addEventListener("click", abrirNuevaRenta);

//     formularioHabilitar.addEventListener("submit", async evento => {

//         evento.preventDefault();

//         const idVehiculo = Number(selectorVehiculoHabilitar.value);
//         const categoria = document.getElementById("categoria-renta").value;
//         const tarifa = Number(
//             document.getElementById("tarifa-diaria-renta").value
//         );

//         if (
//             !idVehiculo ||
//             !categoria ||
//             !Number.isFinite(tarifa) ||
//             tarifa <= 0
//         ) {
//             mostrarMensaje("Completa todos los campos correctamente.");
//             return;
//         }

//         await habilitarVehiculo(idVehiculo, categoria, tarifa);
//     });

//     formularioRenta.addEventListener("submit", registrarRenta);
//     formularioInspeccion.addEventListener("submit", guardarInspeccion);

//     [
//         selectorVehiculoRenta,
//         fechaInicio,
//         fechaFin
//     ].forEach(elemento => {
//         elemento.addEventListener("change", actualizarResumenRenta);
//     });

//     fechaInicio.addEventListener("change", () => {
//         fechaFin.min = fechaInicio.value;

//         // Si aún no hay devolución, se propone el inicio más la duración
//         // predeterminada definida en Configuración (1 día por omisión).
//         if (fechaInicio.value && !fechaFin.value) {

//             const dias = Number(
//                 window.AutomeriConfiguracion?.obtener()
//                     .duracionPredeterminadaRenta
//             ) || 1;

//             const propuesta = new Date(fechaInicio.value);
//             propuesta.setDate(propuesta.getDate() + dias);

//             if (Number.isFinite(propuesta.getTime())) {
//                 fechaFin.value = utilidades.obtenerFechaHoraLocal(propuesta);
//             }
//         }

//         actualizarResumenRenta();
//     });

//     buscador.addEventListener("input", renderizarRentas);
//     filtroEstado.addEventListener("change", renderizarRentas);

//     // Delegación de eventos para las tablas y acciones dinámicas.
//     document.addEventListener("click", evento => {

//         const botonCerrar = evento.target.closest("[data-cerrar-modal]");

//         if (botonCerrar) {

//             const modal = document.getElementById(
//                 botonCerrar.dataset.cerrarModal
//             );

//             if (modal) cerrarModal(modal);

//             return;
//         }

//         const boton = evento.target.closest("[data-accion]");

//         if (!boton) return;

//         const accion = boton.dataset.accion;
//         const id = Number(boton.dataset.id);

//         if (accion === "retirar") retirarVehiculo(id);
//         if (accion === "detalle") abrirDetalleRenta(id);
//         if (accion === "cancelar") cancelarRenta(id);
//         if (accion === "entrega") abrirInspeccion(id, "Entrega");
//         if (accion === "devolucion") abrirInspeccion(id, "Devolución");

//         if (accion === "entrega-detalle") {
//             cerrarModal(modalDetalle);
//             abrirInspeccion(id, "Entrega");
//         }

//         if (accion === "devolucion-detalle") {
//             cerrarModal(modalDetalle);
//             abrirInspeccion(id, "Devolución");
//         }
//     });

//     // Cerrar modal al hacer clic en el fondo.
//     [
//         modalHabilitar,
//         modalNuevaRenta,
//         modalDetalle,
//         modalInspeccion
//     ].forEach(modal => {

//         modal.addEventListener("click", evento => {

//             if (evento.target === modal) {
//                 cerrarModal(modal);
//             }
//         });
//     });

//     // Mantener sincronizados los datos cuando cambian otros módulos.
//     document.addEventListener("vehiculos:actualizados", async () => {

//         try {
//             vehiculos = await obtenerVehiculosAPI();

//             vehiculosHabilitados = vehiculos
//                 .filter(vehiculo => vehiculo.habilitadoRenta)
//                 .map(vehiculo => ({
//                     idVehiculo: Number(vehiculo.id),
//                     categoria: vehiculo.categoriaRenta,
//                     tarifaDiaria: Number(vehiculo.tarifaDiaria)
//                 }));

//             renderizarVehiculosHabilitados();
//             renderizarRentas();

//         } catch (error) {
//             console.error("Error al actualizar vehículos:", error);
//         }
//     });

//     document.addEventListener("clientes:actualizados", async () => {

//         try {
//             clientes = await obtenerClientesAPI();
//             cargarClientesYEmpleados();
//             renderizarRentas();
//         } catch (error) {
//             console.error("Error al actualizar clientes:", error);
//         }
//     });

//     document.addEventListener("empleados:actualizados", async () => {

//         try {
//             empleados = await obtenerEmpleadosAPI();
//             cargarClientesYEmpleados();
//             renderizarRentas();
//         } catch (error) {
//             console.error("Error al actualizar empleados:", error);
//         }
//     });

//     // El cargador espera esta carga antes de iniciar Ventas e Inspecciones,
//     // que dependen de los datos compartidos por Rentas.
//     await cargarDatosIniciales();
// }


// // El cargador de módulos puede seguir invocando
// // esta función mediante window.
// window.inicializarModuloRentas = inicializarModuloRentas;

import {
    obtenerRentasAPI,
    registrarRentaAPI,
    cancelarRentaAPI
} from "../servicios/rentas.service.js";

import {
    obtenerVehiculosAPI,
    habilitarVehiculoRentaAPI,
    deshabilitarVehiculoRentaAPI
} from "../servicios/vehiculos.service.js";

import { obtenerClientesAPI } from "../servicios/clientes.service.js";
import { obtenerEmpleadosAPI } from "../servicios/empleados.service.js";

import {
    obtenerInspeccionesRentaAPI,
    registrarInspeccionAPI
} from "../servicios/inspecciones.service.js";

let rentasInicializado = false;

async function inicializarModuloRentas() {
    if (rentasInicializado) return;

    const datos = window.AutomeriDatos;
    const utilidades = window.AutomeriUtilidades;

    if (!datos || typeof datos.registrar !== "function") {
        console.error("AutomeriDatos no está disponible.");
        return;
    }

    if(!utilidades || typeof utilidades.escaparHTML !== "function" || typeof utilidades.formatoMoneda !== "function" ||
        typeof utilidades.obtenerFechaLocal !== "function" ||
        typeof utilidades.formatearFechaHora !== "function"
    ) {
        console.error("AutomeriUtilidades no está disponible o está incompleto.");
        return;
    }

    rentasInicializado = true;

    // ==========================================
    // REFERENCIAS AL DOM
    // ==========================================

    const cuerpoVehiculos = document.getElementById("cuerpo-vehiculos-renta");
    const cuerpoRentas = document.getElementById("cuerpo-tabla-rentas");

    const modalHabilitar = document.getElementById("modal-habilitar-renta");
    const modalNuevaRenta = document.getElementById("modal-nueva-renta");
    const modalDetalle = document.getElementById("modal-detalle-renta");
    const modalInspeccion = document.getElementById("modal-inspeccion-renta");

    const formularioHabilitar = document.getElementById("formulario-habilitar-renta");
    const formularioRenta = document.getElementById("formulario-nueva-renta");
    const formularioInspeccion = document.getElementById("formulario-inspeccion-renta");

    const selectorVehiculoHabilitar = document.getElementById("vehiculo-habilitar");
    const selectorVehiculoRenta = document.getElementById("renta-vehiculo");
    const selectorCliente = document.getElementById("renta-cliente");
    const selectorEmpleado = document.getElementById("renta-empleado");

    const fechaInicio = document.getElementById("renta-fecha-inicio");
    const fechaFin = document.getElementById("renta-fecha-fin");

    const buscador = document.getElementById("buscar-renta");
    const filtroEstado = document.getElementById("filtro-estado-renta");

    // ==========================================
    // ESTADO DEL MÓDULO
    // ==========================================

    let vehiculos = [];
    let clientes = [];
    let empleados = [];

    let vehiculosHabilitados = [];
    let rentas = [];

    let rentaSeleccionadaId = null;
    let tipoInspeccionActual = null;

    let inicializado = false;

    // ==========================================
    // UTILIDADES
    // ==========================================

    const {
        escaparHTML,
        formatoMoneda,
        obtenerFechaLocal,
        formatearFechaHora: formatearFecha
    } = utilidades;

    function abrirModal(modal) {
        modal.hidden = false;
    }

    function cerrarModal(modal) {
        modal.hidden = true;
    }

    function mostrarMensaje(mensaje) {
        alert(mensaje);
    }

    function obtenerVehiculo(id) {
        return vehiculos.find(v => Number(v.id) === Number(id));
    }

    function obtenerCliente(id) {
        return clientes.find(c => Number(c.id) === Number(id));
    }

    function obtenerEmpleado(id) {
        return empleados.find(e => Number(e.id) === Number(id));
    }

    function obtenerHabilitacion(idVehiculo) {
        return vehiculosHabilitados.find(
            v => Number(v.idVehiculo) === Number(idVehiculo)
        );
    }

    function obtenerRenta(id) {
        return rentas.find(r => Number(r.id) === Number(id));
    }

    function nombreCliente(cliente) {
        if (!cliente) return "Cliente no disponible";

        return [
            cliente.nombre,
            cliente.apellido_paterno,
            cliente.apellido_materno
        ].filter(Boolean).join(" ") || "Cliente sin nombre";
    }

    function nombreEmpleado(empleado) {
        if (!empleado) return "Empleado no disponible";

        return [
            empleado.nombre,
            empleado.apellidoPaterno,
            empleado.apellidoMaterno
        ].filter(Boolean).join(" ");
    }

    function obtenerNombreVehiculo(vehiculo) {
        if (!vehiculo) return "Vehículo no disponible";

        return [
            vehiculo.nombre,
            vehiculo.version
        ].filter(Boolean).join(" ");
    }

    function obtenerClaseEstado(estado) {
        return String(estado || "").toLowerCase();
    }

    function generarFolio(prefijo, id) {
        return `${prefijo}-${String(id).padStart(4, "0")}`;
    }

    function obtenerFechaInicioReal(renta) {
    const inspeccionEntrega = (renta.inspecciones || []).find(
        inspeccion => inspeccion.tipo === "Entrega"
    );

    return inspeccionEntrega?.fechaHora || renta.fechaHoraInicio;
}

    function emitirActualizaciones() {
        document.dispatchEvent(new CustomEvent("rentas:actualizadas"));
        document.dispatchEvent(new CustomEvent("inspecciones:actualizadas"));
    }

    // ==========================================
    // CARGA DE DATOS DESDE LA API
    // ==========================================

    async function cargarDatosIniciales() {

        try {

            const resultados = await Promise.allSettled([
                obtenerRentasAPI(),
                obtenerVehiculosAPI(),
                obtenerClientesAPI(),
                obtenerEmpleadosAPI()
            ]);

            // Rentas, vehículos y clientes son indispensables.
            const erroresPrincipales = resultados.slice(0, 3)
                .filter(resultado => resultado.status === "rejected");

            if (erroresPrincipales.length > 0) {
                throw erroresPrincipales[0].reason;
            }

            rentas = resultados[0].value;
            vehiculos = resultados[1].value;
            clientes = resultados[2].value;

            // La consulta de empleados puede estar restringida
            // por permisos. Si falla, el módulo sigue funcionando.
            empleados = resultados[3].status === "fulfilled"
                ? resultados[3].value
                : [];

            // Los vehículos habilitados para renta vienen
            // incluidos en la consulta general de vehículos.
            vehiculosHabilitados = vehiculos
                .filter(vehiculo => vehiculo.habilitadoRenta)
                .map(vehiculo => ({
                    idVehiculo: Number(vehiculo.id),
                    categoria: vehiculo.categoriaRenta,
                    tarifaDiaria: Number(vehiculo.tarifaDiaria)
                }));

            // El backend no tiene un endpoint global de inspecciones.
            // Consultamos las inspecciones de cada renta.
            const resultadosInspecciones = await Promise.allSettled(
                rentas.map(renta =>
                    obtenerInspeccionesRentaAPI(renta.id)
                )
            );

            rentas.forEach((renta, indice) => {

                const resultado = resultadosInspecciones[indice];

                renta.inspecciones = resultado.status === "fulfilled"
                    ? resultado.value
                    : [];
            });

            cargarClientesYEmpleados();

            renderizarVehiculosHabilitados();
            renderizarRentas();
            actualizarIndicadores();

            emitirActualizaciones();

            console.log("Módulo Rentas conectado correctamente con la API.");

        } catch (error) {

            console.error("Error al cargar los datos de Rentas:", error);

            mostrarMensaje(
                error.message || "No fue posible cargar los datos de Rentas."
            );
        }
    }

    async function recargarDatos() {
        await cargarDatosIniciales();
    }

    // ==========================================
    // DISPONIBILIDAD POR FECHAS
    // ==========================================

    function existeCruce(idVehiculo, inicio, fin, excluirId = null) {

        const nuevaInicio = new Date(inicio).getTime();
        const nuevaFin = new Date(fin).getTime();

        return rentas.some(renta => {

            if (Number(renta.idVehiculo) !== Number(idVehiculo)) {
                return false;
            }

            if (Number(renta.id) === Number(excluirId)) {
                return false;
            }

            if (!["Reservada", "Activa"].includes(renta.estado)) {
                return false;
            }

            const inicioExistente = new Date(renta.fechaHoraInicio).getTime();
            const finExistente = new Date(renta.fechaHoraDevPrevista).getTime();

            // Intervalos [inicio, fin).
            return nuevaInicio < finExistente &&
                nuevaFin > inicioExistente;
        });
    }

    function calcularDuracion(inicio, fin) {

        if (!inicio || !fin) return null;

        const diferencia =
            new Date(fin).getTime() - new Date(inicio).getTime();

        if (!Number.isFinite(diferencia) || diferencia <= 0) {
            return null;
        }

        return diferencia / (1000 * 60 * 60 * 24);
    }

    // ==========================================
    // VEHÍCULOS HABILITADOS
    // ==========================================

    // La clase .estado-vacio-rentas define su propio "display", que anula el
    // atributo hidden; por eso se controla también con style.display.
    function mostrarEstadoVacio(id, mostrar) {

        const elemento = document.getElementById(id);

        if (!elemento) return;

        elemento.hidden = !mostrar;
        elemento.style.display = mostrar ? "" : "none";
    }

    function renderizarVehiculosHabilitados() {

        cuerpoVehiculos.innerHTML = "";

        mostrarEstadoVacio(
            "vacio-vehiculos-renta",
            vehiculosHabilitados.length === 0
        );

        vehiculosHabilitados.forEach(habilitacion => {

            const vehiculo = obtenerVehiculo(habilitacion.idVehiculo);

            if (!vehiculo) return;

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    <div class="dato-principal-renta">
                        <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
                        <span>${escaparHTML(vehiculo.tipo || "")} · ${escaparHTML(vehiculo.anio || "")}</span>
                    </div>
                </td>

                <td>${escaparHTML(habilitacion.categoria || "Sin categoría")}</td>

                <td>
                    <strong>${formatoMoneda(habilitacion.tarifaDiaria)}</strong>
                </td>

                <td>
                    <span class="estado-renta ${obtenerClaseEstado(vehiculo.estado)}">
                        ${escaparHTML(vehiculo.estado)}
                    </span>
                </td>

                <td>
                    <div class="acciones-renta">
                        <button class="btn-icono-renta"
                                data-accion="retirar"
                                data-id="${habilitacion.idVehiculo}"
                                title="Retirar de renta">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </div>
                </td>
            `;

            cuerpoVehiculos.appendChild(fila);
        });

        actualizarSelectorVehiculosHabilitar();
        actualizarSelectorVehiculosRenta();
    }

    function actualizarSelectorVehiculosHabilitar() {

        const habilitados = vehiculosHabilitados.map(
            v => Number(v.idVehiculo)
        );

        const disponibles = vehiculos.filter(vehiculo =>
            !habilitados.includes(Number(vehiculo.id)) &&
            vehiculo.estado === "Disponible"
        );

        selectorVehiculoHabilitar.innerHTML =
            '<option value="">Selecciona un vehículo</option>';

        disponibles.forEach(vehiculo => {

            const opcion = document.createElement("option");

            opcion.value = vehiculo.id;

            opcion.textContent =
                `${obtenerNombreVehiculo(vehiculo)} · ${vehiculo.placas || "Sin placas"}`;

            selectorVehiculoHabilitar.appendChild(opcion);
        });
    }

    function actualizarSelectorVehiculosRenta() {
        const valorAnterior = selectorVehiculoRenta.value;

        selectorVehiculoRenta.innerHTML = '<option value="">Selecciona un vehículo</option>';

        vehiculosHabilitados.forEach(habilitacion => {

            const vehiculo = obtenerVehiculo(habilitacion.idVehiculo);

            if (!vehiculo) return;

            if (
                ["Vendido", "Mantenimiento", "Fuera de servicio"]
                    .includes(vehiculo.estado)
            ) {
                return;
            }

            const opcion = document.createElement("option");

            opcion.value = vehiculo.id;

            opcion.textContent =
                `${obtenerNombreVehiculo(vehiculo)} · ${formatoMoneda(habilitacion.tarifaDiaria)}/día`;

            selectorVehiculoRenta.appendChild(opcion);
        });

        if (valorAnterior) {
            selectorVehiculoRenta.value = valorAnterior;
        }

        actualizarResumenRenta();
    }

    async function habilitarVehiculo(idVehiculo, categoria, tarifaDiaria) {

        const vehiculo = obtenerVehiculo(idVehiculo);

        if (!vehiculo) {
            mostrarMensaje("No se encontró el vehículo seleccionado.");
            return;
        }

        if (vehiculo.estado !== "Disponible") {
            mostrarMensaje("Solo puedes habilitar vehículos disponibles.");
            return;
        }

        if (obtenerHabilitacion(idVehiculo)) {
            mostrarMensaje("Este vehículo ya está habilitado para renta.");
            return;
        }

        if (!Number.isFinite(tarifaDiaria) || tarifaDiaria <= 0) {
            mostrarMensaje("La tarifa diaria debe ser mayor que cero.");
            return;
        }

        try {

            await habilitarVehiculoRentaAPI(
                idVehiculo,
                { categoria, tarifaDiaria }
            );

            await recargarDatos();

            cerrarModal(modalHabilitar);

            mostrarMensaje("Vehículo habilitado para renta correctamente.");

        } catch (error) {

            console.error("Error al habilitar vehículo:", error);

            mostrarMensaje(
                error.message || "No fue posible habilitar el vehículo."
            );
        }
    }

    async function retirarVehiculo(idVehiculo) {

        const tieneRentaPendiente = rentas.some(renta =>
            Number(renta.idVehiculo) === Number(idVehiculo) &&
            ["Reservada", "Activa"].includes(renta.estado)
        );

        if (tieneRentaPendiente) {
            mostrarMensaje(
                "No puedes retirar este vehículo porque tiene una renta reservada o activa."
            );
            return;
        }

        const confirmar = confirm(
            "¿Deseas retirar este vehículo de la oferta de renta?"
        );

        if (!confirmar) return;

        try {

            await deshabilitarVehiculoRentaAPI(idVehiculo);

            await recargarDatos();

            mostrarMensaje("Se retiró el vehículo de la oferta de renta.");

        } catch (error) {

            console.error("Error al retirar vehículo:", error);

            mostrarMensaje(
                error.message || "No fue posible retirar el vehículo."
            );
        }
    }

    // ==========================================
    // CLIENTES Y EMPLEADOS
    // ==========================================

    function cargarClientesYEmpleados() {

        selectorCliente.innerHTML =
            '<option value="">Selecciona un cliente</option>';

        // El servicio actual de clientes no proporciona
        // un estado. Por eso no filtramos por estado aquí.
        clientes.forEach(cliente => {

            const opcion = document.createElement("option");

            opcion.value = cliente.id;
            opcion.textContent = nombreCliente(cliente);

            selectorCliente.appendChild(opcion);
        });

        // El backend asigna automáticamente el empleado
        // autenticado. No enviamos un id_empleado manual.
        selectorEmpleado.innerHTML =
            '<option value="">Asignado al usuario autenticado</option>';

        selectorEmpleado.disabled = true;
    }

    // ==========================================
    // FORMULARIO DE NUEVA RENTA
    // ==========================================

    function actualizarResumenRenta() {

        const idVehiculo = Number(selectorVehiculoRenta.value);
        const habilitacion = obtenerHabilitacion(idVehiculo);

        const duracion = calcularDuracion(
            fechaInicio.value,
            fechaFin.value
        );

        const tarifa = habilitacion
            ? Number(habilitacion.tarifaDiaria)
            : 0;

        const total = duracion && tarifa
            ? Math.round((duracion * tarifa + Number.EPSILON) * 100) / 100
            : 0;

        document.getElementById("renta-duracion").textContent =
            duracion ? `${duracion.toFixed(2)} día(s)` : "—";

        document.getElementById("renta-tarifa-resumen").textContent =
            formatoMoneda(tarifa);

        document.getElementById("renta-total-resumen").textContent =
            formatoMoneda(total);

        document.getElementById("informacion-vehiculo-renta").textContent =
            habilitacion
                ? `Categoría: ${habilitacion.categoria}. Tarifa diaria: ${formatoMoneda(tarifa)}.`
                : "Selecciona un vehículo habilitado para consultar su tarifa.";

        return { duracion, tarifa, total };
    }

    function abrirNuevaRenta() {

        formularioRenta.reset();

        cargarClientesYEmpleados();
        actualizarSelectorVehiculosRenta();

        const ahora = obtenerFechaLocal();

        fechaInicio.min = ahora;
        fechaInicio.value = ahora;

        const manana = new Date();
        manana.setDate(manana.getDate() + 1);

        fechaFin.min = obtenerFechaLocal(manana);
        fechaFin.value = obtenerFechaLocal(manana);

        actualizarResumenRenta();

        abrirModal(modalNuevaRenta);
    }

    async function registrarRenta(evento) {

        evento.preventDefault();

        const idCliente = Number(selectorCliente.value);
        const idVehiculo = Number(selectorVehiculoRenta.value);

        const inicio = fechaInicio.value;
        const fin = fechaFin.value;

        const cliente = obtenerCliente(idCliente);
        const vehiculo = obtenerVehiculo(idVehiculo);
        const habilitacion = obtenerHabilitacion(idVehiculo);

        if (!cliente || !vehiculo || !habilitacion) {
            mostrarMensaje("Verifica que los datos seleccionados sean válidos.");
            return;
        }

        if (!inicio || !fin) {
            mostrarMensaje("Debes indicar las fechas de inicio y devolución.");
            return;
        }

        const duracion = calcularDuracion(inicio, fin);

        if (!duracion) {
            mostrarMensaje("La fecha de devolución debe ser posterior al inicio.");
            return;
        }

        if (new Date(inicio).getTime() < Date.now()) {
            mostrarMensaje("La fecha de inicio no puede estar en el pasado.");
            return;
        }

        if (existeCruce(idVehiculo, inicio, fin)) {
            mostrarMensaje(
                "El vehículo ya tiene una reservación o renta activa durante ese periodo."
            );
            return;
        }

        if (
            ["Vendido", "Mantenimiento", "Fuera de servicio"]
                .includes(vehiculo.estado)
        ) {
            mostrarMensaje("El vehículo no se encuentra disponible para rentarse.");
            return;
        }

        try {

            await registrarRentaAPI({
                idCliente,
                idVehiculo,
                fechaHoraInicio: inicio,
                fechaHoraDevPrevista: fin
            });

            await recargarDatos();

            cerrarModal(modalNuevaRenta);

            mostrarMensaje("La reservación se registró correctamente.");

        } catch (error) {

            console.error("Error al registrar renta:", error);

            mostrarMensaje(
                error.message || "No fue posible registrar la reservación."
            );
        }
    }

    // ==========================================
    // TABLA E HISTORIAL DE RENTAS
    // ==========================================

    function renderizarRentas() {

        const texto = buscador.value.trim().toLowerCase();
        const estado = filtroEstado.value;

        const rentasFiltradas = rentas.filter(renta => {

            const cliente = obtenerCliente(renta.idCliente);
            const vehiculo = obtenerVehiculo(renta.idVehiculo);

            const contenido = [
                renta.id,
                nombreCliente(cliente),
                obtenerNombreVehiculo(vehiculo)
            ].join(" ").toLowerCase();

            const coincideTexto = contenido.includes(texto);
            const coincideEstado = !estado || renta.estado === estado;

            return coincideTexto && coincideEstado;
        });

        cuerpoRentas.innerHTML = "";

        mostrarEstadoVacio("vacio-tabla-rentas", rentasFiltradas.length === 0);

        rentasFiltradas.forEach(renta => {

            const cliente = obtenerCliente(renta.idCliente);
            const vehiculo = obtenerVehiculo(renta.idVehiculo);

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    <div class="dato-principal-renta">
                        <strong>${generarFolio("REN", renta.id)}</strong>
                        <span>${formatearFecha(obtenerFechaInicioReal(renta))}</span>
                    </div>
                </td>

                <td>${escaparHTML(nombreCliente(cliente))}</td>

                <td>
                    <div class="dato-principal-renta">
                        <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
                        <span>${escaparHTML(vehiculo?.placas || "Sin placas")}</span>
                    </div>
                </td>

                <td>
                    <div class="dato-principal-renta">
                        <strong>${formatearFecha(renta.fechaHoraInicio)}</strong>
                        <span>Hasta ${formatearFecha(renta.fechaHoraDevPrevista)}</span>
                    </div>
                </td>

                <td>
                    <strong>${formatoMoneda(renta.importeTotal)}</strong>
                </td>

                <td>
                    <span class="estado-renta ${obtenerClaseEstado(renta.estado)}">
                        ${escaparHTML(renta.estado)}
                    </span>
                </td>

                <td>
                    <div class="acciones-renta">

                        <button class="btn-icono-renta"
                                data-accion="detalle"
                                data-id="${renta.id}"
                                title="Consultar renta">
                            <i class="bi bi-eye"></i>
                        </button>

                        ${renta.estado === "Reservada" ? `
                            <button class="btn-icono-renta"
                                    data-accion="entrega"
                                    data-id="${renta.id}"
                                    title="Registrar entrega">
                                <i class="bi bi-box-arrow-up-right"></i>
                            </button>

                            <button class="btn-icono-renta"
                                    data-accion="cancelar"
                                    data-id="${renta.id}"
                                    title="Cancelar reservación">
                                <i class="bi bi-x-circle"></i>
                            </button>
                        ` : ""}

                        ${renta.estado === "Activa" ? `
                            <button class="btn-icono-renta"
                                    data-accion="devolucion"
                                    data-id="${renta.id}"
                                    title="Registrar devolución">
                                <i class="bi bi-box-arrow-in-left"></i>
                            </button>
                        ` : ""}

                    </div>
                </td>
            `;

            cuerpoRentas.appendChild(fila);
        });
    }

    function actualizarIndicadores() {

        const total = rentas.length;

        const ingresos = rentas
            .filter(r => r.estado === "Finalizada")
            .reduce(
                (suma, renta) => suma + Number(renta.importeTotal || 0),
                0
            );

        const activas = rentas.filter(
            r => r.estado === "Activa"
        ).length;

        const reservadas = rentas.filter(
            r => r.estado === "Reservada"
        ).length;

        document.getElementById("total-rentas").textContent = total;

        document.getElementById("ingresos-rentas").textContent =
            formatoMoneda(ingresos);

        document.getElementById("vehiculos-rentados").textContent = activas;

        document.getElementById("rentas-reservadas").textContent = reservadas;
    }

    // ==========================================
    // DETALLE DE RENTA
    // ==========================================

    function abrirDetalleRenta(id) {

        const renta = obtenerRenta(id);

        if (!renta) return;

        rentaSeleccionadaId = renta.id;

        const cliente = obtenerCliente(renta.idCliente);
        const empleado = obtenerEmpleado(renta.idEmpleado);
        const vehiculo = obtenerVehiculo(renta.idVehiculo);

        document.getElementById("detalle-renta-titulo").textContent =
            `Renta ${generarFolio("REN", renta.id)}`;

        document.getElementById("detalle-renta-subtitulo").textContent =
            `Estado: ${renta.estado}`;

        document.getElementById("detalle-renta-contenido").innerHTML = `
            <div class="detalle-renta-grid">

                <div class="detalle-renta-item">
                    <span>Cliente</span>
                    <strong>${escaparHTML(nombreCliente(cliente))}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Empleado responsable</span>
                    <strong>${escaparHTML(nombreEmpleado(empleado))}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Vehículo</span>
                    <strong>${escaparHTML(obtenerNombreVehiculo(vehiculo))}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Placas</span>
                    <strong>${escaparHTML(vehiculo?.placas || "Sin placas")}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Fecha de inicio</span>
                    <strong>${formatearFecha(renta.fechaHoraInicio)}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Devolución prevista</span>
                    <strong>${formatearFecha(renta.fechaHoraDevPrevista)}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Devolución real</span>
                    <strong>${formatearFecha(renta.fechaHoraDevReal)}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Tarifa diaria aplicada</span>
                    <strong>${formatoMoneda(renta.tarifaAplicada)}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Importe total</span>
                    <strong>${formatoMoneda(renta.importeTotal)}</strong>
                </div>

                <div class="detalle-renta-item">
                    <span>Estado</span>
                    <strong>${escaparHTML(renta.estado)}</strong>
                </div>

            </div>
        `;

        renderizarInspecciones(renta);

        const acciones = document.getElementById("acciones-detalle-renta");

        acciones.innerHTML = `
            <button type="button" class="btn-cancelar-rentas"
                    data-cerrar-modal="modal-detalle-renta">
                Cerrar
            </button>
        `;

        if (renta.estado === "Reservada") {
            acciones.innerHTML += `
                <button type="button" class="btn-guardar-rentas"
                        data-accion="entrega-detalle" data-id="${renta.id}">
                    Registrar entrega
                </button>
            `;
        }

        if (renta.estado === "Activa") {
            acciones.innerHTML += `
                <button type="button" class="btn-guardar-rentas"
                        data-accion="devolucion-detalle" data-id="${renta.id}">
                    Registrar devolución
                </button>
            `;
        }

        abrirModal(modalDetalle);
    }

    // ==========================================
    // INSPECCIONES
    // ==========================================

    function renderizarInspecciones(renta) {

        const contenedor = document.getElementById("lista-inspecciones-renta");

        if (!renta.inspecciones || renta.inspecciones.length === 0) {
            contenedor.innerHTML = `
                <div class="inspeccion-renta-vacia">
                    Todavía no hay inspecciones registradas.
                </div>
            `;
            return;
        }

        contenedor.innerHTML = renta.inspecciones.map(inspeccion => `
            <div class="inspeccion-renta-item">
                <div>
                    <strong>Inspección de ${escaparHTML(inspeccion.tipo)}</strong>
                    <span>${formatearFecha(inspeccion.fechaHora)}</span>
                    <br>
                    <span>
                        Kilometraje: ${Number(inspeccion.kilometraje).toLocaleString("es-MX")} km
                        · Combustible: ${inspeccion.nivelCombustible}%
                    </span>
                    ${inspeccion.observaciones ? `
                        <br><span>${escaparHTML(inspeccion.observaciones)}</span>
                    ` : ""}
                </div>
            </div>
        `).join("");
    }

    function abrirInspeccion(id, tipo) {

        const renta = obtenerRenta(id);

        if (!renta) return;

        if (tipo === "Entrega" && renta.estado !== "Reservada") {
            mostrarMensaje("Esta renta no se encuentra en estado Reservada.");
            return;
        }

        if (tipo === "Devolución" && renta.estado !== "Activa") {
            mostrarMensaje("Esta renta no se encuentra activa.");
            return;
        }

        const yaExiste = renta.inspecciones.some(
            inspeccion => inspeccion.tipo === tipo
        );

        if (yaExiste) {
            mostrarMensaje(
                `Ya existe una inspección de ${tipo.toLowerCase()} para esta renta.`
            );
            return;
        }

        rentaSeleccionadaId = renta.id;
        tipoInspeccionActual = tipo;

        document.getElementById("titulo-inspeccion-renta").textContent =
            `Inspección de ${tipo.toLowerCase()}`;

        formularioInspeccion.reset();

        abrirModal(modalInspeccion);
    }

    async function guardarInspeccion(evento) {
        evento.preventDefault();

        const renta = obtenerRenta(rentaSeleccionadaId);

        if (!renta) return;

        const kilometraje = Number(document.getElementById("inspeccion-kilometraje").value);
        const nivelCombustible = Number(document.getElementById("inspeccion-combustible").value);
        const observaciones =document.getElementById("inspeccion-observaciones").value.trim();

        if(!Number.isInteger(kilometraje) || kilometraje < 0) {
            mostrarMensaje("El kilometraje debe ser un entero igual o mayor a cero.");
            return;
        }

        if(!Number.isInteger(nivelCombustible) || nivelCombustible < 0 || nivelCombustible > 100) {
            mostrarMensaje("El nivel de combustible debe estar entre 0 y 100.");
            return;
        }

        if(renta.inspecciones.some(i => i.tipo === tipoInspeccionActual)) {
            mostrarMensaje("Esta inspección ya fue registrada.");
            return;
        }

        try {
            // Primero se persiste la inspección.
            await registrarInspeccionAPI(renta.id, {
                tipo: tipoInspeccionActual,
                kilometraje,
                nivelCombustible,
                observaciones
            });

            cerrarModal(modalInspeccion);

            await recargarDatos();

            if (!modalDetalle.hidden) {
                abrirDetalleRenta(renta.id);
            }

            mostrarMensaje(`Inspección de ${tipoInspeccionActual.toLowerCase()} registrada correctamente.`);

        } catch (error) {
            console.error("Error al registrar inspección:", error);
            await recargarDatos();
            mostrarMensaje(error.message || "No fue posible completar el proceso de inspección.");
        }
    }

    // ==========================================
    // CANCELAR RESERVACIÓN
    // ==========================================

    async function cancelarRenta(id) {

        const renta = obtenerRenta(id);

        if (!renta || renta.estado !== "Reservada") {
            mostrarMensaje("Solo puedes cancelar rentas reservadas.");
            return;
        }

        const confirmar = confirm(
            "¿Estás seguro de cancelar esta reservación?"
        );

        if (!confirmar) return;

        try {

            await cancelarRentaAPI(id);

            await recargarDatos();

            if (!modalDetalle.hidden) {
                cerrarModal(modalDetalle);
            }

            mostrarMensaje("La reservación fue cancelada correctamente.");

        } catch (error) {

            console.error("Error al cancelar renta:", error);

            mostrarMensaje(
                error.message || "No fue posible cancelar la reservación."
            );
        }
    }

    // ==========================================
    // API COMPARTIDA CON INSPECCIONES
    // ==========================================

    // IMPORTANTE:
    // Estas dos consultas ahora son asíncronas porque
    // los datos proceden del backend.

    
datos.registrar("obtenerInspeccionesRenta", async function() {

    return rentas.flatMap(renta => {

        const cliente = obtenerCliente(renta.idCliente);
        const vehiculo = obtenerVehiculo(renta.idVehiculo);

        return (renta.inspecciones || []).map(inspeccion => ({

            idInspeccion: inspeccion.id,

            folioInspeccion:
                generarFolio("INS", inspeccion.id),

            idRenta: renta.id,

            folioRenta:
                generarFolio("REN", renta.id),

            idCliente: renta.idCliente,
            nombreCliente: nombreCliente(cliente),

            idVehiculo: renta.idVehiculo,
            nombreVehiculo: obtenerNombreVehiculo(vehiculo),
            placas: vehiculo?.placas || "",

            tipo: inspeccion.tipo,
            fechaHora: inspeccion.fechaHora,
            kilometraje: inspeccion.kilometraje,
            nivelCombustible: inspeccion.nivelCombustible,
            observaciones: inspeccion.observaciones || "",

            estadoRenta: renta.estado,

            fechaHoraInicio: renta.fechaHoraInicio,
            fechaHoraDevPrevista: renta.fechaHoraDevPrevista,
            fechaHoraDevReal: renta.fechaHoraDevReal
        }));
    });
});

datos.registrar("obtenerRentasParaInspecciones", async function() {

    return rentas.map(renta => {

        const cliente = obtenerCliente(renta.idCliente);
        const vehiculo = obtenerVehiculo(renta.idVehiculo);

        return {

            id: renta.id,

            folioRenta:
                generarFolio("REN", renta.id),

            idCliente: renta.idCliente,
            nombreCliente: nombreCliente(cliente),

            idVehiculo: renta.idVehiculo,
            nombreVehiculo: obtenerNombreVehiculo(vehiculo),
            placas: vehiculo?.placas || "",

            estado: renta.estado,

            fechaHoraInicio: renta.fechaHoraInicio,
            fechaHoraDevPrevista: renta.fechaHoraDevPrevista,
            fechaHoraDevReal: renta.fechaHoraDevReal,

            inspecciones: (renta.inspecciones || []).map(
                inspeccion => ({ ...inspeccion })
            )
        };
    });
});


    datos.registrar("iniciarInspeccionRenta", function(id, tipo) {

        const renta = obtenerRenta(id);

        if (!renta) {
            mostrarMensaje("No se encontró la renta seleccionada.");
            return false;
        }

        if (tipo !== "Entrega" && tipo !== "Devolución") {
            mostrarMensaje("El tipo de inspección no es válido.");
            return false;
        }

        if (tipo === "Entrega" && renta.estado !== "Reservada") {
            mostrarMensaje("La renta ya no se encuentra reservada.");
            return false;
        }

        if (tipo === "Devolución" && renta.estado !== "Activa") {
            mostrarMensaje("La renta no se encuentra activa.");
            return false;
        }

        const yaExiste = renta.inspecciones.some(
            inspeccion => inspeccion.tipo === tipo
        );

        if (yaExiste) {
            mostrarMensaje("Esta inspección ya fue registrada.");
            return false;
        }

        abrirInspeccion(id, tipo);

        return true;
    });

    // ==========================================
    // EVENTOS
    // ==========================================

    document.getElementById("btn-habilitar-vehiculo")
        .addEventListener("click", () => {

            formularioHabilitar.reset();
            actualizarSelectorVehiculosHabilitar();
            abrirModal(modalHabilitar);
        });

    document.getElementById("btn-nueva-renta")
        .addEventListener("click", abrirNuevaRenta);

    formularioHabilitar.addEventListener("submit", async evento => {

        evento.preventDefault();

        const idVehiculo = Number(selectorVehiculoHabilitar.value);
        const categoria = document.getElementById("categoria-renta").value;
        const tarifa = Number(
            document.getElementById("tarifa-diaria-renta").value
        );

        if (
            !idVehiculo ||
            !categoria ||
            !Number.isFinite(tarifa) ||
            tarifa <= 0
        ) {
            mostrarMensaje("Completa todos los campos correctamente.");
            return;
        }

        await habilitarVehiculo(idVehiculo, categoria, tarifa);
    });

    formularioRenta.addEventListener("submit", registrarRenta);
    formularioInspeccion.addEventListener("submit", guardarInspeccion);

    [
        selectorVehiculoRenta,
        fechaInicio,
        fechaFin
    ].forEach(elemento => {
        elemento.addEventListener("change", actualizarResumenRenta);
    });

    fechaInicio.addEventListener("change", () => {
        fechaFin.min = fechaInicio.value;

        // Si aún no hay devolución, se propone el inicio más la duración
        // predeterminada definida en Configuración (1 día por omisión).
        if (fechaInicio.value && !fechaFin.value) {

            const dias = Number(
                window.AutomeriConfiguracion?.obtener()
                    .duracionPredeterminadaRenta
            ) || 1;

            const propuesta = new Date(fechaInicio.value);
            propuesta.setDate(propuesta.getDate() + dias);

            if (Number.isFinite(propuesta.getTime())) {
                fechaFin.value = utilidades.obtenerFechaHoraLocal(propuesta);
            }
        }

        actualizarResumenRenta();
    });

    buscador.addEventListener("input", renderizarRentas);
    filtroEstado.addEventListener("change", renderizarRentas);

    // Delegación de eventos para las tablas y acciones dinámicas.
    document.addEventListener("click", evento => {

        const botonCerrar = evento.target.closest("[data-cerrar-modal]");

        if (botonCerrar) {

            const modal = document.getElementById(
                botonCerrar.dataset.cerrarModal
            );

            if (modal) cerrarModal(modal);

            return;
        }

        const boton = evento.target.closest("[data-accion]");

        if (!boton) return;

        const accion = boton.dataset.accion;
        const id = Number(boton.dataset.id);

        if (accion === "retirar") retirarVehiculo(id);
        if (accion === "detalle") abrirDetalleRenta(id);
        if (accion === "cancelar") cancelarRenta(id);
        if (accion === "entrega") abrirInspeccion(id, "Entrega");
        if (accion === "devolucion") abrirInspeccion(id, "Devolución");

        if (accion === "entrega-detalle") {
            cerrarModal(modalDetalle);
            abrirInspeccion(id, "Entrega");
        }

        if (accion === "devolucion-detalle") {
            cerrarModal(modalDetalle);
            abrirInspeccion(id, "Devolución");
        }
    });

    // Cerrar modal al hacer clic en el fondo.
    [
        modalHabilitar,
        modalNuevaRenta,
        modalDetalle,
        modalInspeccion
    ].forEach(modal => {

        modal.addEventListener("click", evento => {

            if (evento.target === modal) {
                cerrarModal(modal);
            }
        });
    });

    // Mantener sincronizados los datos cuando cambian otros módulos.
    document.addEventListener("vehiculos:actualizados", async () => {

        try {
            vehiculos = await obtenerVehiculosAPI();

            vehiculosHabilitados = vehiculos
                .filter(vehiculo => vehiculo.habilitadoRenta)
                .map(vehiculo => ({
                    idVehiculo: Number(vehiculo.id),
                    categoria: vehiculo.categoriaRenta,
                    tarifaDiaria: Number(vehiculo.tarifaDiaria)
                }));

            renderizarVehiculosHabilitados();
            renderizarRentas();

        } catch (error) {
            console.error("Error al actualizar vehículos:", error);
        }
    });

    document.addEventListener("clientes:actualizados", async () => {

        try {
            clientes = await obtenerClientesAPI();
            cargarClientesYEmpleados();
            renderizarRentas();
        } catch (error) {
            console.error("Error al actualizar clientes:", error);
        }
    });

    document.addEventListener("empleados:actualizados", async () => {

        try {
            empleados = await obtenerEmpleadosAPI();
            cargarClientesYEmpleados();
            renderizarRentas();
        } catch (error) {
            console.error("Error al actualizar empleados:", error);
        }
    });

    // El cargador espera esta carga antes de iniciar Ventas e Inspecciones,
    // que dependen de los datos compartidos por Rentas.
    await cargarDatosIniciales();
}


// El cargador de módulos puede seguir invocando
// esta función mediante window.
window.inicializarModuloRentas = inicializarModuloRentas;