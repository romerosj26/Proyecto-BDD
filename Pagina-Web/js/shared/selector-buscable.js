const MAXIMO_RESULTADOS = 8;

const SELECTORES_BUSCABLES = [
    "#vehiculo-habilitar",
    "#renta-cliente",
    "#renta-empleado",
    "#renta-vehiculo",
    "#venta-cliente",
    "#venta-empleado",
    "#venta-vehiculo",
    "#filtro-cliente-venta"
];

function normalizar(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .trim();
}

/**
 * Convierte un <select> en un campo de texto con sugerencias.
 * El <select> original sigue existiendo (oculto), así que el resto
 * del código lo usa igual que antes: value, change, options, etc.
 */
export function hacerSelectBuscable(select) {
    if (!select || select.dataset.buscable === "true") return;

    select.dataset.buscable = "true";

    const contenedor = document.createElement("div");
    contenedor.className = "selector-buscable";

    const entrada = document.createElement("input");
    entrada.type = "text";
    entrada.className = "selector-buscable-entrada";
    entrada.autocomplete = "off";
    entrada.spellcheck = false;
    entrada.setAttribute("role", "combobox");
    entrada.setAttribute("aria-autocomplete", "list");
    entrada.setAttribute("aria-expanded", "false");

    const lista = document.createElement("ul");
    lista.className = "selector-buscable-lista";
    lista.setAttribute("role", "listbox");
    lista.hidden = true;

    const estilo = getComputedStyle(select);

    entrada.style.padding = estilo.padding;
    entrada.style.borderWidth = estilo.borderWidth;
    entrada.style.borderRadius = estilo.borderRadius;
    entrada.style.fontSize = estilo.fontSize;
    entrada.style.minHeight = estilo.minHeight;
    entrada.style.height = estilo.height !== "auto" && estilo.height !== "0px"
        ? estilo.height
        : "";

    select.before(contenedor);
    contenedor.append(entrada, lista, select);
    select.classList.add("selector-buscable-nativo");
    select.tabIndex = -1;

    let opcionesVisibles = [];
    let indiceActivo = -1;

    const descriptorValor = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value"
    );
    const descriptorIndice = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "selectedIndex"
    );

    function opcionesElegibles() {
        return Array.from(select.options).filter(
            opcion => opcion.value !== "" && !opcion.disabled
        );
    }

    function textoPlaceholder() {
        const vacia = Array.from(select.options).find(
            opcion => opcion.value === ""
        );

        return vacia?.textContent.trim() || "Escribe para buscar…";
    }

    function sincronizar() {
        const elegida = select.options[select.selectedIndex];

        entrada.value = elegida && elegida.value !== ""
            ? elegida.textContent.trim()
            : "";

        entrada.placeholder = textoPlaceholder();
        entrada.disabled = select.disabled;
    }

    // Cuando otro módulo cambia select.value por código, el texto se actualiza.
    Object.defineProperty(select, "value", {
        configurable: true,
        get() {
            return descriptorValor.get.call(this);
        },
        set(valor) {
            descriptorValor.set.call(this, valor);
            sincronizar();
        }
    });

    Object.defineProperty(select, "selectedIndex", {
        configurable: true,
        get() {
            return descriptorIndice.get.call(this);
        },
        set(indice) {
            descriptorIndice.set.call(this, indice);
            sincronizar();
        }
    });

    function cerrarLista() {
        lista.hidden = true;
        entrada.setAttribute("aria-expanded", "false");
        indiceActivo = -1;
    }

    function pintarActivo() {
        Array.from(lista.children).forEach((elemento, indice) => {
            elemento.classList.toggle("activa", indice === indiceActivo);

            if (indice === indiceActivo) {
                elemento.scrollIntoView({ block: "nearest" });
            }
        });
    }

    function elegir(opcion) {
        descriptorValor.set.call(select, opcion.value);
        sincronizar();
        cerrarLista();

        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function mostrarResultados(filtrar) {
        const palabras = filtrar
            ? normalizar(entrada.value).split(/\s+/).filter(Boolean)
            : [];

        const coincidencias = opcionesElegibles().filter(opcion => {
            const texto = normalizar(opcion.textContent);

            return palabras.every(palabra => texto.includes(palabra));
        });

        opcionesVisibles = coincidencias.slice(0, MAXIMO_RESULTADOS);
        lista.replaceChildren();

        if (opcionesVisibles.length === 0) {
            const vacio = document.createElement("li");
            vacio.className = "selector-buscable-mensaje";
            vacio.textContent = "Sin resultados";
            lista.appendChild(vacio);
        }

        opcionesVisibles.forEach(opcion => {
            const elemento = document.createElement("li");
            elemento.setAttribute("role", "option");
            elemento.textContent = opcion.textContent.trim();

            elemento.addEventListener("mousedown", evento => {
                evento.preventDefault();
                elegir(opcion);
            });

            lista.appendChild(elemento);
        });

        if (coincidencias.length > opcionesVisibles.length) {
            const mas = document.createElement("li");
            mas.className = "selector-buscable-mensaje";
            mas.textContent =
                `Mostrando ${opcionesVisibles.length} de ${coincidencias.length}. ` +
                "Sigue escribiendo para acotar.";
            lista.appendChild(mas);
        }

        indiceActivo = opcionesVisibles.length > 0 && palabras.length > 0 ? 0 : -1;
        pintarActivo();

        lista.hidden = false;
        entrada.setAttribute("aria-expanded", "true");
    }

    entrada.addEventListener("focus", () => {
        entrada.select();
        mostrarResultados(false);
    });

    entrada.addEventListener("input", () => {
        mostrarResultados(true);
    });

    entrada.addEventListener("keydown", evento => {
        if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
            evento.preventDefault();

            if (lista.hidden) mostrarResultados(false);
            if (opcionesVisibles.length === 0) return;

            const paso = evento.key === "ArrowDown" ? 1 : -1;

            indiceActivo =
                (indiceActivo + paso + opcionesVisibles.length) %
                opcionesVisibles.length;

            pintarActivo();
            return;
        }

        if (evento.key === "Enter") {
            if (!lista.hidden && opcionesVisibles[indiceActivo]) {
                evento.preventDefault();
                elegir(opcionesVisibles[indiceActivo]);
            } else if (!lista.hidden) {
                evento.preventDefault();
            }
            return;
        }

        if (evento.key === "Escape" && !lista.hidden) {
            evento.stopPropagation();
            sincronizar();
            cerrarLista();
        }
    });

    entrada.addEventListener("blur", () => {
        cerrarLista();

        // Si borró el texto, se limpia la selección.
        if (entrada.value.trim() === "" && select.value !== "") {
            const hayVacia = Array.from(select.options).some(
                opcion => opcion.value === ""
            );

            if (hayVacia) {
                descriptorValor.set.call(select, "");
                select.dispatchEvent(new Event("change", { bubbles: true }));
            }
        }

        // Si dejó texto a medias, se regresa a la opción elegida.
        sincronizar();
    });

    // Cambios en la lista de opciones o en el estado deshabilitado.
    new MutationObserver(sincronizar).observe(select, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["disabled"]
    });

    select.form?.addEventListener("reset", () => {
        setTimeout(sincronizar, 0);
    });

    select.addEventListener("change", sincronizar);

    sincronizar();
}

export function activarSelectoresBuscables(raiz) {
    raiz.querySelectorAll(SELECTORES_BUSCABLES.join(",")).forEach(
        hacerSelectBuscable
    );
}