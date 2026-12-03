
import {
    obtenerVehiculosAPI,
    registrarVehiculoAPI,
    actualizarVehiculoAPI,
    eliminarVehiculoAPI
} from "../servicios/vehiculos.service.js";

function inicializarModuloVehiculos() {
    const buscador = document.getElementById("buscar-vehiculo");
    const filtroTipo = document.getElementById("filtro-tipo-vehiculo");
    const filtroEstado = document.getElementById("filtro-estado-vehiculo");
    const cuerpoTabla = document.getElementById("cuerpo-tabla-vehiculos");
    const contador = document.getElementById("contador-registros");
    const sinResultados = document.getElementById("sin-resultados");

    if(!buscador || !filtroTipo || !filtroEstado || !cuerpoTabla || !contador || !sinResultados) {
        return;
    }

    function filtrarVehiculos() {
        const busqueda = buscador.value.trim().toLowerCase();
        const tipoSeleccionado = filtroTipo.value;
        const estadoSeleccionado = filtroEstado.value;
        const filas = Array.from(cuerpoTabla.querySelectorAll("tr"));

        let cantidadVisible = 0;

        filas.forEach(fila => {
            const textoFila = fila.textContent.toLowerCase();
            const tipoVehiculo = fila.dataset.tipo || "";
            const estadoVehiculo = fila.cells[6].textContent.trim();

            const coincideBusqueda = textoFila.includes(busqueda);
            const coincideTipo = !tipoSeleccionado || tipoVehiculo === tipoSeleccionado;
            const coincideEstado = !estadoSeleccionado || estadoVehiculo === estadoSeleccionado;

            const mostrar = coincideBusqueda && coincideTipo && coincideEstado;

            fila.hidden = !mostrar;

            if(mostrar) {
                cantidadVisible++;
            }
        });

        contador.textContent = `${cantidadVisible} ${cantidadVisible === 1 ? "vehículo" : "vehículos"}`;
        sinResultados.hidden = cantidadVisible !== 0;
    }

    buscador.addEventListener("input", filtrarVehiculos);
    filtroTipo.addEventListener("change", filtrarVehiculos);
    filtroEstado.addEventListener("change", filtrarVehiculos);
}

async function inicializarConsultaVehiculo() {
    const modal = document.getElementById("modal-consultar-vehiculo");
    const cuerpoTabla = document.getElementById("cuerpo-tabla-vehiculos");
    const formulario = document.getElementById("formulario-vehiculo");

    const btnCerrar = document.getElementById("cerrar-modal-vehiculo");
    const btnCerrarSecundario = document.getElementById("cerrar-modal-secundario");
    const btnCancelar = document.getElementById("cancelar-edicion");
    const btnGuardar = document.getElementById("guardar-vehiculo");
    const btnSubtitulo = document.getElementById("modal-subtitulo");
    const btnNuevo = document.getElementById("btn-nuevo-vehiculo");

    if (!modal || !cuerpoTabla || !formulario) return;

    let filaSeleccionada = null;
    let modo = "consulta";

    const campos = {
        marca: document.getElementById("detalle-marca"),
        modelo: document.getElementById("detalle-modelo"),
        version: document.getElementById("detalle-version"),
        tipo: document.getElementById("detalle-tipo"),
        anio: document.getElementById("detalle-anio"),
        color: document.getElementById("detalle-color"),
        placas: document.getElementById("detalle-placas"),
        vin: document.getElementById("detalle-vin"),
        precio: document.getElementById("detalle-precio"),
        condicion: document.getElementById("detalle-condicion"),
        estado: document.getElementById("detalle-estado")
    };

    // Conservamos el VIN completo aunque la tabla lo muestre abreviado.
    cuerpoTabla.querySelectorAll("tr").forEach(fila => {
        const celdaVin = fila.cells[4];

        if(!fila.dataset.vin && celdaVin) {
            const vin = celdaVin.textContent.trim();

            if(vin.length === 17) {
                fila.dataset.vin = vin;
            }
        }
    });

    // Asignar identificadores a las filas iniciales.
    let siguienteIdVehiculo = Math.max(0, ...Array.from(cuerpoTabla.querySelectorAll("tr")).map(fila => Number(fila.dataset.id) || 0)) + 1;

    cuerpoTabla.querySelectorAll("tr").forEach(fila => {
        if(!fila.dataset.id) {
            fila.dataset.id = String(siguienteIdVehiculo++);
        }
    });

    // Obtener vehículos.
    window.AutomeriDatos.registrar("obtenerVehiculos", function() {
        return Array.from(cuerpoTabla.querySelectorAll("tr")).map(fila => {
            const informacion = fila.cells[0].querySelector(".informacion-vehiculo");

            return {
                id: Number(fila.dataset.id),
                nombre: informacion?.querySelector("strong")?.textContent.trim() || "",
                version: fila.dataset.version || "",
                tipo: fila.dataset.tipo || "",
                anio: Number(fila.cells[2].textContent.trim()),
                placas: fila.dataset.placas || "",
                vin: fila.dataset.vin || fila.cells[4].textContent.trim(),
                precio: Number(fila.cells[5].textContent.replace(/[^\d.-]/g, "")),
                condicion: fila.dataset.condicion || "",
                estado: fila.cells[6].textContent.trim()
            };
        });
    });

    // Actualizar estado de un vehículo desde otros módulos.
    window.AutomeriDatos.registrar("actualizarEstadoVehiculo", function(id, nuevoEstado) {
        const fila = Array.from(cuerpoTabla.querySelectorAll("tr")).find(fila => Number(fila.dataset.id) === Number(id));

        if(!fila) return false;

        const etiquetaEstado = document.createElement("span");
        etiquetaEstado.className = `estado-vehiculo ${nuevoEstado.toLowerCase()}`;
        etiquetaEstado.textContent = nuevoEstado;

        fila.cells[6].replaceChildren(etiquetaEstado);
        actualizarContador();

        document.dispatchEvent(
            new CustomEvent("vehiculos:actualizados")
        );
        return true;
    });

    async function recargarVehiculos() {
        const vehiculos = await obtenerVehiculosAPI();

        cuerpoTabla.replaceChildren();

        vehiculos.forEach(vehiculo => {
            cuerpoTabla.appendChild(crearNuevaFila(vehiculo));
        });

        actualizarContador();

        document.dispatchEvent(
            new CustomEvent("vehiculos:actualizados")
        );
    }

    window.AutomeriDatos.registrar(
        "recargarVehiculos",
        recargarVehiculos
    );


    function cerrarModal() {
        modal.hidden = true;
        filaSeleccionada = null;
        modo = "consulta";
        formulario.reset();
    }

    function cambiarModo(nuevoModo) {
        modo = nuevoModo;

        const esConsulta = modo === "consulta";
        const esRegistro = modo === "registro";
        const esEdicion = modo === "edicion";

        Object.values(campos).forEach(campo => {
            campo.disabled = esConsulta;
        });

        document.getElementById("modal-nombre-vehiculo").textContent = esRegistro ? "Registrar vehículo" : esEdicion ? "Editar vehículo" 
            : `${campos.marca.value} ${campos.modelo.value}`;

        btnSubtitulo.textContent = esRegistro
                ? "REGISTRAR NUEVO VEHÍCULO"
                : esEdicion
                    ? "MODIFICAR INFORMACIÓN DEL VEHÍCULO"
                    : "INFORMACIÓN DEL VEHÍCULO";

        document.getElementById("modal-version-vehiculo").textContent =
            esRegistro
                ? "Ingresa la información del nuevo vehículo"
                : `${campos.version.value} · ${campos.color.value}`;

        btnCerrarSecundario.hidden = !esConsulta;
        btnCancelar.hidden = esConsulta;
        btnGuardar.hidden = esConsulta;
    }

    function cargarDatosFila(fila) {
        const celdas = fila.cells;
        const informacion = celdas[0].querySelector(".informacion-vehiculo");

        const nombre =
            informacion?.querySelector("strong")?.textContent.trim() || "";

        const versionColor = informacion?.querySelector("span")?.textContent.trim() || "";

        campos.marca.value = fila.dataset.marca || "";
        campos.modelo.value = fila.dataset.modelo || "";
        campos.version.value = fila.dataset.version || "";
        campos.color.value = fila.dataset.color || "";
        campos.tipo.value = fila.dataset.tipo || "";
        campos.anio.value = celdas[2].textContent.trim();
        campos.placas.value = fila.dataset.placas || "";
        campos.vin.value = fila.dataset.vin || celdas[4].textContent.trim();
        campos.precio.value = celdas[5].textContent.replace(/[$,\s]/g, "");
        campos.condicion.value = fila.dataset.condicion || "";
        campos.estado.value = celdas[6].textContent.trim();

        document.getElementById("modal-version-vehiculo").textContent =
            versionColor;
    }

    function abrirModal(fila, nuevoModo) {
        filaSeleccionada = fila;

        if (nuevoModo === "registro") {
            formulario.reset();

            filaSeleccionada = null;

            campos.tipo.value = "";
            campos.condicion.value = "";
            campos.estado.value = "Disponible";

            document.getElementById("modal-version-vehiculo").textContent =
                "Ingresa la información del nuevo vehículo";
        } else {
            cargarDatosFila(fila);
        }

        cambiarModo(nuevoModo);
        modal.hidden = false;
    }

    function crearNuevaFila(datos) {
        const fila = document.createElement("tr");

        // Información del vehículo.
        const celdaVehiculo = document.createElement("td");
        const informacion = document.createElement("div");
        informacion.className = "informacion-vehiculo";

        const nombre = document.createElement("strong");
        nombre.textContent = datos.nombre;

        const versionColor = document.createElement("span");
        versionColor.textContent = datos.version ? `${datos.version} · ${datos.color}` : datos.color;

        informacion.append(nombre, versionColor);
        celdaVehiculo.appendChild(informacion);

        // Datos generales.
        const celdaTipo = document.createElement("td");
        celdaTipo.textContent = datos.tipo || "No especificada";

        const celdaAnio = document.createElement("td");
        celdaAnio.textContent = datos.anio;

        const celdaPlacas = document.createElement("td");
        celdaPlacas.textContent = datos.placas || "Sin placas";

        const celdaVin = document.createElement("td");
        celdaVin.className = "dato-vin";
        celdaVin.textContent = datos.vin;

        const celdaPrecio = document.createElement("td");

        const precio = Number(datos.precio);

        celdaPrecio.textContent = datos.precio !== null && datos.precio !== undefined && datos.precio !== "" &&
            Number.isFinite(precio)
                ? precio.toLocaleString("es-MX", {
                    style: "currency",
                    currency: "MXN",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2
                })
                : "No disponible";

        const celdaEstado = document.createElement("td");
        const etiquetaEstado = document.createElement("span");
        etiquetaEstado.className =
            `estado-vehiculo ${datos.estado.toLowerCase()}`;
        etiquetaEstado.textContent = datos.estado;
        celdaEstado.appendChild(etiquetaEstado);

        // btnes de acciones.
        const celdaAcciones = document.createElement("td");
        const acciones = document.createElement("div");
        acciones.className = "acciones-vehiculo";

        const btnConsultar = document.createElement("button");
        btnConsultar.type = "button";
        btnConsultar.className = "btn-accion";
        btnConsultar.title = "Consultar";
        btnConsultar.setAttribute(
            "aria-label",
            `Consultar ${datos.nombre}`
        );
        btnConsultar.innerHTML = '<i class="bi bi-eye"></i>';

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.className = "btn-accion";
        btnEditar.title = "Editar";
        btnEditar.setAttribute(
            "aria-label",
            `Editar ${datos.nombre}`
        );
        btnEditar.innerHTML =
            '<i class="bi bi-pencil-square"></i>';

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "btn-accion btn-accion-eliminar";
        btnEliminar.title = "Eliminar";
        btnEliminar.setAttribute(
            "aria-label",
            `Eliminar ${datos.nombre}`
        );
        btnEliminar.innerHTML =
            '<i class="bi bi-trash3"></i>';

        acciones.append(
            btnConsultar,
            btnEditar,
            btnEliminar
        );

        celdaAcciones.appendChild(acciones);

        fila.append(
            celdaVehiculo,
            celdaTipo,
            celdaAnio,
            celdaPlacas,
            celdaVin,
            celdaPrecio,
            celdaEstado,
            celdaAcciones
        );

        fila.dataset.vin = datos.vin;
        fila.dataset.condicion = datos.condicion;
        fila.dataset.marca = datos.marca;
        fila.dataset.modelo = datos.modelo;
        fila.dataset.id = String(datos.id);
        fila.dataset.version = datos.version || "";
        fila.dataset.tipo = datos.tipo || "";
        fila.dataset.placas = datos.placas || "";
        fila.dataset.color = datos.color || "";

        return fila;
    }

    function actualizarContador() {
        const filas = [...cuerpoTabla.querySelectorAll("tr[data-id]")];
        const contador = document.getElementById("contador-registros");
        const total = filas.length;

        const disponibles = filas.filter(fila =>
            fila.cells[6]?.textContent.trim() === "Disponible"
        ).length;

        const vendidos = filas.filter(fila =>
            fila.cells[6]?.textContent.trim() === "Vendido"
        ).length;

        const mantenimiento = filas.filter(fila =>
            fila.cells[6]?.textContent.trim() === "Mantenimiento"
        ).length;

        // Actualizar los indicadores del módulo.
        document.getElementById("total-vehiculos").textContent = total;
        document.getElementById("vehiculos-disponibles").textContent = disponibles;
        document.getElementById("vehiculos-vendidos").textContent = vendidos;
        document.getElementById("vehiculos-mantenimiento").textContent = mantenimiento;

        // Mantener actualizado el contador de registros de la tabla.
        if (contador) {
            contador.textContent =
                `${total} ${total === 1 ? "vehículo" : "vehículos"}`;
        }
    }

    // Cargar los vehículos registrados en PostgreSQL.
    try {
        await recargarVehiculos();

    } catch (error) {
        console.error("Error al cargar los vehículos:", error);
        throw error;
    }

    if (btnNuevo) {
        btnNuevo.addEventListener("click", function() {
            abrirModal(null, "registro");
        });
    }

    // Consultar, editar y eliminar mediante delegación de eventos.
    cuerpoTabla.addEventListener("click", async function(evento) {
        const btn = evento.target.closest(".btn-accion");

        if (!btn || !cuerpoTabla.contains(btn)) return;

        const fila = btn.closest("tr");
        if (!fila) return;

        if (btn.title === "Consultar") {
            abrirModal(fila, "consulta");
            return;
        }

        
        if(btn.title === "Editar") {
            const estado = fila.cells[6].textContent.trim();

            if(estado === "Vendido") {
                alert("No es posible editar un vehículo que ya fue vendido.");
                return;
            }

            abrirModal(fila, "edicion");
            return;
        }

        if(btn.title === "Eliminar") {
            const nombre = fila.querySelector(".informacion-vehiculo strong") ?.textContent.trim() || "este vehículo";
            const estado = fila.cells[6].textContent.trim();

            if(estado === "Rentado" || estado === "Vendido") {                                                              // Protección de vehículos con operaciones comerciales.
                alert(
                    `No es posible eliminar ${nombre} porque su estado es "${estado}".\n\n` +
                    "Los vehículos rentados o vendidos deben conservarse " +
                    "para proteger su historial de operaciones."
                );
                return;
            }

            // Confirmación antes de eliminar.
            const confirmar = window.confirm(
                `¿Estás seguro de que deseas eliminar el siguiente vehículo?\n\n` +
                `${nombre}\n` +
                `VIN: ${fila.dataset.vin || fila.cells[4].textContent.trim()}\n` +
                `Estado: ${estado}\n\n` +
                "Esta acción no se puede deshacer."
            );

            if (!confirmar) return;

            try {
                const idVehiculo = fila.dataset.id;

                if (!idVehiculo) {
                    throw new Error(
                        "No se encontró el identificador del vehículo."
                    );
                }

                // Solicitar la eliminación al backend.
                await eliminarVehiculoAPI(idVehiculo);

                // Eliminar la fila solamente después de confirmar el backend.
                fila.remove();

                // Actualizar el contador.
                actualizarContador();

                // Notificar al resto de componentes.
                document.dispatchEvent(
                    new CustomEvent("vehiculos:actualizados")
                );

                alert(`${nombre} se eliminó correctamente.`);

            } catch (error) {
                console.error("Error al eliminar el vehículo:", error);

                alert(
                    error.message || "No fue posible eliminar el vehículo."
                );
            }
            return;
        }
    });


    // Guardar registro o edición.
    formulario.addEventListener("submit", async function(evento) {
        evento.preventDefault();

        if (modo === "consulta") return;

        if (!formulario.reportValidity()) return;

        const marca = campos.marca.value.trim();
        const modelo = campos.modelo.value.trim();
        const nombre = `${marca} ${modelo}`;
        const version = campos.version.value.trim();
        const tipo = campos.tipo.value;
        const anio = Number(campos.anio.value);
        const color = campos.color.value.trim();
        const placas = campos.placas.value.trim().toUpperCase();
        const vin = campos.vin.value.trim().toUpperCase();
        const precio = Number(campos.precio.value);
        const condicion = campos.condicion.value;
        const estado = campos.estado.value;

        if (vin.length !== 17) {
            alert("El VIN debe contener exactamente 17 caracteres.");
            campos.vin.focus();
            return;
        }

        if (!Number.isFinite(precio) || precio <= 0) {
            alert("Ingresa un precio válido.");
            campos.precio.focus();
            return;
        }

        if (!Number.isInteger(anio) || anio < 1900 || anio > 2100) {
            alert("Ingresa un año válido.");
            campos.anio.focus();
            return;
        }

        if (!["Nuevo", "Usado"].includes(condicion)) {
            alert("Selecciona si el vehículo es nuevo o usado.");
            campos.condicion.focus();
            return;
        }

        const vinDuplicado = Array.from(
            cuerpoTabla.querySelectorAll("tr")
        ).some(fila => {
            if (fila === filaSeleccionada) return false;

            const vinRegistrado = (
                fila.dataset.vin ||
                fila.cells[4].textContent.trim()
            ).toUpperCase();

            return vinRegistrado === vin;
        });

        if (vinDuplicado) {
            alert("Ya existe otro vehículo registrado con ese VIN.");
            campos.vin.focus();
            return;
        }

        const datos = {
            nombre,
            marca,
            modelo,
            version,
            tipo,
            anio,
            color,
            placas,
            vin,
            precio,
            condicion,
            estado
        };

        if(modo === "registro") {
            try {
                const vehiculoRegistrado = await registrarVehiculoAPI(datos);
                const nuevaFila = crearNuevaFila(vehiculoRegistrado);

                cuerpoTabla.appendChild(nuevaFila);

                actualizarContador();

                document.dispatchEvent(
                    new CustomEvent("vehiculos:actualizados")
                );

                cerrarModal();

                alert("El vehículo se registró correctamente.");

            } catch (error) {
                console.error("Error al registrar el vehículo:", error);
                alert(
                    error.message || "No fue posible registrar el vehículo."
                );
            }
            return;
        }

        
        if (modo === "edicion" && filaSeleccionada) {
            try {
                // Solicitar la actualización al backend.
                const idVehiculo = filaSeleccionada.dataset.id;

                const vehiculoActualizado = await actualizarVehiculoAPI(
                    idVehiculo,
                    datos
                );

                // Actualizar únicamente los campos respaldados por PostgreSQL.
                const celdas = filaSeleccionada.cells;

                // Marca y modelo.
                celdas[0].querySelector(
                    ".informacion-vehiculo strong"
                ).textContent = `${vehiculoActualizado.marca} ${vehiculoActualizado.modelo}`;

                // Actualizar versión y color.
                const textoSecundario = celdas[0].querySelector(
                    ".informacion-vehiculo span"
                );

                textoSecundario.textContent = vehiculoActualizado.version
                    ? `${vehiculoActualizado.version} · ${vehiculoActualizado.color}`
                    : vehiculoActualizado.color;

                // Actualizar transmisión.
                celdas[1].textContent =
                    vehiculoActualizado.tipo || "No especificada";

                // Actualizar placas.
                celdas[3].textContent =
                    vehiculoActualizado.placas || "Sin placas";

                // Año.
                celdas[2].textContent = vehiculoActualizado.anio;

                // VIN.
                celdas[4].textContent = vehiculoActualizado.vin;

                // Precio.
                celdas[5].textContent = Number(
                    vehiculoActualizado.precio
                ).toLocaleString("es-MX", {
                    style: "currency",
                    currency: "MXN",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2
                });

                // Estado.
                const etiquetaEstado = document.createElement("span");

                etiquetaEstado.className =
                    `estado-vehiculo ${vehiculoActualizado.estado.toLowerCase()}`;

                etiquetaEstado.textContent = vehiculoActualizado.estado;

                celdas[6].replaceChildren(etiquetaEstado);
                actualizarContador();

                // Sincronizar los datos internos de la fila.
                filaSeleccionada.dataset.marca = vehiculoActualizado.marca;
                filaSeleccionada.dataset.modelo = vehiculoActualizado.modelo;
                filaSeleccionada.dataset.version = vehiculoActualizado.version || "";
                filaSeleccionada.dataset.tipo = vehiculoActualizado.tipo || "";
                filaSeleccionada.dataset.placas = vehiculoActualizado.placas || "";
                filaSeleccionada.dataset.color = vehiculoActualizado.color || "";
                filaSeleccionada.dataset.vin = vehiculoActualizado.vin;
                filaSeleccionada.dataset.condicion = vehiculoActualizado.condicion;
                

                // Recuperar los valores reales de la fila en el formulario.
                cargarDatosFila(filaSeleccionada);
                cambiarModo("consulta");

                // Notificar a los demás módulos.
                document.dispatchEvent(
                    new CustomEvent("vehiculos:actualizados")
                );

                alert("Los datos del vehículo se actualizaron correctamente.");

            } catch (error) {
                console.error("Error al actualizar el vehículo:", error);

                alert(
                    error.message || "No fue posible actualizar el vehículo."
                );
            }
        }
    });

    // Cancelar edición o registro.
    btnCancelar.addEventListener("click", function() {
        if(modo === "registro") {
            cerrarModal();
            return;
        }

        if(modo === "edicion" && filaSeleccionada) {
            cargarDatosFila(filaSeleccionada);
            cambiarModo("consulta");
        }
    });

    // Cerrar modal.
    btnCerrar.addEventListener("click", cerrarModal);
    btnCerrarSecundario.addEventListener("click", cerrarModal);

    modal.addEventListener("click", function(evento) {
        if (evento.target === modal) cerrarModal();
    });

    document.addEventListener("keydown", function(evento) {
        if (evento.key === "Escape" && !modal.hidden) {
            cerrarModal();
        }
    });
}

window.inicializarModuloVehiculos = inicializarModuloVehiculos;
window.inicializarConsultaVehiculo = inicializarConsultaVehiculo;