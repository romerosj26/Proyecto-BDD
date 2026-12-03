// /* ===== Dashboard con datos reales =====
//    Se calcula en el navegador con las mismas consultas que usan los módulos
//    (vehículos, clientes, ventas y rentas), así que respeta los permisos del
//    backend: un empleado solo ve sus ventas del día y sus propias rentas. */

// const NS = "http://www.w3.org/2000/svg";
// const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
// const MESES_LARGO = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
// const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

// const COLORES_FLOTA = {
//     "Disponibles": "#2f9e63",
//     "Rentados": "#c5a15a",
//     "Vendidos": "#172033",
//     "Fuera de servicio": "#94a3b8"
// };

// const IMAGENES_VEHICULOS = [
//     { clave: "g63", imagen: "../assets/Images/Mercedes-BenzG63.jpg" },
//     { clave: "cx-5", imagen: "../assets/Images/mazda-cx5.jpg" },
//     { clave: "cx5", imagen: "../assets/Images/mazda-cx5.jpg" },
//     { clave: "corolla", imagen: "../assets/Images/toyota-corolla.jpg" },
//     { clave: "jetta", imagen: "../assets/Images/volkswagen-jetta.jpg" }
// ];

// let datosDashboard = null;
// let dashboardInicializado = false;
// let temporizadorActualizacion = null;

// function crear(tag, atributos) {
//     const elemento = document.createElementNS(NS, tag);
//     Object.entries(atributos).forEach(([clave, valor]) => elemento.setAttribute(clave, valor));
//     return elemento;
// }

// const dinero = valor => window.AutomeriUtilidades.formatoMoneda(valor);
// const escapar = valor => window.AutomeriUtilidades.escaparHTML(valor);

// function texto(id, valor) {
//     const elemento = document.getElementById(id);
//     if (elemento) elemento.textContent = valor;
// }

// /* ===== Cálculos ===== */

// function claveMes(fecha) {
//     return String(fecha || "").substring(0, 7);
// }

// function claveMesDe(anio, mes) {
//     return `${anio}-${String(mes + 1).padStart(2, "0")}`;
// }

// function ultimosMeses(cantidad) {
//     const hoy = new Date();
//     const lista = [];

//     for (let i = cantidad - 1; i >= 0; i--) {
//         const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
//         lista.push({
//             clave: claveMesDe(fecha.getFullYear(), fecha.getMonth()),
//             etiqueta: MESES[fecha.getMonth()],
//             anio: fecha.getFullYear(),
//             mes: fecha.getMonth()
//         });
//     }

//     return lista;
// }

// function ultimosDias(cantidad) {
//     const lista = [];

//     for (let i = cantidad - 1; i >= 0; i--) {
//         const fecha = new Date();
//         fecha.setDate(fecha.getDate() - i);

//         lista.push({
//             clave: window.AutomeriUtilidades.obtenerFechaLocal(fecha),
//             etiqueta: DIAS[fecha.getDay()],
//             fecha
//         });
//     }

//     return lista;
// }

// function rentasValidas(rentas) {
//     return rentas.filter(renta => renta.estado !== "Cancelada");
// }

// function nombreCliente(cliente) {
//     if (!cliente) return "Cliente no disponible";

//     return [cliente.nombre, cliente.apellido_paterno]
//         .filter(Boolean).join(" ");
// }

// function nombreVehiculo(vehiculo) {
//     if (!vehiculo) return "Vehículo no disponible";
//     return `${vehiculo.nombre} ${vehiculo.anio}`;
// }

// function calcularResumen(datos) {

//     const { vehiculos, clientes, ventas, rentas } = datos;

//     const hoyTexto = window.AutomeriUtilidades.obtenerFechaLocal();
//     const ahora = new Date();

//     const hoy = new Date();
//     const mesActual = claveMesDe(hoy.getFullYear(), hoy.getMonth());
//     const mesAnterior = (() => {
//         const f = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
//         return claveMesDe(f.getFullYear(), f.getMonth());
//     })();

//     const rentasActivas = rentas.filter(r => r.estado === "Activa");
//     const rentasReservadas = rentas.filter(r => r.estado === "Reservada");

//     const atrasadas = rentasActivas.filter(r =>
//         new Date(r.fechaHoraDevPrevista) < ahora
//     );

//     const vencenHoy = rentasActivas.filter(r =>
//         String(r.fechaHoraDevPrevista).startsWith(hoyTexto) &&
//         new Date(r.fechaHoraDevPrevista) >= ahora
//     );

//     const idsRentados = new Set(rentasActivas.map(r => Number(r.idVehiculo)));

//     const disponibles = vehiculos.filter(v =>
//         v.estado === "Disponible" && !idsRentados.has(Number(v.id))
//     ).length;

//     const rentados = vehiculos.filter(v =>
//         v.estado === "Disponible" && idsRentados.has(Number(v.id))
//     ).length;

//     const flota = [
//         { nombre: "Disponibles", valor: disponibles },
//         { nombre: "Rentados", valor: rentados },
//         { nombre: "Vendidos", valor: vehiculos.filter(v => v.estado === "Vendido").length },
//         { nombre: "Fuera de servicio", valor: vehiculos.filter(v => v.estado === "Mantenimiento").length }
//     ].map(item => ({ ...item, color: COLORES_FLOTA[item.nombre] }));

//     // Ventas y rentas por mes (últimos 6 meses).
//     const meses = ultimosMeses(6);

//     const ventasPorMes = meses.map(m =>
//         ventas.filter(v => claveMes(v.fecha) === m.clave).length
//     );

//     const rentasPorMes = meses.map(m =>
//         rentasValidas(rentas).filter(r => claveMes(r.fechaHoraInicio) === m.clave).length
//     );

//     const ventasMes = ventas.filter(v => claveMes(v.fecha) === mesActual);
//     const ventasMesPrevio = ventas.filter(v => claveMes(v.fecha) === mesAnterior);

//     const rentasMes = rentasValidas(rentas)
//         .filter(r => claveMes(r.fechaHoraInicio) === mesActual);

//     // Rentas iniciadas por día (últimos 7 días).
//     const dias = ultimosDias(7);

//     const rentasPorDia = dias.map(d => ({
//         dia: d.etiqueta,
//         valor: rentasValidas(rentas)
//             .filter(r => String(r.fechaHoraInicio).startsWith(d.clave)).length
//     }));

//     // Ranking de vehículos por ingresos de renta del mes.
//     const ingresoPorVehiculo = new Map();

//     rentasMes.forEach(renta => {
//         const actual = ingresoPorVehiculo.get(renta.idVehiculo) || { rentas: 0, ingreso: 0 };
//         actual.rentas += 1;
//         actual.ingreso += Number(renta.importeTotal) || 0;
//         ingresoPorVehiculo.set(renta.idVehiculo, actual);
//     });

//     const ranking = [...ingresoPorVehiculo.entries()]
//         .map(([id, valores]) => {
//             const vehiculo = vehiculos.find(v => Number(v.id) === Number(id));
//             return { vehiculo, nombre: nombreVehiculo(vehiculo), ...valores };
//         })
//         .sort((a, b) => b.ingreso - a.ingreso)
//         .slice(0, 4);

//     // Rentas recientes.
//     const recientes = [...rentas]
//         .sort((a, b) =>
//             String(b.fechaHoraInicio).localeCompare(String(a.fechaHoraInicio)) || b.id - a.id
//         )
//         .slice(0, 7);

//     const hace7 = new Date();
//     hace7.setDate(hace7.getDate() - 7);

//     const rentasSemana = rentas.filter(r =>
//         new Date(r.fechaHoraInicio) >= hace7
//     ).length;

//     // Vehículos que requieren atención.
//     const atencion = [];

//     vehiculos
//         .filter(v => v.estado === "Mantenimiento")
//         .forEach(v => atencion.push({
//             vehiculo: v,
//             clase: "estado-critico",
//             icono: "bi-exclamation-circle",
//             etiqueta: "Fuera de servicio",
//             descripcion: "No disponible para operar"
//         }));

//     atrasadas.forEach(r => {
//         const v = vehiculos.find(x => Number(x.id) === Number(r.idVehiculo));
//         if (v) atencion.push({
//             vehiculo: v,
//             clase: "estado-advertencia",
//             icono: "bi-clock-history",
//             etiqueta: "Devolución atrasada",
//             descripcion: `Debía devolverse el ${window.AutomeriUtilidades.formatearFechaCorta(String(r.fechaHoraDevPrevista).substring(0, 10))}`
//         });
//     });

//     return {
//         hoy, mesActual, meses, dias,
//         flota, ventasPorMes, rentasPorMes, rentasPorDia, ranking, recientes,
//         rentasSemana, atencion,
//         atrasadas, vencenHoy, rentasActivas, rentasReservadas,
//         ventasMes, ventasMesPrevio, rentasMes,
//         ingresosVentasMes: ventasMes.reduce((s, v) => s + v.importeTotal, 0),
//         ingresosRentasMes: rentasMes.reduce((s, r) => s + (Number(r.importeTotal) || 0), 0),
//         fueraDeServicio: flota[3].valor
//     };
// }

// /* ===== Indicadores ===== */

// function variacion(actual, previo) {
//     if (!previo) return null;
//     return ((actual - previo) / previo) * 100;
// }

// function pintarTendencia(id, porcentaje) {
//     const elemento = document.getElementById(id);
//     if (!elemento) return;

//     if (porcentaje === null || !Number.isFinite(porcentaje)) {
//         elemento.hidden = true;
//         return;
//     }

//     const sube = porcentaje >= 0;

//     elemento.hidden = false;
//     elemento.className = `tendencia ${sube ? "sube" : "baja"}`;
//     elemento.innerHTML = `<i class="bi bi-arrow-${sube ? "up" : "down"}-right"></i>${Math.abs(porcentaje).toFixed(1)}%`;
// }

// function pintarIndicadores(r, datos, esAdministrador) {

//     texto("ind-vehiculos", datos.vehiculos.length);
//     texto("ind-vehiculos-desc", `${datos.vehiculos.filter(v => v.estado === "Disponible").length} disponibles`);

//     texto("ind-clientes", datos.clientes.length);

//     if (esAdministrador) {
//         texto("ind-ventas-titulo", "Ventas del mes");
//         texto("ind-ventas", r.ventasMes.length);
//         texto("ind-ventas-desc", dinero(r.ingresosVentasMes));
//         pintarTendencia("ind-ventas-tend", variacion(r.ventasMes.length, r.ventasMesPrevio.length));
//         texto("ind-ventas-cmp", "vs. mes anterior");
//     } else {
//         const hoyTexto = window.AutomeriUtilidades.obtenerFechaLocal();
//         const deHoy = datos.ventas.filter(v => v.fecha === hoyTexto);

//         texto("ind-ventas-titulo", "Tus ventas de hoy");
//         texto("ind-ventas", deHoy.length);
//         texto("ind-ventas-desc", dinero(deHoy.reduce((s, v) => s + v.importeTotal, 0)));
//         pintarTendencia("ind-ventas-tend", null);
//         texto("ind-ventas-cmp", "Solo se muestran tus ventas del día");
//     }

//     texto("ind-rentas", r.rentasActivas.length);
//     texto("ind-rentas-desc", `${r.rentasReservadas.length} reservadas`);
// }

// /* ===== Gráfica de líneas ===== */

// function maximoEscala(valores) {
//     // Escala con marcas enteras: 4 intervalos iguales.
//     const maximo = Math.max(1, ...valores);
//     return Math.ceil(maximo / 4) * 4;
// }

// function dibujarGraficaLineas(r) {
//     const contenedor = document.getElementById("grafica-lineas");
//     if (!contenedor) return;

//     contenedor.innerHTML = "";

//     const meses = r.meses.map(m => m.etiqueta);
//     const ventasPorMes = r.ventasPorMes;
//     const rentasPorMes = r.rentasPorMes;

//     const ancho = 640, alto = 250;
//     const margen = { izq: 34, der: 14, sup: 14, inf: 28 };
//     const maximo = maximoEscala([...ventasPorMes, ...rentasPorMes]);
//     const x = i => margen.izq + i * (ancho - margen.izq - margen.der) / (meses.length - 1);
//     const y = v => alto - margen.inf - v / maximo * (alto - margen.sup - margen.inf);

//     const svg = crear("svg", { viewBox: `0 0 ${ancho} ${alto}`, role: "img", "aria-label": "Ventas y rentas por mes" });

//     [0, 1, 2, 3, 4].map(i => maximo * i / 4).forEach(marca => {
//         svg.appendChild(crear("line", { class: "eje-linea", x1: margen.izq, x2: ancho - margen.der, y1: y(marca), y2: y(marca) }));
//         const etiqueta = crear("text", { class: "eje-texto", x: margen.izq - 8, y: y(marca) + 4, "text-anchor": "end" });
//         etiqueta.textContent = marca;
//         svg.appendChild(etiqueta);
//     });

//     meses.forEach((mes, i) => {
//         const etiqueta = crear("text", { class: "eje-texto", x: x(i), y: alto - 6, "text-anchor": "middle" });
//         etiqueta.textContent = mes;
//         svg.appendChild(etiqueta);
//     });

//     const trazo = datos => datos.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)}`).join(" ");

//     svg.appendChild(crear("path", { class: "area-rentas", d: `${trazo(rentasPorMes)} L${x(meses.length - 1)},${y(0)} L${x(0)},${y(0)} Z` }));
//     svg.appendChild(crear("path", { class: "linea linea-rentas", d: trazo(rentasPorMes) }));
//     svg.appendChild(crear("path", { class: "linea linea-ventas", d: trazo(ventasPorMes) }));

//     const tooltip = document.createElement("div");
//     tooltip.className = "tooltip-grafica";

//     function agregarPuntos(datos, clase, etiqueta) {
//         datos.forEach((valor, i) => {
//             const punto = crear("circle", { class: `marca ${clase}`, cx: x(i), cy: y(valor), r: 4.5 });
//             punto.addEventListener("mouseenter", () => {
//                 tooltip.textContent = `${meses[i]} · ${valor} ${etiqueta}`;
//                 tooltip.style.left = (x(i) / ancho * 100) + "%";
//                 tooltip.style.top = (y(valor) / alto * contenedor.clientHeight) + "px";
//                 tooltip.classList.add("visible");
//             });
//             punto.addEventListener("mouseleave", () => tooltip.classList.remove("visible"));
//             svg.appendChild(punto);
//         });
//     }
//     agregarPuntos(rentasPorMes, "marca-rentas", "rentas");
//     agregarPuntos(ventasPorMes, "marca-ventas", "ventas");

//     contenedor.appendChild(svg);
//     contenedor.appendChild(tooltip);
// }

// /* ===== Dona ===== */

// function dibujarDona(r) {
//     const contenedor = document.getElementById("grafica-dona");
//     const leyenda = document.getElementById("leyenda-dona");
//     if (!contenedor || !leyenda) return;

//     contenedor.innerHTML = "";
//     leyenda.innerHTML = "";

//     const estadoFlota = r.flota;
//     const total = estadoFlota.reduce((suma, e) => suma + e.valor, 0);
//     const radio = 42, circunferencia = 2 * Math.PI * radio;

//     const svg = crear("svg", { viewBox: "0 0 100 100", role: "img", "aria-label": "Estado de la flota" });
//     svg.appendChild(crear("circle", { class: "donut-fondo", cx: 50, cy: 50, r: radio }));

//     let acumulado = 0;
//     estadoFlota.forEach(estado => {
//         if (total > 0 && estado.valor > 0) {
//             const largo = estado.valor / total * circunferencia;
//             svg.appendChild(crear("circle", {
//                 cx: 50, cy: 50, r: radio,
//                 stroke: estado.color,
//                 "stroke-dasharray": `${Math.max(largo - 1.5, 0)} ${circunferencia}`,
//                 "stroke-dashoffset": -acumulado
//             }));
//             acumulado += largo;
//         }

//         const item = document.createElement("li");
//         item.innerHTML = `<i class="punto" style="background-color:${estado.color}"></i><span>${estado.nombre}</span><strong>${estado.valor}</strong>`;
//         leyenda.appendChild(item);
//     });

//     contenedor.appendChild(svg);
//     const centro = document.createElement("div");
//     centro.className = "donut-centro";
//     centro.innerHTML = `<span>Total</span><strong>${total}</strong>`;
//     contenedor.appendChild(centro);
// }

// /* ===== Barras ===== */

// function dibujarBarras(r) {
//     const contenedor = document.getElementById("grafica-barras");
//     if (!contenedor) return;

//     contenedor.innerHTML = "";

//     const maximo = Math.max(1, ...r.rentasPorDia.map(d => d.valor));

//     r.rentasPorDia.forEach(d => {
//         const columna = document.createElement("div");
//         columna.className = "barra-columna" + (d.valor > 0 && d.valor === maximo ? " maxima" : "");
//         columna.innerHTML = `<span class="barra-valor">${d.valor}</span><div class="barra" style="height:${d.valor / maximo * 78}%"></div><span class="barra-dia">${d.dia}</span>`;
//         contenedor.appendChild(columna);
//     });

//     const primero = r.dias[0].fecha;
//     const ultimo = r.dias[r.dias.length - 1].fecha;

//     texto(
//         "rango-barras",
//         `Del ${primero.getDate()} de ${MESES_LARGO[primero.getMonth()].toLowerCase()} al ${ultimo.getDate()} de ${MESES_LARGO[ultimo.getMonth()].toLowerCase()}`
//     );
// }

// /* ===== Ranking ===== */

// function imagenVehiculo(vehiculo) {
//     const nombre = `${vehiculo?.marca || ""} ${vehiculo?.modelo || ""}`.toLowerCase();
//     return IMAGENES_VEHICULOS.find(item => nombre.includes(item.clave))?.imagen || null;
// }

// function dibujarRanking(r) {
//     const lista = document.getElementById("ranking-vehiculos");
//     if (!lista) return;

//     lista.innerHTML = "";

//     if (r.ranking.length === 0) {
//         lista.innerHTML = '<li><div class="ranking-datos"><div class="ranking-linea"><strong>Sin rentas este mes</strong><span>Aún no hay ingresos que mostrar</span></div></div></li>';
//         return;
//     }

//     const maximo = Math.max(1, ...r.ranking.map(v => v.ingreso));

//     r.ranking.forEach(v => {
//         const imagen = imagenVehiculo(v.vehiculo);

//         const item = document.createElement("li");
//         item.innerHTML = `
//             ${imagen
//                 ? `<img src="${imagen}" alt="${escapar(v.nombre)}">`
//                 : '<span style="width:56px;height:42px;border-radius:8px;background:#e9eef5;color:#4a5a72;display:grid;place-items:center;flex:none"><i class="bi bi-car-front-fill"></i></span>'}
//             <div class="ranking-datos">
//                 <div class="ranking-linea"><strong>${escapar(v.nombre)}</strong><span>${v.rentas} ${v.rentas === 1 ? "renta" : "rentas"} · ${dinero(v.ingreso)}</span></div>
//                 <div class="ranking-barra"><div style="width:${v.ingreso / maximo * 100}%"></div></div>
//             </div>`;
//         lista.appendChild(item);
//     });
// }

// /* ===== Tablas y listas ===== */

// function pintarRentasRecientes(r, datos) {
//     const cuerpo = document.getElementById("tabla-rentas-recientes");
//     if (!cuerpo) return;

//     const formato = valor => window.AutomeriUtilidades.formatearFechaCorta(String(valor).substring(0, 10));

//     if (r.recientes.length === 0) {
//         cuerpo.innerHTML = '<tr><td colspan="6">Aún no hay rentas registradas.</td></tr>';
//         return;
//     }

//     cuerpo.innerHTML = r.recientes.map(renta => {
//         const cliente = datos.clientes.find(c => Number(c.id) === Number(renta.idCliente));
//         const vehiculo = datos.vehiculos.find(v => Number(v.id) === Number(renta.idVehiculo));

//         return `<tr>
//             <td><strong>R-${String(renta.id).padStart(4, "0")}</strong></td>
//             <td>${escapar(nombreCliente(cliente))}</td>
//             <td>${escapar(vehiculo ? vehiculo.nombre : "Vehículo no disponible")}</td>
//             <td>${formato(renta.fechaHoraInicio)}</td>
//             <td>${formato(renta.fechaHoraDevPrevista)}</td>
//             <td><span class="insignia ${escapar(String(renta.estado).toLowerCase())}">${escapar(renta.estado)}</span></td>
//         </tr>`;
//     }).join("");
// }

// function pintarAlertas(r) {
//     const lista = document.getElementById("lista-alertas");
//     if (!lista) return;

//     const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

//     const alertas = [];

//     if (r.atrasadas.length > 0) {
//         alertas.push(["alerta-roja", "bi-exclamation-octagon",
//             plural(r.atrasadas.length, "devolución atrasada", "devoluciones atrasadas"),
//             "Contratos con fecha prevista vencida"]);
//     }

//     if (r.vencenHoy.length > 0) {
//         alertas.push(["alerta-ambar", "bi-clock-history",
//             `${plural(r.vencenHoy.length, "renta vence", "rentas vencen")} hoy`,
//             "Confirmar devolución e inspección"]);
//     }

//     if (r.rentasReservadas.length > 0) {
//         alertas.push(["alerta-ambar", "bi-hourglass-split",
//             plural(r.rentasReservadas.length, "renta reservada", "rentas reservadas"),
//             "Pendientes de iniciar"]);
//     }

//     if (r.fueraDeServicio > 0) {
//         alertas.push(["alerta-gris", "bi-wrench-adjustable",
//             plural(r.fueraDeServicio, "vehículo fuera de servicio", "vehículos fuera de servicio"),
//             "No disponibles para operar"]);
//     }

//     if (alertas.length === 0) {
//         alertas.push(["alerta-gris", "bi-check-circle", "Sin pendientes", "Todo está al día"]);
//     }

//     lista.innerHTML = alertas.map(([clase, icono, titulo, detalle]) => `
//         <li class="alerta ${clase}">
//             <i class="bi ${icono}"></i>
//             <div><strong>${escapar(titulo)}</strong><span>${escapar(detalle)}</span></div>
//         </li>`).join("");
// }

// function pintarVehiculosAtencion(r) {
//     const contenedor = document.getElementById("lista-vehiculos-atencion");
//     if (!contenedor) return;

//     if (r.atencion.length === 0) {
//         contenedor.innerHTML = `
//             <article class="vehiculo-atencion">
//                 <div class="vehiculo-atencion-icono"><i class="bi bi-check-circle"></i></div>
//                 <div class="vehiculo-atencion-info">
//                     <h3>Sin vehículos pendientes</h3>
//                     <span>Ninguna unidad requiere seguimiento</span>
//                 </div>
//             </article>`;
//         return;
//     }

//     contenedor.innerHTML = r.atencion.slice(0, 6).map(item => `
//         <article class="vehiculo-atencion">
//             <div class="vehiculo-atencion-icono"><i class="bi bi-car-front-fill"></i></div>
//             <div class="vehiculo-atencion-info">
//                 <h3>${escapar(nombreVehiculo(item.vehiculo))}</h3>
//                 <span>Unidad VEH-${String(item.vehiculo.id).padStart(4, "0")} · VIN ${escapar(item.vehiculo.vin || "")}</span>
//             </div>
//             <div class="vehiculo-atencion-detalle">
//                 <span class="estado-atencion ${item.clase}"><i class="bi ${item.icono}"></i>${escapar(item.etiqueta)}</span>
//                 <span class="vehiculo-atencion-descripcion">${escapar(item.descripcion)}</span>
//             </div>
//             <button class="btn-ver-detalle" type="button" data-destino="vehiculos" aria-label="Ver inventario"><i class="bi bi-chevron-right"></i></button>
//         </article>`).join("");
// }

// /* ===== Carga y renderizado ===== */

// async function cargarDatos() {

//     const [vehiculosSrv, clientesSrv, ventasSrv, rentasSrv] = await Promise.all([
//         import("../../servicios/vehiculos.service.js"),
//         import("../../servicios/clientes.service.js"),
//         import("../../servicios/ventas.service.js"),
//         import("../../servicios/rentas.service.js")
//     ]);

//     const resultados = await Promise.allSettled([
//         vehiculosSrv.obtenerVehiculosAPI(),
//         clientesSrv.obtenerClientesAPI(),
//         ventasSrv.obtenerVentasAPI(),
//         rentasSrv.obtenerRentasAPI()
//     ]);

//     const valor = indice =>
//         resultados[indice].status === "fulfilled" ? resultados[indice].value : [];

//     resultados
//         .filter(resultado => resultado.status === "rejected")
//         .forEach(resultado => console.error("Dashboard: error de carga:", resultado.reason));

//     return {
//         vehiculos: valor(0),
//         clientes: valor(1),
//         ventas: valor(2),
//         rentas: valor(3),
//         errores: resultados.filter(r => r.status === "rejected").length
//     };
// }

// async function renderizarDashboard() {

//     const sesion = await import("../../servicios/sesion.service.js");
//     const usuario = sesion.obtenerUsuarioSesion();

//     const esAdministrador =
//         String(usuario?.rol ?? "").trim().toLowerCase() === "administrador";

//     datosDashboard = await cargarDatos();

//     const r = calcularResumen(datosDashboard);

//     pintarIndicadores(r, datosDashboard, esAdministrador);

//     texto("ingresos-ventas", dinero(r.ingresosVentasMes));
//     texto("ingresos-rentas", dinero(r.ingresosRentasMes));
//     texto("mes-referencia", `${MESES_LARGO[r.hoy.getMonth()]} ${r.hoy.getFullYear()}`);

//     const alcance = document.querySelector("#dashboard-alcance span");

//     if (alcance) {
//         alcance.textContent = esAdministrador
//             ? "Resumen de operaciones"
//             : "Resumen de tus operaciones";
//     }

//     texto("rentas-semana", `${r.rentasSemana} ${r.rentasSemana === 1 ? "contrato" : "contratos"}`);

//     dibujarGraficaLineas(r);
//     dibujarDona(r);
//     dibujarBarras(r);
//     dibujarRanking(r);
//     pintarRentasRecientes(r, datosDashboard);
//     pintarAlertas(r);
//     pintarVehiculosAtencion(r);
// }

// function programarActualizacion() {
//     clearTimeout(temporizadorActualizacion);

//     temporizadorActualizacion = setTimeout(() => {
//         renderizarDashboard().catch(error =>
//             console.error("Error al actualizar el dashboard:", error)
//         );
//     }, 400);
// }

// function irAModulo(destino, idBoton) {
//     const opcion = document.querySelector(
//         `.elemento-navegacion[data-modulo="${destino}"]`
//     );

//     if (!opcion) return;

//     opcion.click();

//     if (idBoton) {
//         setTimeout(() => document.getElementById(idBoton)?.click(), 50);
//     }
// }

// async function inicializarModuloDashboard() {

//     await renderizarDashboard();

//     if (dashboardInicializado) return;
//     dashboardInicializado = true;

//     // Acciones rápidas y accesos directos.
//     document.addEventListener("click", evento => {
//         const boton = evento.target.closest("#modulo-dashboard [data-destino]");

//         if (boton) {
//             irAModulo(boton.dataset.destino, boton.dataset.abrir);
//         }
//     });

//     // Se actualiza cuando cambia cualquier módulo del que depende.
//     [
//         "vehiculos:actualizados",
//         "clientes:actualizados",
//         "ventas:actualizadas",
//         "rentas:actualizadas",
//         "inspecciones:actualizadas"
//     ].forEach(evento =>
//         document.addEventListener(evento, programarActualizacion)
//     );
// }

// window.inicializarModuloDashboard = inicializarModuloDashboard;

/* ===== Dashboard con datos reales =====
   Se calcula en el navegador con las mismas consultas que usan los módulos
   (vehículos, clientes, ventas y rentas), así que respeta los permisos del
   backend: un empleado solo ve sus ventas del día y sus propias rentas. */

const NS = "http://www.w3.org/2000/svg";
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MESES_LARGO = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const COLORES_FLOTA = {
    "Disponibles": "#2f9e63",
    "Rentados": "#c5a15a",
    "Vendidos": "#172033",
    "Fuera de servicio": "#94a3b8"
};

const IMAGENES_VEHICULOS = [
    { clave: "g63", imagen: "../assets/Images/Mercedes-BenzG63.jpg" },
    { clave: "cx-5", imagen: "../assets/Images/mazda-cx5.jpg" },
    { clave: "cx5", imagen: "../assets/Images/mazda-cx5.jpg" },
    { clave: "corolla", imagen: "../assets/Images/toyota-corolla.jpg" },
    { clave: "jetta", imagen: "../assets/Images/volkswagen-jetta.jpg" }
];

let datosDashboard = null;
let dashboardInicializado = false;
let temporizadorActualizacion = null;

function crear(tag, atributos) {
    const elemento = document.createElementNS(NS, tag);
    Object.entries(atributos).forEach(([clave, valor]) => elemento.setAttribute(clave, valor));
    return elemento;
}

const dinero = valor => window.AutomeriUtilidades.formatoMoneda(valor);
const escapar = valor => window.AutomeriUtilidades.escaparHTML(valor);

function texto(id, valor) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = valor;
}

/* ===== Cálculos ===== */

function claveMes(fecha) {
    return String(fecha || "").substring(0, 7);
}

function claveMesDe(anio, mes) {
    return `${anio}-${String(mes + 1).padStart(2, "0")}`;
}

function ultimosMeses(cantidad) {
    const hoy = new Date();
    const lista = [];

    for (let i = cantidad - 1; i >= 0; i--) {
        const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
        lista.push({
            clave: claveMesDe(fecha.getFullYear(), fecha.getMonth()),
            etiqueta: MESES[fecha.getMonth()],
            anio: fecha.getFullYear(),
            mes: fecha.getMonth()
        });
    }

    return lista;
}

function ultimosDias(cantidad) {
    const lista = [];

    for (let i = cantidad - 1; i >= 0; i--) {
        const fecha = new Date();
        fecha.setDate(fecha.getDate() - i);

        lista.push({
            clave: window.AutomeriUtilidades.obtenerFechaLocal(fecha),
            etiqueta: DIAS[fecha.getDay()],
            fecha
        });
    }

    return lista;
}

function rentasValidas(rentas) {
    return rentas.filter(renta => renta.estado !== "Cancelada");
}

function nombreCliente(cliente) {
    if (!cliente) return "Cliente no disponible";

    return [cliente.nombre, cliente.apellido_paterno]
        .filter(Boolean).join(" ");
}

function nombreVehiculo(vehiculo) {
    if (!vehiculo) return "Vehículo no disponible";
    return `${vehiculo.nombre} ${vehiculo.anio}`;
}

function calcularResumen(datos) {

    const { vehiculos, clientes, ventas, rentas } = datos;

    const hoyTexto = window.AutomeriUtilidades.obtenerFechaLocal();
    const ahora = new Date();

    const hoy = new Date();
    const mesActual = claveMesDe(hoy.getFullYear(), hoy.getMonth());
    const mesAnterior = (() => {
        const f = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
        return claveMesDe(f.getFullYear(), f.getMonth());
    })();

    const rentasActivas = rentas.filter(r => r.estado === "Activa");
    const rentasReservadas = rentas.filter(r => r.estado === "Reservada");

    const atrasadas = rentasActivas.filter(r =>
        new Date(r.fechaHoraDevPrevista) < ahora
    );

    const vencenHoy = rentasActivas.filter(r =>
        String(r.fechaHoraDevPrevista).startsWith(hoyTexto) &&
        new Date(r.fechaHoraDevPrevista) >= ahora
    );

    const idsRentados = new Set(rentasActivas.map(r => Number(r.idVehiculo)));

    const disponibles = vehiculos.filter(v =>
        v.estado === "Disponible" && !idsRentados.has(Number(v.id))
    ).length;

    const rentados = vehiculos.filter(v =>
        v.estado === "Disponible" && idsRentados.has(Number(v.id))
    ).length;

    const flota = [
        { nombre: "Disponibles", valor: disponibles },
        { nombre: "Rentados", valor: rentados },
        { nombre: "Vendidos", valor: vehiculos.filter(v => v.estado === "Vendido").length },
        { nombre: "Fuera de servicio", valor: vehiculos.filter(v => v.estado === "Mantenimiento").length }
    ].map(item => ({ ...item, color: COLORES_FLOTA[item.nombre] }));

    // Ventas y rentas por mes (últimos 6 meses).
    const meses = ultimosMeses(6);

    const ventasPorMes = meses.map(m =>
        ventas.filter(v => claveMes(v.fecha) === m.clave).length
    );

    const rentasPorMes = meses.map(m =>
        rentasValidas(rentas).filter(r => claveMes(r.fechaHoraInicio) === m.clave).length
    );

    const ventasMes = ventas.filter(v => claveMes(v.fecha) === mesActual);
    const ventasMesPrevio = ventas.filter(v => claveMes(v.fecha) === mesAnterior);

    const rentasMes = rentasValidas(rentas)
        .filter(r => claveMes(r.fechaHoraInicio) === mesActual);

    const rentasMesPrevio = rentasValidas(rentas)
        .filter(r => claveMes(r.fechaHoraInicio) === mesAnterior);

    // Rentas iniciadas por día (últimos 7 días).
    const dias = ultimosDias(7);

    const rentasPorDia = dias.map(d => ({
        dia: d.etiqueta,
        valor: rentasValidas(rentas)
            .filter(r => String(r.fechaHoraInicio).startsWith(d.clave)).length
    }));

    // Ranking de vehículos por ingresos de renta del mes.
    const ingresoPorVehiculo = new Map();

    rentasMes.forEach(renta => {
        const actual = ingresoPorVehiculo.get(renta.idVehiculo) || { rentas: 0, ingreso: 0 };
        actual.rentas += 1;
        actual.ingreso += Number(renta.importeTotal) || 0;
        ingresoPorVehiculo.set(renta.idVehiculo, actual);
    });

    const ranking = [...ingresoPorVehiculo.entries()]
        .map(([id, valores]) => {
            const vehiculo = vehiculos.find(v => Number(v.id) === Number(id));
            return { vehiculo, nombre: nombreVehiculo(vehiculo), ...valores };
        })
        .sort((a, b) => b.ingreso - a.ingreso)
        .slice(0, 4);

    // Rentas recientes.
    const recientes = [...rentas]
        .sort((a, b) =>
            String(b.fechaHoraInicio).localeCompare(String(a.fechaHoraInicio)) || b.id - a.id
        )
        .slice(0, 7);

    const hace7 = new Date();
    hace7.setDate(hace7.getDate() - 7);

    const rentasSemana = rentas.filter(r =>
        new Date(r.fechaHoraInicio) >= hace7
    ).length;

    // Vehículos que requieren atención.
    const atencion = [];

    vehiculos
        .filter(v => v.estado === "Mantenimiento")
        .forEach(v => atencion.push({
            vehiculo: v,
            clase: "estado-critico",
            icono: "bi-exclamation-circle",
            etiqueta: "Fuera de servicio",
            descripcion: "No disponible para operar"
        }));

    atrasadas.forEach(r => {
        const v = vehiculos.find(x => Number(x.id) === Number(r.idVehiculo));
        if (v) atencion.push({
            vehiculo: v,
            clase: "estado-advertencia",
            icono: "bi-clock-history",
            etiqueta: "Devolución atrasada",
            descripcion: `Debía devolverse el ${window.AutomeriUtilidades.formatearFechaCorta(String(r.fechaHoraDevPrevista).substring(0, 10))}`
        });
    });

    return {
        hoy, mesActual, meses, dias,
        flota, ventasPorMes, rentasPorMes, rentasPorDia, ranking, recientes,
        rentasSemana, atencion,
        atrasadas, vencenHoy, rentasActivas, rentasReservadas,
        ventasMes, ventasMesPrevio, rentasMes, rentasMesPrevio,
        ingresosVentasMes: ventasMes.reduce((s, v) => s + v.importeTotal, 0),
        ingresosRentasMes: rentasMes.reduce((s, r) => s + (Number(r.importeTotal) || 0), 0),
        fueraDeServicio: flota[3].valor
    };
}

/* ===== Indicadores ===== */

function variacion(actual, previo) {
    if (!previo) return actual > 0 ? Infinity : 0;
    return ((actual - previo) / previo) * 100;
}

function pintarTendencia(id, porcentaje) {
    const elemento = document.getElementById(id);
    if (!elemento) return;

    // Sin datos para comparar.
    if (porcentaje === null || Number.isNaN(porcentaje)) {
        elemento.hidden = true;
        elemento.style.display = "none";
        return;
    }

    elemento.hidden = false;
    elemento.style.display = "";

    if (porcentaje === Infinity) {
        elemento.className = "tendencia sube";
        elemento.innerHTML = '<i class="bi bi-arrow-up-right"></i>Nuevo';
        return;
    }

    if (Math.abs(porcentaje) < 0.05) {
        elemento.className = "tendencia";
        elemento.innerHTML = '<i class="bi bi-dash"></i>0.0%';
        return;
    }

    const sube = porcentaje > 0;

    elemento.className = `tendencia ${sube ? "sube" : "baja"}`;
    elemento.innerHTML = `<i class="bi bi-arrow-${sube ? "up" : "down"}-right"></i>${Math.abs(porcentaje).toFixed(1)}%`;
}

/*
 * Vehículos y clientes no tienen fecha de alta en la base de datos, así que
 * no se puede comparar contra el mes anterior con certeza. Mientras tanto se
 * guarda en este navegador cuántos había al comenzar el mes y se compara contra
 * ese punto de partida. Cuando existan las fechas de registro se cambia por
 * la comparación exacta.
 */
function obtenerBaseMensual(vehiculos, clientes) {
    const mes = claveMesDe(new Date().getFullYear(), new Date().getMonth());
    const clave = "automeri_base_mensual";

    try {
        const guardada = JSON.parse(localStorage.getItem(clave) || "null");

        if (guardada && guardada.mes === mes) {
            return guardada;
        }

        const nueva = { mes, vehiculos, clientes };
        localStorage.setItem(clave, JSON.stringify(nueva));

        return nueva;

    } catch {
        return { mes, vehiculos, clientes };
    }
}

function pintarIndicadores(r, datos, esAdministrador) {

    const base = obtenerBaseMensual(datos.vehiculos.length, datos.clientes.length);

    texto("ind-vehiculos", datos.vehiculos.length);
    texto("ind-vehiculos-desc", `${datos.vehiculos.filter(v => v.estado === "Disponible").length} disponibles`);
    pintarTendencia("ind-vehiculos-tend", variacion(datos.vehiculos.length, base.vehiculos));
    texto("ind-vehiculos-cmp", "vs. inicio de mes");

    texto("ind-clientes", datos.clientes.length);
    texto("ind-clientes-desc", "Cartera de clientes");
    pintarTendencia("ind-clientes-tend", variacion(datos.clientes.length, base.clientes));
    texto("ind-clientes-cmp", "vs. inicio de mes");

    if (esAdministrador) {
        texto("ind-ventas-titulo", "Ventas del mes");
        texto("ind-ventas", r.ventasMes.length);
        texto("ind-ventas-desc", dinero(r.ingresosVentasMes));
        pintarTendencia("ind-ventas-tend", variacion(r.ventasMes.length, r.ventasMesPrevio.length));
        texto("ind-ventas-cmp", "vs. mes anterior");
    } else {
        const hoyTexto = window.AutomeriUtilidades.obtenerFechaLocal();
        const deHoy = datos.ventas.filter(v => v.fecha === hoyTexto);

        texto("ind-ventas-titulo", "Tus ventas de hoy");
        texto("ind-ventas", deHoy.length);
        texto("ind-ventas-desc", dinero(deHoy.reduce((s, v) => s + v.importeTotal, 0)));
        pintarTendencia("ind-ventas-tend", null);
        texto("ind-ventas-cmp", "Solo se muestran tus ventas del día");
    }

    texto("ind-rentas", r.rentasActivas.length);
    texto("ind-rentas-desc", `${r.rentasReservadas.length} reservadas`);
    pintarTendencia("ind-rentas-tend", variacion(r.rentasMes.length, r.rentasMesPrevio.length));
    texto("ind-rentas-cmp", "contratos iniciados vs. mes anterior");
}

/* ===== Gráfica de líneas ===== */

function maximoEscala(valores) {
    // Escala con marcas enteras: 4 intervalos iguales.
    const maximo = Math.max(1, ...valores);
    return Math.ceil(maximo / 4) * 4;
}

function dibujarGraficaLineas(r) {
    const contenedor = document.getElementById("grafica-lineas");
    if (!contenedor) return;

    contenedor.innerHTML = "";

    const meses = r.meses.map(m => m.etiqueta);
    const ventasPorMes = r.ventasPorMes;
    const rentasPorMes = r.rentasPorMes;

    const ancho = 640, alto = 250;
    const margen = { izq: 34, der: 14, sup: 14, inf: 28 };
    const maximo = maximoEscala([...ventasPorMes, ...rentasPorMes]);
    const x = i => margen.izq + i * (ancho - margen.izq - margen.der) / (meses.length - 1);
    const y = v => alto - margen.inf - v / maximo * (alto - margen.sup - margen.inf);

    const svg = crear("svg", { viewBox: `0 0 ${ancho} ${alto}`, role: "img", "aria-label": "Ventas y rentas por mes" });

    [0, 1, 2, 3, 4].map(i => maximo * i / 4).forEach(marca => {
        svg.appendChild(crear("line", { class: "eje-linea", x1: margen.izq, x2: ancho - margen.der, y1: y(marca), y2: y(marca) }));
        const etiqueta = crear("text", { class: "eje-texto", x: margen.izq - 8, y: y(marca) + 4, "text-anchor": "end" });
        etiqueta.textContent = marca;
        svg.appendChild(etiqueta);
    });

    meses.forEach((mes, i) => {
        const etiqueta = crear("text", { class: "eje-texto", x: x(i), y: alto - 6, "text-anchor": "middle" });
        etiqueta.textContent = mes;
        svg.appendChild(etiqueta);
    });

    const trazo = datos => datos.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)}`).join(" ");

    svg.appendChild(crear("path", { class: "area-rentas", d: `${trazo(rentasPorMes)} L${x(meses.length - 1)},${y(0)} L${x(0)},${y(0)} Z` }));
    svg.appendChild(crear("path", { class: "linea linea-rentas", d: trazo(rentasPorMes) }));
    svg.appendChild(crear("path", { class: "linea linea-ventas", d: trazo(ventasPorMes) }));

    const tooltip = document.createElement("div");
    tooltip.className = "tooltip-grafica";

    function agregarPuntos(datos, clase, etiqueta) {
        datos.forEach((valor, i) => {
            const punto = crear("circle", { class: `marca ${clase}`, cx: x(i), cy: y(valor), r: 4.5 });
            punto.addEventListener("mouseenter", () => {
                tooltip.textContent = `${meses[i]} · ${valor} ${etiqueta}`;
                tooltip.style.left = (x(i) / ancho * 100) + "%";
                tooltip.style.top = (y(valor) / alto * contenedor.clientHeight) + "px";
                tooltip.classList.add("visible");
            });
            punto.addEventListener("mouseleave", () => tooltip.classList.remove("visible"));
            svg.appendChild(punto);
        });
    }
    agregarPuntos(rentasPorMes, "marca-rentas", "rentas");
    agregarPuntos(ventasPorMes, "marca-ventas", "ventas");

    contenedor.appendChild(svg);
    contenedor.appendChild(tooltip);
}

/* ===== Dona ===== */

function dibujarDona(r) {
    const contenedor = document.getElementById("grafica-dona");
    const leyenda = document.getElementById("leyenda-dona");
    if (!contenedor || !leyenda) return;

    contenedor.innerHTML = "";
    leyenda.innerHTML = "";

    const estadoFlota = r.flota;
    const total = estadoFlota.reduce((suma, e) => suma + e.valor, 0);
    const radio = 42, circunferencia = 2 * Math.PI * radio;

    const svg = crear("svg", { viewBox: "0 0 100 100", role: "img", "aria-label": "Estado de la flota" });
    svg.appendChild(crear("circle", { class: "donut-fondo", cx: 50, cy: 50, r: radio }));

    let acumulado = 0;
    estadoFlota.forEach(estado => {
        if (total > 0 && estado.valor > 0) {
            const largo = estado.valor / total * circunferencia;
            svg.appendChild(crear("circle", {
                cx: 50, cy: 50, r: radio,
                stroke: estado.color,
                "stroke-dasharray": `${Math.max(largo - 1.5, 0)} ${circunferencia}`,
                "stroke-dashoffset": -acumulado
            }));
            acumulado += largo;
        }

        const item = document.createElement("li");
        item.innerHTML = `<i class="punto" style="background-color:${estado.color}"></i><span>${estado.nombre}</span><strong>${estado.valor}</strong>`;
        leyenda.appendChild(item);
    });

    contenedor.appendChild(svg);
    const centro = document.createElement("div");
    centro.className = "donut-centro";
    centro.innerHTML = `<span>Total</span><strong>${total}</strong>`;
    contenedor.appendChild(centro);
}

/* ===== Barras ===== */

function dibujarBarras(r) {
    const contenedor = document.getElementById("grafica-barras");
    if (!contenedor) return;

    contenedor.innerHTML = "";

    const maximo = Math.max(1, ...r.rentasPorDia.map(d => d.valor));

    r.rentasPorDia.forEach(d => {
        const columna = document.createElement("div");
        columna.className = "barra-columna" + (d.valor > 0 && d.valor === maximo ? " maxima" : "");
        columna.innerHTML = `<span class="barra-valor">${d.valor}</span><div class="barra" style="height:${d.valor / maximo * 78}%"></div><span class="barra-dia">${d.dia}</span>`;
        contenedor.appendChild(columna);
    });

    const primero = r.dias[0].fecha;
    const ultimo = r.dias[r.dias.length - 1].fecha;

    texto(
        "rango-barras",
        `Del ${primero.getDate()} de ${MESES_LARGO[primero.getMonth()].toLowerCase()} al ${ultimo.getDate()} de ${MESES_LARGO[ultimo.getMonth()].toLowerCase()}`
    );
}

/* ===== Ranking ===== */

function imagenVehiculo(vehiculo) {
    const nombre = `${vehiculo?.marca || ""} ${vehiculo?.modelo || ""}`.toLowerCase();
    return IMAGENES_VEHICULOS.find(item => nombre.includes(item.clave))?.imagen || null;
}

function dibujarRanking(r) {
    const lista = document.getElementById("ranking-vehiculos");
    if (!lista) return;

    lista.innerHTML = "";

    if (r.ranking.length === 0) {
        lista.innerHTML = '<li><div class="ranking-datos"><div class="ranking-linea"><strong>Sin rentas este mes</strong><span>Aún no hay ingresos que mostrar</span></div></div></li>';
        return;
    }

    const maximo = Math.max(1, ...r.ranking.map(v => v.ingreso));

    r.ranking.forEach(v => {
        const imagen = imagenVehiculo(v.vehiculo);

        const item = document.createElement("li");
        item.innerHTML = `
            ${imagen
                ? `<img src="${imagen}" alt="${escapar(v.nombre)}">`
                : '<span style="width:56px;height:42px;border-radius:8px;background:#e9eef5;color:#4a5a72;display:grid;place-items:center;flex:none"><i class="bi bi-car-front-fill"></i></span>'}
            <div class="ranking-datos">
                <div class="ranking-linea"><strong>${escapar(v.nombre)}</strong><span>${v.rentas} ${v.rentas === 1 ? "renta" : "rentas"} · ${dinero(v.ingreso)}</span></div>
                <div class="ranking-barra"><div style="width:${v.ingreso / maximo * 100}%"></div></div>
            </div>`;
        lista.appendChild(item);
    });
}

/* ===== Tablas y listas ===== */

function pintarRentasRecientes(r, datos) {
    const cuerpo = document.getElementById("tabla-rentas-recientes");
    if (!cuerpo) return;

    const formato = valor => window.AutomeriUtilidades.formatearFechaCorta(String(valor).substring(0, 10));

    if (r.recientes.length === 0) {
        cuerpo.innerHTML = '<tr><td colspan="6">Aún no hay rentas registradas.</td></tr>';
        return;
    }

    cuerpo.innerHTML = r.recientes.map(renta => {
        const cliente = datos.clientes.find(c => Number(c.id) === Number(renta.idCliente));
        const vehiculo = datos.vehiculos.find(v => Number(v.id) === Number(renta.idVehiculo));

        return `<tr>
            <td><strong>R-${String(renta.id).padStart(4, "0")}</strong></td>
            <td>${escapar(nombreCliente(cliente))}</td>
            <td>${escapar(vehiculo ? vehiculo.nombre : "Vehículo no disponible")}</td>
            <td>${formato(renta.fechaHoraInicio)}</td>
            <td>${formato(renta.fechaHoraDevPrevista)}</td>
            <td><span class="insignia ${escapar(String(renta.estado).toLowerCase())}">${escapar(renta.estado)}</span></td>
        </tr>`;
    }).join("");
}

function pintarAlertas(r) {
    const lista = document.getElementById("lista-alertas");
    if (!lista) return;

    const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

    const alertas = [];

    if (r.atrasadas.length > 0) {
        alertas.push(["alerta-roja", "bi-exclamation-octagon",
            plural(r.atrasadas.length, "devolución atrasada", "devoluciones atrasadas"),
            "Contratos con fecha prevista vencida"]);
    }

    if (r.vencenHoy.length > 0) {
        alertas.push(["alerta-ambar", "bi-clock-history",
            `${plural(r.vencenHoy.length, "renta vence", "rentas vencen")} hoy`,
            "Confirmar devolución e inspección"]);
    }

    if (r.rentasReservadas.length > 0) {
        alertas.push(["alerta-ambar", "bi-hourglass-split",
            plural(r.rentasReservadas.length, "renta reservada", "rentas reservadas"),
            "Pendientes de iniciar"]);
    }

    if (r.fueraDeServicio > 0) {
        alertas.push(["alerta-gris", "bi-wrench-adjustable",
            plural(r.fueraDeServicio, "vehículo fuera de servicio", "vehículos fuera de servicio"),
            "No disponibles para operar"]);
    }

    if (alertas.length === 0) {
        alertas.push(["alerta-gris", "bi-check-circle", "Sin pendientes", "Todo está al día"]);
    }

    lista.innerHTML = alertas.map(([clase, icono, titulo, detalle]) => `
        <li class="alerta ${clase}">
            <i class="bi ${icono}"></i>
            <div><strong>${escapar(titulo)}</strong><span>${escapar(detalle)}</span></div>
        </li>`).join("");
}

function pintarVehiculosAtencion(r) {
    const contenedor = document.getElementById("lista-vehiculos-atencion");
    if (!contenedor) return;

    if (r.atencion.length === 0) {
        contenedor.innerHTML = `
            <article class="vehiculo-atencion">
                <div class="vehiculo-atencion-icono"><i class="bi bi-check-circle"></i></div>
                <div class="vehiculo-atencion-info">
                    <h3>Sin vehículos pendientes</h3>
                    <span>Ninguna unidad requiere seguimiento</span>
                </div>
            </article>`;
        return;
    }

    contenedor.innerHTML = r.atencion.slice(0, 6).map(item => `
        <article class="vehiculo-atencion">
            <div class="vehiculo-atencion-icono"><i class="bi bi-car-front-fill"></i></div>
            <div class="vehiculo-atencion-info">
                <h3>${escapar(nombreVehiculo(item.vehiculo))}</h3>
                <span>Unidad VEH-${String(item.vehiculo.id).padStart(4, "0")} · VIN ${escapar(item.vehiculo.vin || "")}</span>
            </div>
            <div class="vehiculo-atencion-detalle">
                <span class="estado-atencion ${item.clase}"><i class="bi ${item.icono}"></i>${escapar(item.etiqueta)}</span>
                <span class="vehiculo-atencion-descripcion">${escapar(item.descripcion)}</span>
            </div>
            <button class="btn-ver-detalle" type="button" data-destino="vehiculos" aria-label="Ver inventario"><i class="bi bi-chevron-right"></i></button>
        </article>`).join("");
}

/* ===== Carga y renderizado ===== */

async function cargarDatos() {

    const [vehiculosSrv, clientesSrv, ventasSrv, rentasSrv] = await Promise.all([
        import("../../servicios/vehiculos.service.js"),
        import("../../servicios/clientes.service.js"),
        import("../../servicios/ventas.service.js"),
        import("../../servicios/rentas.service.js")
    ]);

    const resultados = await Promise.allSettled([
        vehiculosSrv.obtenerVehiculosAPI(),
        clientesSrv.obtenerClientesAPI(),
        ventasSrv.obtenerVentasAPI(),
        rentasSrv.obtenerRentasAPI()
    ]);

    const valor = indice =>
        resultados[indice].status === "fulfilled" ? resultados[indice].value : [];

    resultados
        .filter(resultado => resultado.status === "rejected")
        .forEach(resultado => console.error("Dashboard: error de carga:", resultado.reason));

    return {
        vehiculos: valor(0),
        clientes: valor(1),
        ventas: valor(2),
        rentas: valor(3),
        errores: resultados.filter(r => r.status === "rejected").length
    };
}

async function renderizarDashboard() {

    const sesion = await import("../../servicios/sesion.service.js");
    const usuario = sesion.obtenerUsuarioSesion();

    const esAdministrador =
        String(usuario?.rol ?? "").trim().toLowerCase() === "administrador";

    datosDashboard = await cargarDatos();

    const r = calcularResumen(datosDashboard);

    pintarIndicadores(r, datosDashboard, esAdministrador);

    texto("ingresos-ventas", dinero(r.ingresosVentasMes));
    texto("ingresos-rentas", dinero(r.ingresosRentasMes));
    texto("mes-referencia", `${MESES_LARGO[r.hoy.getMonth()]} ${r.hoy.getFullYear()}`);

    // Las altas de vehículos y su habilitación para renta son solo del administrador.
    document
        .querySelectorAll("#modulo-dashboard [data-solo-admin]")
        .forEach(boton => {
            boton.hidden = !esAdministrador;
            boton.style.display = esAdministrador ? "" : "none";
        });

    const alcance = document.querySelector("#dashboard-alcance span");

    if (alcance) {
        alcance.textContent = esAdministrador
            ? "Resumen de operaciones"
            : "Resumen de tus operaciones";
    }

    texto("rentas-semana", `${r.rentasSemana} ${r.rentasSemana === 1 ? "contrato" : "contratos"}`);

    dibujarGraficaLineas(r);
    dibujarDona(r);
    dibujarBarras(r);
    dibujarRanking(r);
    pintarRentasRecientes(r, datosDashboard);
    pintarAlertas(r);
    pintarVehiculosAtencion(r);
}

function programarActualizacion() {
    clearTimeout(temporizadorActualizacion);

    temporizadorActualizacion = setTimeout(() => {
        renderizarDashboard().catch(error =>
            console.error("Error al actualizar el dashboard:", error)
        );
    }, 400);
}

function irAModulo(destino, idBoton) {
    const opcion = document.querySelector(
        `.elemento-navegacion[data-modulo="${destino}"]`
    );

    if (!opcion) return;

    opcion.click();

    if (idBoton) {
        setTimeout(() => document.getElementById(idBoton)?.click(), 50);
    }
}

async function inicializarModuloDashboard() {

    await renderizarDashboard();

    if (dashboardInicializado) return;
    dashboardInicializado = true;

    // Acciones rápidas y accesos directos.
    document.addEventListener("click", evento => {
        const boton = evento.target.closest("#modulo-dashboard [data-destino]");

        if (boton) {
            irAModulo(boton.dataset.destino, boton.dataset.abrir);
        }
    });

    // Se actualiza cuando cambia cualquier módulo del que depende.
    [
        "vehiculos:actualizados",
        "clientes:actualizados",
        "ventas:actualizadas",
        "rentas:actualizadas",
        "inspecciones:actualizadas"
    ].forEach(evento =>
        document.addEventListener(evento, programarActualizacion)
    );
}

window.inicializarModuloDashboard = inicializarModuloDashboard;