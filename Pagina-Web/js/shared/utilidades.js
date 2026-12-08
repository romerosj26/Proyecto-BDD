
(function () {
    function escaparHTML(valor) {                                                                   // Escapa caracteres especiales para evitar que valores dinámicos
        return String(valor ?? "").replace(/[&<>"']/g, caracter => ({                               // sean interpretados como etiquetas HTML.
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]);
    }

    function formatearFechaHora(fecha) {                                                            // Formatea fechas que incluyen fecha y hora.
        if (!fecha) return "—";

        const fechaValida = new Date(fecha);

        if (Number.isNaN(fechaValida.getTime())) return "—";

        return fechaValida.toLocaleString("es-MX", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }

    function obtenerFechaLocal(fecha = new Date()) {                                                // Obtiene la fecha local en formato AAAA-MM-DD.
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }

    function obtenerFechaHoraLocal(fecha = new Date()) {                                            // Obtiene fecha y hora local para campos datetime-local.
        const desplazamiento = fecha.getTimezoneOffset() * 60000;

        return new Date(fecha.getTime() - desplazamiento).toISOString().slice(0, 16);
    }

    function formatearFechaCorta(valor) {                                                           // Convierte una fecha AAAA-MM-DD a DD/MM/AAAA.
        if (!valor) return "";

        const [anio, mes, dia] = valor.split("-");

        return `${dia}/${mes}/${anio}`;
    }

    function formatoMoneda(valor) {                                                                 // Formatea cantidades monetarias en pesos mexicanos.
        return Number(valor || 0).toLocaleString("es-MX", {
            style: "currency",
            currency: "MXN"
        });
    }

    function formatoNumero(valor) {                                                                 // Formatea números con separadores regionales.
        return Number(valor || 0).toLocaleString("es-MX");
    }

    window.AutomeriUtilidades = Object.freeze({
        escaparHTML,
        formatearFechaHora,
        obtenerFechaLocal,
        obtenerFechaHoraLocal,
        formatearFechaCorta,
        formatoMoneda,
        formatoNumero
    });
})();
