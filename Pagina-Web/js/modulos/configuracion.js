async function inicializarModuloConfiguracion() {

    const formulario = document.getElementById("formulario-configuracion");
    const botonRestablecer = document.getElementById("btn-restablecer-configuracion");
    const botonGuardar = formulario?.querySelector(".btn-guardar-configuracion");
    const mensaje = document.getElementById("mensaje-configuracion");

    if (!formulario) return;

    // Este archivo es un script clásico, por eso los servicios
    // se cargan con import() dinámico.
    const [servicio, sesion] = await Promise.all([
        import("../servicios/configuracion.service.js"),
        import("../servicios/sesion.service.js")
    ]);

    const usuario = sesion.obtenerUsuarioSesion();

    const esAdministrador =
        String(usuario?.rol ?? "").trim().toLowerCase() === "administrador";

    // El tema es una preferencia de cada usuario y se queda en su navegador.
    const CLAVE_TEMA = "automeri_tema";
    const CLAVE_ANTERIOR = "automeri_configuracion";

    // Valores de la empresa (los guarda el backend).
    const configuracionPredeterminada = {
        nombreComercial: "AUTOMERI",
        razonSocial: "",
        rfc: "",
        telefono: "",
        correo: "",
        direccion: "",

        moneda: "MXN",
        formatoFecha: "DD/MM/YYYY",
        zonaHoraria: "America/Mexico_City",

        duracionPredeterminadaRenta: 1
    };

    let configuracion = { ...configuracionPredeterminada };
    let tema = "claro";

    function leerTema() {
        try {
            const guardado = localStorage.getItem(CLAVE_TEMA);

            if (guardado === "claro" || guardado === "oscuro") {
                return guardado;
            }

            // Versión anterior: el tema vivía dentro de la configuración local.
            const anterior = JSON.parse(
                localStorage.getItem(CLAVE_ANTERIOR) || "{}"
            );

            return anterior.tema === "oscuro" ? "oscuro" : "claro";

        } catch {
            return "claro";
        }
    }

    function guardarTema(nuevoTema) {
        try {
            localStorage.setItem(CLAVE_TEMA, nuevoTema);
        } catch (error) {
            console.error("No fue posible guardar el tema:", error);
        }
    }

    function aplicarTema(nuevoTema) {
        document.documentElement.dataset.tema = nuevoTema;
    }

    function obtenerConfiguracion() {
        return { ...configuracion, tema };
    }

    function notificarCambios() {
        document.dispatchEvent(
            new CustomEvent("configuracion:actualizada", {
                detail: obtenerConfiguracion()
            })
        );
    }

    // API global para el resto de los módulos.
    window.AutomeriConfiguracion = {
        obtener: obtenerConfiguracion
    };

    const campos = {
        nombreComercial: document.getElementById("config-nombre-comercial"),
        razonSocial: document.getElementById("config-razon-social"),
        rfc: document.getElementById("config-rfc"),
        telefono: document.getElementById("config-telefono"),
        correo: document.getElementById("config-correo"),
        direccion: document.getElementById("config-direccion"),

        moneda: document.getElementById("config-moneda"),
        formatoFecha: document.getElementById("config-formato-fecha"),
        zonaHoraria: document.getElementById("config-zona-horaria"),

        duracionPredeterminadaRenta:
            document.getElementById("config-duracion-renta")
    };

    function mostrarMensaje(texto, esError = false) {
        mensaje.textContent = texto;
        mensaje.classList.toggle("error", esError);
    }

    function cargarFormulario() {

        Object.entries(campos).forEach(([propiedad, elemento]) => {
            if (elemento) {
                elemento.value = configuracion[propiedad] ?? "";
            }
        });

        const opcionTema = document.querySelector(
            `input[name="config-tema"][value="${tema}"]`
        );

        if (opcionTema) {
            opcionTema.checked = true;
        }
    }

    // Solo el administrador puede modificar los datos de la empresa.
    function aplicarPermisos() {

        Object.values(campos).forEach(elemento => {
            if (elemento) {
                elemento.disabled = !esAdministrador;
            }
        });

        if (botonRestablecer) {
            botonRestablecer.hidden = !esAdministrador;
        }

        if (botonGuardar && !esAdministrador) {
            botonGuardar.innerHTML =
                '<i class="bi bi-check2"></i>Guardar apariencia';
        }

        if (!esAdministrador) {
            mostrarMensaje(
                "Solo un administrador puede modificar los datos de la empresa. " +
                "Aquí puedes cambiar tu apariencia."
            );
        }
    }

    function leerFormulario() {

        const datos = {};

        Object.entries(campos).forEach(([propiedad, elemento]) => {
            datos[propiedad] = elemento.value.trim();
        });

        datos.duracionPredeterminadaRenta =
            Number(datos.duracionPredeterminadaRenta);

        return datos;
    }

    function validar(datos) {

        if (!datos.nombreComercial) {
            campos.nombreComercial.focus();
            return "El nombre comercial es obligatorio.";
        }

        if (
            datos.rfc &&
            !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i.test(datos.rfc)
        ) {
            campos.rfc.focus();
            return "El RFC no tiene un formato válido.";
        }

        if (datos.telefono && !/^[0-9+()\-\s]{7,15}$/.test(datos.telefono)) {
            campos.telefono.focus();
            return "El teléfono no tiene un formato válido.";
        }

        if (
            datos.correo &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)
        ) {
            campos.correo.focus();
            return "Ingresa un correo electrónico válido.";
        }

        const duracion = datos.duracionPredeterminadaRenta;

        if (!Number.isInteger(duracion) || duracion < 1 || duracion > 365) {
            campos.duracionPredeterminadaRenta.focus();
            return "La duración predeterminada debe ser un número entre 1 y 365 días.";
        }

        return null;
    }

    // Previsualizar el tema al elegirlo, sin guardar todavía.
    formulario
        .querySelectorAll('input[name="config-tema"]')
        .forEach(opcion => {
            opcion.addEventListener("change", () => {
                aplicarTema(opcion.value);
            });
        });

    // GUARDAR
    formulario.addEventListener("submit", async function (evento) {

        evento.preventDefault();

        const temaSeleccionado = document.querySelector(
            'input[name="config-tema"]:checked'
        )?.value || "claro";

        botonGuardar.disabled = true;

        try {
            if (esAdministrador) {

                const datos = leerFormulario();
                const error = validar(datos);

                if (error) {
                    mostrarMensaje(error, true);
                    return;
                }

                configuracion = await servicio.guardarConfiguracionAPI(datos);
                cargarFormulario();
            }

            tema = temaSeleccionado;
            guardarTema(tema);
            aplicarTema(tema);

            notificarCambios();

            mostrarMensaje(
                esAdministrador
                    ? "La configuración se guardó correctamente."
                    : "Tu apariencia se guardó correctamente."
            );

        } catch (error) {
            console.error("Error al guardar la configuración:", error);
            mostrarMensaje(
                error.message || "No fue posible guardar la configuración.",
                true
            );

        } finally {
            botonGuardar.disabled = false;
        }
    });

    // RESTABLECER (solo administrador)
    botonRestablecer.addEventListener("click", async function () {

        if (!esAdministrador) return;

        const confirmar = confirm(
            "¿Deseas restablecer los datos de la empresa y la apariencia a sus valores iniciales?"
        );

        if (!confirmar) return;

        try {
            configuracion = await servicio.guardarConfiguracionAPI(
                configuracionPredeterminada
            );

            tema = "claro";
            guardarTema(tema);
            aplicarTema(tema);

            cargarFormulario();
            notificarCambios();

            mostrarMensaje("La configuración se restableció correctamente.");

        } catch (error) {
            console.error("Error al restablecer la configuración:", error);
            mostrarMensaje(
                error.message || "No fue posible restablecer la configuración.",
                true
            );
        }
    });

    // CARGA INICIAL
    tema = leerTema();
    aplicarTema(tema);

    aplicarPermisos();

    try {
        configuracion = await servicio.obtenerConfiguracionAPI();

    } catch (error) {
        console.error("Error al consultar la configuración:", error);

        mostrarMensaje(
            error.message || "No fue posible consultar la configuración.",
            true
        );
    }

    cargarFormulario();
    notificarCambios();
}

window.inicializarModuloConfiguracion = inicializarModuloConfiguracion;