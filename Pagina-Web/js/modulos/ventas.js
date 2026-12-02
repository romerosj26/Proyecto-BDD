
// import {
//     obtenerVentasAPI,
//     registrarVentaAPI
// } from "../servicios/ventas.service.js";

// import { obtenerVehiculosAPI } from "../servicios/vehiculos.service.js";
// import { obtenerClientesAPI } from "../servicios/clientes.service.js";
// import { obtenerEmpleadosAPI } from "../servicios/empleados.service.js";
// import { obtenerUsuarioSesion } from "../servicios/sesion.service.js";

// let escuchasGlobales = [];

// async function inicializarModuloVentas() {
//     const datos = window.AutomeriDatos;

//     if(!datos ||
//         typeof datos.obtenerClientes !== "function" ||
//         typeof datos.obtenerEmpleados !== "function" ||
//         typeof datos.obtenerVehiculos !== "function" ||
//         typeof datos.recargarVehiculos !== "function"
//     ) {
//         console.error("No están disponibles las interfaces compartidas de AutomeriDatos.");
//         return;
//     }

//     escuchasGlobales.forEach(([evento, funcion]) => 
//         document.addEventListener(evento, funcion)
//     );
//     escuchasGlobales = [];

//     const cuerpoTabla = document.getElementById("cuerpo-tabla-ventas");
//     const modal = document.getElementById("modal-venta");
//     const formulario = document.getElementById("formulario-venta");

//     const btnNueva = document.getElementById("btn-nueva-venta");
//     const btnCerrar = document.getElementById("cerrar-modal-venta");
//     const btnCerrarSecundario = document.getElementById("cerrar-venta-secundario");
//     const btnCancelar = document.getElementById("cancelar-venta");
//     const btnGuardar = document.getElementById("guardar-venta");
//     const btnAgregarVehiculo = document.getElementById("agregar-vehiculo-venta");

//     const buscar = document.getElementById("buscar-venta");
//     const filtroCliente = document.getElementById("filtro-cliente-venta");
//     const filtroAnio = document.getElementById("filtro-anio-venta");

//     const selectCliente = document.getElementById("venta-cliente");
//     const selectEmpleado = document.getElementById("venta-empleado");
//     const selectVehiculo = document.getElementById("venta-vehiculo");
//     const fecha = document.getElementById("venta-fecha");

//     const cuerpoCarrito = document.getElementById("cuerpo-carrito-venta");
//     const carritoVacio = document.getElementById("carrito-vacio");
//     const importeTotal = document.getElementById("venta-importe-total");

//     const contador = document.getElementById("contador-ventas");
//     const sinResultados = document.getElementById("sin-resultados-ventas");

//     // Indicadores
//     const indicadorTotal = document.getElementById("total-ventas");
//     const indicadorIngresos = document.getElementById("ingresos-ventas");
//     const indicadorVehiculos = document.getElementById("ventas-vehiculos-vendidos");
//     const indicadorPromedio = document.getElementById("ticket-promedio");

//     // Encabezado del modal
//     const modalSubtitulo = document.getElementById("modal-venta-subtitulo");
//     const modalTitulo = document.getElementById("modal-venta-titulo");
//     const modalDescripcion = document.getElementById("modal-venta-descripcion");

//     // ========================================
//     // ESTADO DEL MÓDULO
//     // ========================================
//     let ventas = [];
//     let clientes = [];
//     let empleados = [];
//     let vehiculos = [];

//     // let ventaSeleccionadaId = null;
//     let modo = "registro";
//     const usuario = obtenerUsuarioSesion();

//     // Vehículos seleccionados en el formulario.
//     let carrito = [];

//     // ========================================
//     // FUNCIONES AUXILIARES
//     // ========================================
//     const {
//         formatoMoneda,
//         escaparHTML,
//         obtenerFechaLocal,
//         formatearFechaCorta: formatearFecha
//     } = window.AutomeriUtilidades;

//     // function obtenerClientes() {
//     //     return datos.obtenerClientes();
//     // }

//     // function obtenerEmpleados() {
//     //     return datos.obtenerEmpleados();
//     // }

//     // function obtenerVehiculos() {
//     //     return datos.obtenerVehiculos();
//     // }

//     function obtenerClientes() {
//         return clientes;
//     }

//     function obtenerEmpleados() {
//         return empleados;
//     }

//     function obtenerVehiculos() {
//         return vehiculos;
//     }

//     function obtenerCliente(id) {
//         return obtenerClientes().find(cliente =>
//             Number(cliente.id) === Number(id)
//         );
//     }

//     function obtenerEmpleado(id) {
//         return obtenerEmpleados().find(empleado =>
//             Number(empleado.id) === Number(id)
//         );
//     }

//     function obtenerVehiculo(id) {
//         return obtenerVehiculos().find(vehiculo =>
//             Number(vehiculo.id) === Number(id)
//         );
//     }

//     function nombreCliente(cliente) {
//         if (!cliente) return "Cliente no disponible";

//         return [
//             cliente.nombre,
//             cliente.apellido_paterno,
//             cliente.apellido_materno
//         ].filter(Boolean).join(" ");
//     }

//     function nombreEmpleadoPorId(id) {
//         const empleado = obtenerEmpleado(id);

//         if (empleado) return nombreEmpleado(empleado);

//         if (usuario && Number(usuario.idempleado) === Number(id)) {
//             return usuario.nombre;
//         }

//         return "Empleado no disponible";
//     }

//     function nombreEmpleado(empleado) {
//         if (!empleado) return "Empleado no disponible";
//         return [
//             empleado.nombre,
//             empleado.apellidoPaterno,
//             empleado.apellidoMaterno
//         ].filter(Boolean).join(" ");
//     }

//     function nombreVehiculo(vehiculo) {
//         if (!vehiculo) return "Vehículo no disponible";
//         return `${vehiculo.nombre} ${vehiculo.anio}`;
//     }

//     function obtenerImporte(carritoActual) {
//         return carritoActual.reduce((total, detalle) => total + Number(detalle.precioAplicado), 0);
//     }

//     function obtenerVenta(id) {
//         return ventas.find(venta => Number(venta.idVenta) === Number(id));
//     }

//     // ========================================
//     // SELECTORES
//     // ========================================
//     function cargarClientes() {
//         const clientes = obtenerClientes();
//         const seleccionAnterior = selectCliente.value;

//         selectCliente.innerHTML = `<option value="">Selecciona un cliente</option>`;

//         clientes.forEach(cliente => {
//                 const opcion = document.createElement("option");
//                 opcion.value = cliente.id;
//                 opcion.textContent = nombreCliente(cliente);
//                 selectCliente.appendChild(opcion);
//             });

//         if(seleccionAnterior && Array.from(selectCliente.options).some(opcion => opcion.value === seleccionAnterior)) {
//             selectCliente.value = seleccionAnterior;
//         }
//     }

//     function prepararSelectorEmpleado(texto) {
//         selectEmpleado.innerHTML = "";

//         const opcion = document.createElement("option");
//         opcion.value = "";
//         opcion.textContent = texto;

//         selectEmpleado.appendChild(opcion);
//         selectEmpleado.value = "";
//         selectEmpleado.disabled = true;
//     }

//     function cargarFiltroClientes() {
//         const seleccionAnterior = filtroCliente.value;

//         filtroCliente.innerHTML = `<option value="">Todos los clientes</option>`;

//         obtenerClientes().forEach(cliente => {
//             const opcion = document.createElement("option");

//             opcion.value = cliente.id;
//             opcion.textContent = nombreCliente(cliente);

//             filtroCliente.appendChild(opcion);
//         });

//         filtroCliente.value = seleccionAnterior;
//     }

//     function cargarFiltroAnios() {
//         const seleccionAnterior = filtroAnio.value;
//         const anios = [...new Set(ventas.map(venta => venta.fecha.substring(0, 4)))].sort((a, b) => b - a);

//         filtroAnio.innerHTML = `<option value="">Todos los años</option>`;

//         anios.forEach(anio => {
//             const opcion = document.createElement("option");

//             opcion.value = anio;
//             opcion.textContent = anio;

//             filtroAnio.appendChild(opcion);
//         });

//         filtroAnio.value = seleccionAnterior;
//     }

//     // ========================================
//     // VEHÍCULOS DISPONIBLES
//     // ========================================
//     function obtenerVehiculosElegibles() {
//         const vehiculos = obtenerVehiculos();
//         return vehiculos.filter(vehiculo => {
//             const estaDisponible = vehiculo.estado === "Disponible";
//             const perteneceAVentaActual = idsOriginales.includes(Number(vehiculo.id));
//             const tieneCondicionValida = ["Nuevo", "Usado"].includes(vehiculo.condicion);
//             return ((estaDisponible || perteneceAVentaActual) && tieneCondicionValida);
//         });
//     }

//     function cargarVehiculosDisponibles() {
//         const seleccionAnterior = selectVehiculo.value;

//         selectVehiculo.innerHTML = `<option value="">Selecciona un vehículo</option>`;

//         const vehiculos = obtenerVehiculosElegibles();

//         vehiculos.forEach(vehiculo => {
//             // No mostrar vehículos que ya están en el carrito.
//             if(carrito.some(detalle => Number(detalle.idVehiculo) === Number(vehiculo.id))) {
//                 return;
//             }

//             const opcion = document.createElement("option");

//             opcion.value = vehiculo.id;
//             opcion.textContent = `${nombreVehiculo(vehiculo)} · ${vehiculo.condicion} · ${formatoMoneda(vehiculo.precio)}`;
//             selectVehiculo.appendChild(opcion);
//         });

//         if(seleccionAnterior && Array.from(selectVehiculo.options).some(opcion =>
//             opcion.value === seleccionAnterior)) {
//                 selectVehiculo.value = seleccionAnterior;
//         }

//         btnAgregarVehiculo.disabled = modo === "consulta" || selectVehiculo.options.length <= 1;
//     }

//     // ========================================
//     // CARRITO DE VEHÍCULOS
//     // ========================================
//     function renderizarCarrito() {
//         cuerpoCarrito.innerHTML = "";
//         carritoVacio.hidden = carrito.length > 0;
//         carrito.forEach(detalle => {
//             const vehiculo = obtenerVehiculo(detalle.idVehiculo);
//             const fila = document.createElement("tr");

//             fila.innerHTML = `
//                 <td>
//                     <div class="informacion-venta">
//                         <strong>${escaparHTML(nombreVehiculo(vehiculo))}</strong>
//                         <span>VIN: ${escaparHTML(vehiculo?.vin || "")}</span>
//                     </div>
//                 </td>
//                 <td>${escaparHTML(vehiculo?.condicion || "")}</td>
//                 <td>${formatoMoneda(detalle.precioAplicado)}</td>
//                 <td>
//                     <button type="button" class="btn-quitar-vehiculo" 
//                         data-quitar-vehiculo="${detalle.idVehiculo}"
//                         aria-label="Quitar vehículo"
//                         ${modo === "consulta" ? "hidden" : ""}>
//                         <i class="bi bi-trash3"></i>
//                     </button>
//                 </td>`;

//             cuerpoCarrito.appendChild(fila);
//         });

//         importeTotal.textContent = formatoMoneda(obtenerImporte(carrito));
//         cargarVehiculosDisponibles();
//     }

//     function agregarVehiculo() {
//         const idVehiculo = Number(selectVehiculo.value);

//         if(!idVehiculo) {
//             alert("Selecciona un vehículo.");
//             return;
//         }

//         const vehiculo = obtenerVehiculo(idVehiculo);

//         if (!vehiculo) {
//             alert("No se encontró el vehículo seleccionado.");
//             return;
//         }

//         if(carrito.some(detalle => Number(detalle.idVehiculo) === idVehiculo)) {
//             alert("Este vehículo ya está agregado a la venta.");
//             return;
//         }

//         const esDeVentaActual = modo === "edicion" &&
//             obtenerVenta(ventaSeleccionadaId)?.detalles.some(detalle =>
//                 Number(detalle.idVehiculo) === idVehiculo
//             );

//         if (vehiculo.estado !== "Disponible" && !esDeVentaActual) {
//             alert("Este vehículo ya no está disponible.");
//             return;
//         }

//         if (!["Nuevo", "Usado"].includes(vehiculo.condicion)) {
//             alert("El vehículo no tiene una condición válida.");
//             return;
//         }

//         carrito.push({
//             idVehiculo,
//             precioAplicado: Number(vehiculo.precio)
//         });

//         renderizarCarrito();
//     }

//     function quitarVehiculo(idVehiculo) {
//         carrito = carrito.filter(detalle =>
//             Number(detalle.idVehiculo) !== Number(idVehiculo)
//         );

//         renderizarCarrito();
//     }

//     // ========================================
//     // INDICADORES
//     // ========================================
//     function actualizarIndicadores() {
//         const total = ventas.length;
//         const ingresos = ventas.reduce((suma, venta) => suma + Number(venta.importeTotal), 0);
//         const cantidadVehiculos = ventas.reduce((suma, venta) => suma + venta.detalles.length,0);
//         const promedio = total > 0 ? ingresos / total : 0;

//         indicadorTotal.textContent = total;
//         indicadorIngresos.textContent = formatoMoneda(ingresos);
//         indicadorVehiculos.textContent = cantidadVehiculos;
//         indicadorPromedio.textContent = formatoMoneda(promedio);
//     }

//     // ========================================
//     // TABLA DE VENTAS
//     // ========================================
//     function renderizarVentas() {
//         cuerpoTabla.innerHTML = "";

//         const termino = buscar.value.trim().toLowerCase();
//         const clienteFiltro = filtroCliente.value;
//         const anioFiltro = filtroAnio.value;
//         const ventasFiltradas = ventas.filter(venta => {
//             const cliente = obtenerCliente(venta.idCliente);
//             // const empleado = obtenerEmpleado(venta.idEmpleado);
//             const textoBusqueda = [
//                 `VTA-${String(venta.idVenta).padStart(4, "0")}`,
//                 venta.idVenta,
//                 nombreCliente(cliente),
//                 nombreEmpleadoPorId(venta.idEmpleado)
//             ].join(" ").toLowerCase();

//             const coincideBusqueda = textoBusqueda.includes(termino);
//             const coincideCliente = !clienteFiltro || Number(venta.idCliente) === Number(clienteFiltro);
//             const coincideAnio = !anioFiltro || venta.fecha.startsWith(anioFiltro);

//             return coincideBusqueda && coincideCliente && coincideAnio;
//         });

//         ventasFiltradas.forEach(venta => {
//             const cliente = obtenerCliente(venta.idCliente);
//             const fila = document.createElement("tr");

//             fila.innerHTML = `
//                 <td>
//                     <span class="folio-venta">
//                         VTA-${String(venta.idVenta).padStart(4, "0")}
//                     </span>
//                 </td>
//                 <td>
//                     <div class="informacion-venta">
//                         <strong>${escaparHTML(nombreCliente(cliente))}</strong>
//                     </div>
//                 </td>
//                 <td>${escaparHTML(nombreEmpleadoPorId(venta.idEmpleado))}</td>
//                 <td>${formatearFecha(venta.fecha)}</td>
//                 <td>${venta.detalles.length}</td>
//                 <td>
//                     <span class="importe-venta">
//                         ${formatoMoneda(venta.importeTotal)}
//                     </span>
//                 </td>
//                 <td>
//                     <div class="acciones-venta">
//                         <button type="button" class="btn-accion"
//                             data-accion="consultar"
//                             data-id="${venta.idVenta}"
//                             title="Consultar venta">
//                             <i class="bi bi-eye"></i>
//                         </button>
//                         <buttontype="button" class="btn-accion"
//                             data-accion="editar"
//                             data-id="${venta.idVenta}"
//                             title="Editar venta">
//                             <i class="bi bi-pencil"></i>
//                         </buttontype=>
//                         <button type="button" class="btn-accion btn-accion-eliminar"
//                             data-accion="eliminar"
//                             data-id="${venta.idVenta}"
//                             title="Eliminar venta">
//                             <i class="bi bi-trash3"></i>
//                         </button>
//                     </div>
//                 </td>`;
//             cuerpoTabla.appendChild(fila);
//         });

//         contador.textContent = `${ventasFiltradas.length} ${ventasFiltradas.length === 1 ? "venta" : "ventas"}`;
//         sinResultados.hidden = ventasFiltradas.length > 0;

//         actualizarIndicadores();
//         cargarFiltroAnios();
//     }

//     // ========================================
//     // MODAL
//     // ========================================
//     // function establecerModoModal(nuevoModo) {
//     //     modo = nuevoModo;

//     //     const esConsulta = modo === "consulta";
//     //     const campos = formulario.querySelectorAll("input, select");

//     //     campos.forEach(campo => {
//     //         campo.disabled = esConsulta;
//     //     });

//     //     btnAgregarVehiculo.hidden = esConsulta;
//     //     btnGuardar.hidden = esConsulta;

//     //     btnCancelar.hidden = !esEdicion;

//     //     if (modo === "registro") {

//     //         modalSubtitulo.textContent = "REGISTRO DE VENTA";
//     //         modalTitulo.textContent = "Nueva venta";
//     //         modalDescripcion.textContent =
//     //             "Completa los datos para registrar una operación.";

//     //         btnGuardar.innerHTML =
//     //             '<i class="bi bi-check-lg"></i> Registrar venta';

//     //     } else if (esEdicion) {

//     //         modalSubtitulo.textContent = "EDICIÓN DE VENTA";
//     //         modalTitulo.textContent = "Modificar venta";
//     //         modalDescripcion.textContent =
//     //             "Actualiza los datos de la operación.";

//     //         btnGuardar.innerHTML =
//     //             '<i class="bi bi-check-lg"></i> Guardar cambios';

//     //     } else {

//     //         modalSubtitulo.textContent = "INFORMACIÓN DE LA VENTA";
//     //         modalTitulo.textContent = "Consultar venta";
//     //         modalDescripcion.textContent =
//     //             "Consulta los datos y vehículos de esta operación.";
//     //     }

//     //     cargarVehiculosDisponibles();
//     //     renderizarCarrito();
//     // }

//     function establecerModoModal(nuevoModo) {
//         modo = nuevoModo;

//         const esConsulta = modo === "consulta";

//         formulario.querySelectorAll("input, select").forEach(campo => {
//             campo.disabled = esConsulta;
//         });

//         fecha.readOnly = true;
//         fecha.disabled = true;
//         selectEmpleado.disabled = true;

//         btnAgregarVehiculo.hidden = esConsulta;
//         btnGuardar.hidden = esConsulta;
//         selectVehiculo.closest(".selector-vehiculo-venta").hidden = esConsulta;

//         if (esConsulta) {
//             modalSubtitulo.textContent = "INFORMACIÓN DE LA VENTA";
//             modalTitulo.textContent = "Consultar venta";
//             modalDescripcion.textContent = "Consulta los datos y vehículos de esta operación.";
//         } else {
//             modalSubtitulo.textContent = "REGISTRO DE VENTA";
//             modalTitulo.textContent = "Nueva venta";
//             modalDescripcion.textContent ="Completa los datos para registrar una operación.";
//         }
//         renderizarCarrito();
//     }

//     function abrirModal(nuevoModo, idVenta = null) {
//         cargarClientes();

//         if(nuevoModo === "registro") {
//             formulario.reset();
//             carrito = [];
//             selectCliente.value = "";
//             fecha.value = obtenerFechaLocal();
//             prepararSelectorEmpleado("Asignado al usuario autenticado");
//         }else {
//             const venta = obtenerVenta(idVenta);

//             if(!venta) {
//                 alert("No se encontró la venta.");
//                 return;
//             }

//             selectCliente.value = venta.idCliente;
//             fecha.value = venta.fecha;

//             prepararSelectorEmpleado(nombreEmpleadoPorId(venta.idEmpleado));

//             carrito = venta.detalles.map(detalle => ({
//                 idVehiculo: detalle.idVehiculo,
//                 precioAplicado: detalle.precioAplicado
//             }));
//         }

//         // Aplicar el modo después de cargar los valores.
//         establecerModoModal(nuevoModo);

//         modal.hidden = false;
//     }

//     function cerrarModal() {
//         modal.hidden = true;
//         formulario.reset();
//         carrito = [];
//         modo = "registro";
//         renderizarCarrito();
//     }

//     // ========================================
//     // VALIDACIONES Y GUARDADO
//     // ========================================

//     function validarVenta() {
//         if (!selectCliente.value) {
//             alert("Selecciona un cliente.");
//             return false;
//         }

//         if (!selectEmpleado.value) {
//             alert("Selecciona un empleado.");
//             return false;
//         }

//         if (!fecha.value) {
//             alert("Selecciona la fecha de la venta.");
//             return false;
//         }

//         if (carrito.length === 0) {
//             alert("Agrega al menos un vehículo a la venta.");
//             return false;
//         }

//         const cliente = obtenerCliente(selectCliente.value);

//         if (!cliente) {
//             alert("El cliente seleccionado ya no existe.");
//             return false;
//         }

//         // Cliente no tiene estado/activo en el esquema actual.
//         // La disponibilidad del cliente no se valida con un campo inexistente.

//         if (!obtenerEmpleado(selectEmpleado.value)) {
//             alert("El empleado seleccionado ya no existe.");
//             return false;
//         }

//         const ids = carrito.map(detalle =>
//             Number(detalle.idVehiculo)
//         );

//         if (new Set(ids).size !== ids.length) {
//             alert("No puedes agregar dos veces el mismo vehículo.");
//             return false;
//         }

//         const ventaOriginal = modo === "edicion"
//             ? obtenerVenta(ventaSeleccionadaId)
//             : null;

//         const idsOriginales = ventaOriginal
//             ? ventaOriginal.detalles.map(detalle =>
//                 Number(detalle.idVehiculo)
//             )
//             : [];

//         for (const detalle of carrito) {

//             const vehiculo = obtenerVehiculo(detalle.idVehiculo);

//             if (!vehiculo) {
//                 alert("Uno de los vehículos seleccionados ya no existe.");
//                 return false;
//             }

//             const perteneceAVentaActual =
//                 idsOriginales.includes(Number(vehiculo.id));

//             if (
//                 vehiculo.estado !== "Disponible" &&
//                 !perteneceAVentaActual
//             ) {
//                 alert(
//                     `El vehículo ${vehiculo.nombre} ya no está disponible.`
//                 );
//                 return false;
//             }

//             if (!["Nuevo", "Usado"].includes(vehiculo.condicion)) {
//                 alert("Uno de los vehículos no tiene condición válida.");
//                 return false;
//             }

//             if (
//                 !Number.isFinite(Number(detalle.precioAplicado)) ||
//                 Number(detalle.precioAplicado) < 0
//             ) {
//                 alert("Se encontró un precio aplicado no válido.");
//                 return false;
//             }
//         }

//         return true;
//     }

//     function emitirActualizaciones() {
//         document.dispatchEvent(new CustomEvent("ventas:actualizadas"));
//     }

//     async function guardarVenta(evento) {
//         evento.preventDefault();

//         if (modo !== "registro" || !validarVenta()) return;

//         btnGuardar.disabled = true;

//         const detalles = carrito.map((detalle, indice) => ({
//             numLinea: indice + 1,
//             idVehiculo: Number(detalle.idVehiculo),
//             precioAplicado: Number(detalle.precioAplicado)
//         }));

//         const importe = obtenerImporte(detalles);

//         if (modo === "registro") {
//             try {
//                 await registrarVentaAPI({
//                     idCliente: Number(selectCliente.value),
//                     vehiculos: carrito.map(detalle =>
//                         Number(detalle.idVehiculo)
//                     )
//                 });

//                 ventas = await obtenerVentasAPI();

//                 await datos.recargarVehiculos();

//             } catch (error) {
//                 console.error("Error al registrar la venta:", error);

//                 alert(
//                     error.message ||
//                     "No fue posible registrar la venta."
//                 );
//                 return;
//             }
//         }  else if (modo === "edicion") {

//             const venta = obtenerVenta(ventaSeleccionadaId);

//             if (!venta) {
//                 alert("No se encontró la venta que deseas modificar.");
//                 return;
//             }

//             const idsAnteriores = venta.detalles.map(detalle =>
//                 Number(detalle.idVehiculo)
//             );

//             const idsNuevos = detalles.map(detalle =>
//                 Number(detalle.idVehiculo)
//             );

//             // Liberar los vehículos retirados de la venta.
//             idsAnteriores
//                 .filter(id => !idsNuevos.includes(id))
//                 .forEach(id => {
//                     datos.actualizarEstadoVehiculo(id, "Disponible");
//                 });

//             // Marcar como vendidos los vehículos nuevos.
//             idsNuevos
//                 .filter(id => !idsAnteriores.includes(id))
//                 .forEach(id => {
//                     datos.actualizarEstadoVehiculo(id, "Vendido");
//                 });

//             venta.idCliente = Number(selectCliente.value);
//             venta.idEmpleado = Number(selectEmpleado.value);
//             venta.fecha = fecha.value;
//             venta.importeTotal = importe;
//             venta.detalles = detalles;
//         }

//         cerrarModal();

//         renderizarVentas();

//         document.dispatchEvent(
//             new CustomEvent("ventas:actualizadas")
//         );
//     }

//     // ========================================
//     // ELIMINAR VENTA
//     // ========================================
//     function eliminarVenta(idVenta) {

//         const venta = obtenerVenta(idVenta);

//         if (!venta) {
//             alert("No se encontró la venta.");
//             return;
//         }

//         const confirmar = confirm(
//             `¿Deseas eliminar la venta VTA-${String(idVenta).padStart(4, "0")}?\n\nLos vehículos regresarán al inventario como disponibles.`
//         );

//         if (!confirmar) return;

//         // Liberar los vehículos.
//         venta.detalles.forEach(detalle => {

//             datos.actualizarEstadoVehiculo(
//                 detalle.idVehiculo,
//                 "Disponible"
//             );

//         });

//         ventas = ventas.filter(venta =>
//             Number(venta.idVenta) !== Number(idVenta)
//         );

//         renderizarVentas();

//         document.dispatchEvent(
//             new CustomEvent("ventas:actualizadas")
//         );
//     }

//     // ========================================
//     // EVENTOS
//     // ========================================

//     btnNueva.addEventListener("click", () => {
//         abrirModal("registro");
//     });

//     btnCerrar.addEventListener("click", cerrarModal);

//     btnCerrarSecundario.addEventListener("click", cerrarModal);

//     btnCancelar.addEventListener("click", cerrarModal);

//     btnAgregarVehiculo.addEventListener("click", agregarVehiculo);

//     formulario.addEventListener("submit", guardarVenta);

//     cuerpoCarrito.addEventListener("click", evento => {

//         const boton = evento.target.closest("[data-quitar-vehiculo]");

//         if (!boton) return;

//         quitarVehiculo(boton.dataset.quitarVehiculo);
//     });

//     cuerpoTabla.addEventListener("click", evento => {

//         const boton = evento.target.closest("[data-accion]");

//         if (!boton) return;

//         const accion = boton.dataset.accion;
//         const idVenta = Number(boton.dataset.id);

//         if (accion === "consultar") {
//             abrirModal("consulta", idVenta);
//         }

//         if (accion === "editar") {
//             abrirModal("edicion", idVenta);
//         }

//         if (accion === "eliminar") {
//             eliminarVenta(idVenta);
//         }
//     });

//     buscar.addEventListener("input", renderizarVentas);

//     filtroCliente.addEventListener("change", renderizarVentas);

//     filtroAnio.addEventListener("change", renderizarVentas);

//     // Cerrar al hacer clic fuera del modal.
//     modal.addEventListener("click", evento => {

//         if (evento.target === modal) {
//             cerrarModal();
//         }
//     });

//     // ========================================
//     // INICIALIZACIÓN
//     // ========================================

//     try {
//         ventas = await obtenerVentasAPI();

//         cargarFiltroClientes();
//         cargarFiltroAnios();
//         renderizarVentas();

//         console.log("Módulo de Ventas inicializado correctamente.");

//     } catch (error) {
//         console.error("Error al cargar las ventas:", error);
//         throw error;
//     }
// }

// window.inicializarModuloVentas = inicializarModuloVentas;

import {
    obtenerVentasAPI,
    registrarVentaAPI
} from "../servicios/ventas.service.js";

import { obtenerVehiculosAPI } from "../servicios/vehiculos.service.js";
import { obtenerClientesAPI } from "../servicios/clientes.service.js";
import { obtenerEmpleadosAPI } from "../servicios/empleados.service.js";
import { obtenerUsuarioSesion } from "../servicios/sesion.service.js";

// Escuchas globales registradas por la última inicialización.
// Se retiran al volver a cargar el módulo para no duplicarlas.
let escuchasGlobales = [];

async function inicializarModuloVentas() {

    if (!window.AutomeriUtilidades) {
        console.error("AutomeriUtilidades no está disponible.");
        return;
    }

    escuchasGlobales.forEach(([evento, funcion]) =>
        document.removeEventListener(evento, funcion)
    );
    escuchasGlobales = [];

    const cuerpoTabla = document.getElementById("cuerpo-tabla-ventas");
    const modal = document.getElementById("modal-venta");
    const formulario = document.getElementById("formulario-venta");

    const btnNueva = document.getElementById("btn-nueva-venta");
    const btnCerrar = document.getElementById("cerrar-modal-venta");
    const btnCerrarSecundario = document.getElementById("cerrar-venta-secundario");
    const btnGuardar = document.getElementById("guardar-venta");
    const btnAgregarVehiculo = document.getElementById("agregar-vehiculo-venta");

    const buscar = document.getElementById("buscar-venta");
    const filtroCliente = document.getElementById("filtro-cliente-venta");
    const filtroAnio = document.getElementById("filtro-anio-venta");

    const selectCliente = document.getElementById("venta-cliente");
    const selectEmpleado = document.getElementById("venta-empleado");
    const selectVehiculo = document.getElementById("venta-vehiculo");
    const fecha = document.getElementById("venta-fecha");

    const cuerpoCarrito = document.getElementById("cuerpo-carrito-venta");
    const carritoVacio = document.getElementById("carrito-vacio");
    const importeTotal = document.getElementById("venta-importe-total");

    const contador = document.getElementById("contador-ventas");
    const sinResultados = document.getElementById("sin-resultados-ventas");

    // Indicadores
    const indicadorTotal = document.getElementById("total-ventas");
    const indicadorIngresos = document.getElementById("ingresos-ventas");
    const indicadorVehiculos = document.getElementById("ventas-vehiculos-vendidos");
    const indicadorPromedio = document.getElementById("ticket-promedio");

    // Encabezado del modal
    const modalSubtitulo = document.getElementById("modal-venta-subtitulo");
    const modalTitulo = document.getElementById("modal-venta-titulo");
    const modalDescripcion = document.getElementById("modal-venta-descripcion");

    // ========================================
    // ESTADO DEL MÓDULO
    // ========================================
    let ventas = [];
    let clientes = [];
    let empleados = [];
    let vehiculos = [];

    let modo = "registro";
    const usuario = obtenerUsuarioSesion();

    // Vehículos seleccionados en el formulario.
    let carrito = [];

    // ========================================
    // FUNCIONES AUXILIARES
    // ========================================

    const {
        formatoMoneda,
        escaparHTML,
        obtenerFechaLocal,
        formatearFechaCorta: formatearFecha
    } = window.AutomeriUtilidades;

    function obtenerClientes() {
        return clientes;
    }

    function obtenerEmpleados() {
        return empleados;
    }

    function obtenerVehiculos() {
        return vehiculos;
    }

    function obtenerCliente(id) {
        return obtenerClientes().find(cliente =>
            Number(cliente.id) === Number(id)
        );
    }

    function obtenerEmpleado(id) {
        return obtenerEmpleados().find(empleado =>
            Number(empleado.id) === Number(id)
        );
    }

    function obtenerVehiculo(id) {
        return obtenerVehiculos().find(vehiculo =>
            Number(vehiculo.id) === Number(id)
        );
    }

    function nombreCliente(cliente) {
        if (!cliente) return "Cliente no disponible";

        return [
            cliente.nombre,
            cliente.apellido_paterno,
            cliente.apellido_materno
        ].filter(Boolean).join(" ");
    }

    function nombreEmpleadoPorId(id) {
        const empleado = obtenerEmpleado(id);

        if (empleado) return nombreEmpleado(empleado);

        // Los empleados no pueden consultar /empleados, pero sus
        // propias ventas se muestran con el nombre de su sesión.
        if (usuario && Number(usuario.idempleado) === Number(id)) {
            return usuario.nombre;
        }

        return "Empleado no disponible";
    }

    function nombreEmpleado(empleado) {
        if (!empleado) return "Empleado no disponible";

        return [
            empleado.nombre,
            empleado.apellidoPaterno,
            empleado.apellidoMaterno
        ].filter(Boolean).join(" ");
    }

    function nombreVehiculo(vehiculo) {
        if (!vehiculo) return "Vehículo no disponible";

        return `${vehiculo.nombre} ${vehiculo.anio}`;
    }

    function obtenerImporte(carritoActual) {
        return carritoActual.reduce(
            (total, detalle) => total + Number(detalle.precioAplicado),
            0
        );
    }

    function obtenerVenta(id) {
        return ventas.find(venta =>
            Number(venta.idVenta) === Number(id)
        );
    }

    // ========================================
    // SELECTORES
    // ========================================
    function cargarClientes() {
        const clientes = obtenerClientes();
        const seleccionAnterior = selectCliente.value;

        selectCliente.innerHTML = `<option value="">Selecciona un cliente</option>`;

        clientes
            .forEach(cliente => {
                const opcion = document.createElement("option");
                opcion.value = cliente.id;
                opcion.textContent = nombreCliente(cliente);

                selectCliente.appendChild(opcion);
            });

        if (
            seleccionAnterior &&
            Array.from(selectCliente.options).some(opcion =>
                opcion.value === seleccionAnterior
            )
        ) {
            selectCliente.value = seleccionAnterior;
        }
    }

    function prepararSelectorEmpleado(texto) {

        // El backend asigna el empleado autenticado; el selector
        // solo informa y no se puede modificar (igual que en Rentas).
        selectEmpleado.innerHTML = "";

        const opcion = document.createElement("option");
        opcion.value = "";
        opcion.textContent = texto;

        selectEmpleado.appendChild(opcion);
        selectEmpleado.value = "";
        selectEmpleado.disabled = true;
    }

    function cargarFiltroClientes() {

        const seleccionAnterior = filtroCliente.value;

        filtroCliente.innerHTML = `
            <option value="">Todos los clientes</option>
        `;

        obtenerClientes().forEach(cliente => {
            const opcion = document.createElement("option");

            opcion.value = cliente.id;
            opcion.textContent = nombreCliente(cliente);

            filtroCliente.appendChild(opcion);
        });

        filtroCliente.value = seleccionAnterior;
    }

    function cargarFiltroAnios() {

        const seleccionAnterior = filtroAnio.value;

        const anios = [...new Set(
            ventas.map(venta => venta.fecha.substring(0, 4))
        )].sort((a, b) => b - a);

        filtroAnio.innerHTML = `
            <option value="">Todos los años</option>
        `;

        anios.forEach(anio => {
            const opcion = document.createElement("option");

            opcion.value = anio;
            opcion.textContent = anio;

            filtroAnio.appendChild(opcion);
        });

        filtroAnio.value = seleccionAnterior;
    }

    // ========================================
    // VEHÍCULOS DISPONIBLES
    // ========================================

    function obtenerVehiculosElegibles() {

        return obtenerVehiculos().filter(vehiculo =>
            vehiculo.estado === "Disponible" &&
            vehiculo.habilitadoVenta &&
            ["Nuevo", "Usado"].includes(vehiculo.condicion)
        );
    }

    function cargarVehiculosDisponibles() {

        const seleccionAnterior = selectVehiculo.value;

        selectVehiculo.innerHTML = `
            <option value="">Selecciona un vehículo</option>
        `;

        const vehiculos = obtenerVehiculosElegibles();

        vehiculos.forEach(vehiculo => {

            // No mostrar vehículos que ya están en el carrito.
            if (carrito.some(detalle =>
                Number(detalle.idVehiculo) === Number(vehiculo.id)
            )) {
                return;
            }

            const opcion = document.createElement("option");

            opcion.value = vehiculo.id;
            opcion.textContent =
                `${nombreVehiculo(vehiculo)} · ${vehiculo.condicion} · ${formatoMoneda(vehiculo.precio)}`;

            selectVehiculo.appendChild(opcion);
        });

        if (
            seleccionAnterior &&
            Array.from(selectVehiculo.options).some(opcion =>
                opcion.value === seleccionAnterior
            )
        ) {
            selectVehiculo.value = seleccionAnterior;
        }

        btnAgregarVehiculo.disabled =
            modo === "consulta" ||
            selectVehiculo.options.length <= 1;
    }

    // ========================================
    // CARRITO DE VEHÍCULOS
    // ========================================

    function renderizarCarrito() {

        cuerpoCarrito.innerHTML = "";

        carritoVacio.hidden = carrito.length > 0;

        carrito.forEach(detalle => {

            const vehiculo = obtenerVehiculo(detalle.idVehiculo);

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    <div class="informacion-venta">
                        <strong>${escaparHTML(nombreVehiculo(vehiculo))}</strong>
                        <span>VIN: ${escaparHTML(vehiculo?.vin || "")}</span>
                    </div>
                </td>

                <td>${escaparHTML(vehiculo?.condicion || "")}</td>

                <td>${formatoMoneda(detalle.precioAplicado)}</td>

                <td>
                    <button
                        type="button"
                        class="btn-quitar-vehiculo"
                        data-quitar-vehiculo="${detalle.idVehiculo}"
                        aria-label="Quitar vehículo"
                        ${modo === "consulta" ? "hidden" : ""}
                    >
                        <i class="bi bi-trash3"></i>
                    </button>
                </td>
            `;

            cuerpoCarrito.appendChild(fila);
        });

        importeTotal.textContent = formatoMoneda(
            obtenerImporte(carrito)
        );

        cargarVehiculosDisponibles();
    }

    function agregarVehiculo() {

        const idVehiculo = Number(selectVehiculo.value);

        if (!idVehiculo) {
            alert("Selecciona un vehículo.");
            return;
        }

        const vehiculo = obtenerVehiculo(idVehiculo);

        if (!vehiculo) {
            alert("No se encontró el vehículo seleccionado.");
            return;
        }

        if (
            carrito.some(detalle =>
                Number(detalle.idVehiculo) === idVehiculo
            )
        ) {
            alert("Este vehículo ya está agregado a la venta.");
            return;
        }

        if (vehiculo.estado !== "Disponible") {
            alert("Este vehículo ya no está disponible.");
            return;
        }

        if (!["Nuevo", "Usado"].includes(vehiculo.condicion)) {
            alert("El vehículo no tiene una condición válida.");
            return;
        }

        carrito.push({
            idVehiculo,
            precioAplicado: Number(vehiculo.precio)
        });

        renderizarCarrito();
    }

    function quitarVehiculo(idVehiculo) {

        carrito = carrito.filter(detalle =>
            Number(detalle.idVehiculo) !== Number(idVehiculo)
        );

        renderizarCarrito();
    }

    // ========================================
    // INDICADORES
    // ========================================

    function actualizarIndicadores() {

        const total = ventas.length;

        const ingresos = ventas.reduce(
            (suma, venta) => suma + Number(venta.importeTotal),
            0
        );

        const cantidadVehiculos = ventas.reduce(
            (suma, venta) => suma + venta.detalles.length,
            0
        );

        const promedio = total > 0
            ? ingresos / total
            : 0;

        indicadorTotal.textContent = total;

        indicadorIngresos.textContent = formatoMoneda(ingresos);

        indicadorVehiculos.textContent = cantidadVehiculos;

        indicadorPromedio.textContent = formatoMoneda(promedio);
    }

    // ========================================
    // TABLA DE VENTAS
    // ========================================

    function renderizarVentas() {

        cuerpoTabla.innerHTML = "";

        const termino = buscar.value.trim().toLowerCase();
        const clienteFiltro = filtroCliente.value;
        const anioFiltro = filtroAnio.value;

        const ventasFiltradas = ventas.filter(venta => {

            const cliente = obtenerCliente(venta.idCliente);

            const textoBusqueda = [
                `VTA-${String(venta.idVenta).padStart(4, "0")}`,
                venta.idVenta,
                nombreCliente(cliente),
                nombreEmpleadoPorId(venta.idEmpleado)
            ].join(" ").toLowerCase();

            const coincideBusqueda =
                textoBusqueda.includes(termino);

            const coincideCliente =
                !clienteFiltro ||
                Number(venta.idCliente) === Number(clienteFiltro);

            const coincideAnio =
                !anioFiltro ||
                venta.fecha.startsWith(anioFiltro);

            return coincideBusqueda && coincideCliente && coincideAnio;
        });

        ventasFiltradas.forEach(venta => {

            const cliente = obtenerCliente(venta.idCliente);

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    <span class="folio-venta">
                        VTA-${String(venta.idVenta).padStart(4, "0")}
                    </span>
                </td>

                <td>
                    <div class="informacion-venta">
                        <strong>${escaparHTML(nombreCliente(cliente))}</strong>
                    </div>
                </td>

                <td>${escaparHTML(nombreEmpleadoPorId(venta.idEmpleado))}</td>

                <td>${formatearFecha(venta.fecha)}</td>

                <td>${venta.detalles.length}</td>

                <td>
                    <span class="importe-venta">
                        ${formatoMoneda(venta.importeTotal)}
                    </span>
                </td>

                <td>
                    <div class="acciones-venta">

                        <button
                            type="button"
                            class="btn-accion"
                            data-accion="consultar"
                            data-id="${venta.idVenta}"
                            title="Consultar venta"
                        >
                            <i class="bi bi-eye"></i>
                        </button>

                    </div>
                </td>
            `;

            cuerpoTabla.appendChild(fila);
        });

        contador.textContent =
            `${ventasFiltradas.length} ${ventasFiltradas.length === 1 ? "venta" : "ventas"}`;

        sinResultados.hidden = ventasFiltradas.length > 0;

        actualizarIndicadores();
        cargarFiltroAnios();
    }

    // ========================================
    // MODAL (REGISTRO Y CONSULTA)
    // ========================================

    function establecerModoModal(nuevoModo) {

        modo = nuevoModo;

        const esConsulta = modo === "consulta";

        formulario.querySelectorAll("input, select").forEach(campo => {
            campo.disabled = esConsulta;
        });

        // La fecha la asigna el servidor y el empleado es el usuario
        // autenticado: ninguno de los dos se captura a mano.
        fecha.readOnly = true;
        fecha.disabled = true;
        selectEmpleado.disabled = true;

        btnAgregarVehiculo.hidden = esConsulta;
        btnGuardar.hidden = esConsulta;
        selectVehiculo.closest(".selector-vehiculo-venta").hidden = esConsulta;

        if (esConsulta) {
            modalSubtitulo.textContent = "INFORMACIÓN DE LA VENTA";
            modalTitulo.textContent = "Consultar venta";
            modalDescripcion.textContent =
                "Consulta los datos y vehículos de esta operación.";
        } else {
            modalSubtitulo.textContent = "REGISTRO DE VENTA";
            modalTitulo.textContent = "Nueva venta";
            modalDescripcion.textContent =
                "Completa los datos para registrar una operación.";
        }

        renderizarCarrito();
    }

    function abrirModal(nuevoModo, idVenta = null) {

        cargarClientes();

        if (nuevoModo === "registro") {

            formulario.reset();

            carrito = [];
            selectCliente.value = "";
            fecha.value = obtenerFechaLocal();

            prepararSelectorEmpleado("Asignado al usuario autenticado");

        } else {

            const venta = obtenerVenta(idVenta);

            if (!venta) {
                alert("No se encontró la venta.");
                return;
            }

            selectCliente.value = venta.idCliente;
            fecha.value = venta.fecha;

            prepararSelectorEmpleado(nombreEmpleadoPorId(venta.idEmpleado));

            carrito = venta.detalles.map(detalle => ({
                idVehiculo: detalle.idVehiculo,
                precioAplicado: detalle.precioAplicado
            }));
        }

        establecerModoModal(nuevoModo);

        modal.hidden = false;
    }

    function cerrarModal() {

        modal.hidden = true;

        formulario.reset();

        carrito = [];

        modo = "registro";

        renderizarCarrito();
    }

    // ========================================
    // VALIDACIONES Y GUARDADO
    // ========================================

    function validarVenta() {

        if (!selectCliente.value) {
            alert("Selecciona un cliente.");
            return false;
        }

        if (!obtenerCliente(selectCliente.value)) {
            alert("El cliente seleccionado ya no existe.");
            return false;
        }

        if (carrito.length === 0) {
            alert("Agrega al menos un vehículo a la venta.");
            return false;
        }

        const ids = carrito.map(detalle => Number(detalle.idVehiculo));

        if (new Set(ids).size !== ids.length) {
            alert("No puedes agregar dos veces el mismo vehículo.");
            return false;
        }

        for (const detalle of carrito) {

            const vehiculo = obtenerVehiculo(detalle.idVehiculo);

            if (!vehiculo) {
                alert("Uno de los vehículos seleccionados ya no existe.");
                return false;
            }

            if (vehiculo.estado !== "Disponible") {
                alert(`El vehículo ${vehiculo.nombre} ya no está disponible.`);
                return false;
            }

            if (!["Nuevo", "Usado"].includes(vehiculo.condicion)) {
                alert("Uno de los vehículos no tiene condición válida.");
                return false;
            }
        }

        return true;
    }

    function emitirActualizaciones() {
        document.dispatchEvent(new CustomEvent("ventas:actualizadas"));
    }

    async function guardarVenta(evento) {

        evento.preventDefault();

        if (modo !== "registro" || !validarVenta()) return;

        btnGuardar.disabled = true;

        try {
            // El backend toma el empleado del token, la fecha del
            // servidor y el precio vigente de cada vehículo.
            await registrarVentaAPI({
                idCliente: Number(selectCliente.value),
                vehiculos: carrito.map(detalle => Number(detalle.idVehiculo))
            });

            [ventas, vehiculos] = await Promise.all([
                obtenerVentasAPI(),
                obtenerVehiculosAPI()
            ]);

        } catch (error) {
            console.error("Error al registrar la venta:", error);
            alert(error.message || "No fue posible registrar la venta.");
            btnGuardar.disabled = false;
            return;
        }

        btnGuardar.disabled = false;

        cerrarModal();
        renderizarVentas();

        // Los vehículos vendidos cambian de estado: avisar a los demás módulos.
        document.dispatchEvent(new CustomEvent("vehiculos:actualizados"));
        emitirActualizaciones();
    }

    // ========================================
    // EVENTOS
    // ========================================

    btnNueva.addEventListener("click", () => abrirModal("registro"));
    btnCerrar.addEventListener("click", cerrarModal);
    btnCerrarSecundario.addEventListener("click", cerrarModal);
    btnAgregarVehiculo.addEventListener("click", agregarVehiculo);
    formulario.addEventListener("submit", guardarVenta);

    cuerpoCarrito.addEventListener("click", evento => {

        const boton = evento.target.closest("[data-quitar-vehiculo]");

        if (!boton) return;

        quitarVehiculo(boton.dataset.quitarVehiculo);
    });

    cuerpoTabla.addEventListener("click", evento => {

        const boton = evento.target.closest("[data-accion]");

        if (boton && boton.dataset.accion === "consultar") {
            abrirModal("consulta", Number(boton.dataset.id));
        }
    });

    buscar.addEventListener("input", renderizarVentas);
    filtroCliente.addEventListener("change", renderizarVentas);
    filtroAnio.addEventListener("change", renderizarVentas);

    modal.addEventListener("click", evento => {
        if (evento.target === modal) cerrarModal();
    });

    // Sincronización con otros módulos.
    function escuchar(evento, funcion) {
        document.addEventListener(evento, funcion);
        escuchasGlobales.push([evento, funcion]);
    }

    escuchar("vehiculos:actualizados", async () => {
        try {
            vehiculos = await obtenerVehiculosAPI();
            cargarVehiculosDisponibles();
        } catch (error) {
            console.error("Error al actualizar vehículos:", error);
        }
    });

    escuchar("clientes:actualizados", async () => {
        try {
            clientes = await obtenerClientesAPI();
            cargarClientes();
            cargarFiltroClientes();
            renderizarVentas();
        } catch (error) {
            console.error("Error al actualizar clientes:", error);
        }
    });

    escuchar("empleados:actualizados", async () => {
        try {
            empleados = await obtenerEmpleadosAPI();
            renderizarVentas();
        } catch (error) {
            // Sin permiso de administrador: se usa el nombre de la sesión.
            empleados = [];
        }
    });

    // ========================================
    // INICIALIZACIÓN
    // ========================================

    try {
        const resultados = await Promise.allSettled([
            obtenerVentasAPI(),
            obtenerVehiculosAPI(),
            obtenerClientesAPI(),
            obtenerEmpleadosAPI()
        ]);

        // Ventas, vehículos y clientes son indispensables.
        const fallo = resultados.slice(0, 3)
            .find(resultado => resultado.status === "rejected");

        if (fallo) throw fallo.reason;

        ventas = resultados[0].value;
        vehiculos = resultados[1].value;
        clientes = resultados[2].value;

        // /empleados es solo para administradores (403 para empleados).
        empleados = resultados[3].status === "fulfilled"
            ? resultados[3].value
            : [];

        cargarClientes();
        cargarFiltroClientes();
        renderizarVentas();
        renderizarCarrito();

        emitirActualizaciones();

        console.log("Módulo de Ventas conectado correctamente con la API.");

    } catch (error) {
        console.error("Error al cargar las ventas:", error);
        alert(error.message || "No fue posible cargar las ventas.");
    }
}

window.inicializarModuloVentas = inicializarModuloVentas;