
const FILAS_POR_DEFECTO = 5;
const OPCIONES = [5, 10, 15, 20, "Todas"];

function insertarEstilos() {
    if (document.getElementById("estilos-limite-tablas")) return;

    const estilos = document.createElement("style");
    estilos.id = "estilos-limite-tablas";

    estilos.textContent = `
        .control-limite-tabla {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 12px 4px 4px;
            font-size: 13px;
            opacity: .95;
        }
        .control-limite-tabla[hidden] { display: none; }
        .control-limite-tabla .limite-opciones {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .control-limite-tabla select,
        .control-limite-tabla button {
            font: inherit;
            padding: 6px 10px;
            border-radius: 8px;
            border: 1px solid rgba(128, 128, 128, .4);
            background: transparent;
            color: inherit;
            cursor: pointer;
        }
        .control-limite-tabla button:disabled {
            opacity: .4;
            cursor: default;
        }
        .control-limite-tabla option { color: #172033; }
    `;

    document.head.appendChild(estilos);
}

export function limitarTabla(cuerpo) {

    if (!cuerpo || cuerpo.dataset.limiteAplicado) return;

    const tabla = cuerpo.closest("table");

    if (!tabla) return;

    insertarEstilos();

    cuerpo.dataset.limiteAplicado = "true";

    let filasPorPagina = FILAS_POR_DEFECTO;
    let pagina = 0;

    const control = document.createElement("div");
    control.className = "control-limite-tabla";
    control.hidden = true;

    control.innerHTML = `
        <span class="limite-resumen" aria-live="polite"></span>
        <div class="limite-opciones">
            <label>Mostrar
                <select class="limite-selector" aria-label="Filas por página">
                    ${OPCIONES.map(opcion =>
                        `<option value="${opcion}">${opcion}</option>`
                    ).join("")}
                </select>
            </label>
            <button type="button" class="limite-anterior">Anterior</button>
            <button type="button" class="limite-siguiente">Siguiente</button>
        </div>
    `;

    tabla.insertAdjacentElement("afterend", control);

    const resumen = control.querySelector(".limite-resumen");
    const selector = control.querySelector(".limite-selector");
    const anterior = control.querySelector(".limite-anterior");
    const siguiente = control.querySelector(".limite-siguiente");

    function aplicar() {

        const todas = Array.from(cuerpo.children);
        const filas = todas.filter(fila => !fila.hidden);
        const total = filas.length;

        todas.forEach(fila => {
            if (fila.hidden) fila.style.display = "none";
        });

        const porPagina = filasPorPagina === Infinity
            ? Math.max(total, 1)
            : filasPorPagina;

        const paginas = Math.max(1, Math.ceil(total / porPagina));

        pagina = Math.min(pagina, paginas - 1);

        const inicio = pagina * porPagina;
        const fin = inicio + porPagina;

        filas.forEach((fila, indice) => {
            fila.style.display =
                indice >= inicio && indice < fin ? "" : "none";
        });

        // Con 8 filas o menos no hace falta ningún control.
        control.hidden = total <= FILAS_POR_DEFECTO;

        resumen.textContent = total === 0
            ? ""
            : `Mostrando ${inicio + 1}–${Math.min(fin, total)} de ${total}`;

        anterior.disabled = pagina === 0;
        siguiente.disabled = pagina >= paginas - 1;
    }

    selector.addEventListener("change", () => {
        filasPorPagina = selector.value === "Todas"
            ? Infinity
            : Number(selector.value);

        pagina = 0;
        aplicar();
    });

    anterior.addEventListener("click", () => {
        pagina = Math.max(0, pagina - 1);
        aplicar();
    });

    siguiente.addEventListener("click", () => {
        pagina += 1;
        aplicar();
    });

    // Solo se observa el alta/baja de filas; los cambios de estilo
    // que hace esta función no la vuelven a disparar.
    new MutationObserver(aplicar).observe(cuerpo, { childList: true });

    // Cuando un buscador oculta o muestra filas (atributo hidden),
    // se vuelve a paginar sobre todos los resultados y se regresa a la página 1.
    new MutationObserver(() => {
        pagina = 0;
        aplicar();
    }).observe(cuerpo, {
        attributes: true,
        subtree: true,
        attributeFilter: ["hidden"]
    });

    aplicar();
}

/**
 * Aplica el límite a todas las tablas de un contenedor, excepto las que
 * están dentro de ventanas modales (por ejemplo el carrito de una venta).
 */
export function limitarTablas(contenedor) {
    contenedor.querySelectorAll("tbody").forEach(cuerpo => {
        if (!cuerpo.closest(".modal-overlay")) {
            limitarTabla(cuerpo);
        }
    });
}