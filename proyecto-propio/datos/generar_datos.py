import csv
import random
import sys
from datetime import datetime, timedelta, date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ENTRADA_VEH = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / "vehiculos_para_importar.csv"
ENTRADA_PRE = Path(sys.argv[2]) if len(sys.argv) > 2 else RAIZ.parent.parent / "practica4" / "datos" / "precios-autos-nuevos-mexico.csv"
SALIDA = RAIZ

rng = random.Random(2026)

NOMBRES = ["Alejandro", "María", "José", "Guadalupe", "Luis", "Fernanda", "Carlos", "Ximena",
           "Miguel", "Valeria", "Diego", "Daniela", "Ricardo", "Paola", "Jorge", "Andrea",
           "Héctor", "Mariana", "Iván", "Renata", "Sergio", "Itzel", "Raúl", "Karla",
           "Óscar", "Natalia", "Pablo", "Regina"]
PATERNOS = ["Hernández", "García", "Martínez", "López", "González", "Pérez", "Rodríguez",
            "Sánchez", "Ramírez", "Cruz", "Flores", "Gómez", "Morales", "Vázquez", "Jiménez",
            "Reyes", "Torres", "Ruiz", "Mendoza", "Aguilar", "Castillo", "Ortiz", "Silva"]
MATERNOS = ["Luna", "Ríos", "Salazar", "Navarro", "Cabrera", "Medina", "Guerrero", "Soto",
            "Campos", "Vega", "Rojas", "Delgado", "Ibarra", "Pineda", "Santos", "Valdez"]
COLONIAS = [("Roma Norte", "06700"), ("Condesa", "06140"), ("Del Valle Centro", "03100"),
            ("Narvarte Poniente", "03020"), ("Polanco", "11560"), ("Coyoacán", "04000"),
            ("Santa María la Ribera", "06400"), ("Lindavista", "07300"), ("Nápoles", "03810"),
            ("Juárez", "06600"), ("Anzures", "11590"), ("Escandón", "11800")]
CALLES = ["Av. Insurgentes", "Calle Durango", "Calle Orizaba", "Av. Universidad", "Calle Sonora",
          "Calle Tonalá", "Av. Revolución", "Calle Querétaro", "Av. Chapultepec", "Calle Colima"]


def sin_acentos(t):
    tabla = str.maketrans("áéíóúüñÁÉÍÓÚÜÑ", "aeiouunAEIOUUN")
    return t.translate(tabla).lower().replace(" ", "")


def persona(i):
    n = NOMBRES[(i * 5 + 3) % len(NOMBRES)]
    p = PATERNOS[(i * 7 + 1) % len(PATERNOS)]
    m = MATERNOS[(i * 3 + 2) % len(MATERNOS)] if i % 6 != 5 else ""
    return n, p, m


def escribir(nombre, encabezado, filas):
    with (SALIDA / nombre).open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(encabezado)
        w.writerows(filas)


veh = list(csv.DictReader(ENTRADA_VEH.open(encoding="utf-8-sig")))
pre = {(r["marca"], r["modelo"], r["version"], r["anio"]): int(float(r["precio_mxn"]))
       for r in csv.DictReader(ENTRADA_PRE.open(encoding="utf-8-sig"))}
con_precio = [r for r in veh if (r["marca"], r["modelo"], r["version"], r["anio"]) in pre
              and int(r["kilometraje"]) > 0]
for r in con_precio:
    r["precio"] = pre[(r["marca"], r["modelo"], r["version"], r["anio"])]

# empleados (10): 8 se cargan directo, 2 llegan solo en el archivo plano de rentas
empleados = []
for i in range(10):
    n, p, m = persona(i + 40)
    empleados.append([f"EMP-{i + 1:03d}", n, p, m,
                      f"55550{i + 1:05d}"[:10], f"{sin_acentos(n)}.{sin_acentos(p)}@concesionaria.com"])

# clientes (22): 18 directos, 4 solo en el archivo plano
clientes = []
for i in range(22):
    n, p, m = persona(i)
    col, cp = COLONIAS[i % len(COLONIAS)]
    clientes.append([f"{sin_acentos(n)}.{sin_acentos(p)}{i + 1}@example.com", n, p, m,
                     CALLES[(i * 3) % len(CALLES)], str(10 + (i * 37) % 480), col, cp])

telefonos = []
for i in range(18):
    telefonos.append([clientes[i][0], f"55501{i + 1:05d}"])
    if i % 3 == 0:
        telefonos.append([clientes[i][0], f"55502{i + 1:05d}"])

# vehiculos: 12 de renta (4 por nivel de precio) y 16 de venta
ordenados = sorted(con_precio, key=lambda r: r["precio"])
tercio = len(ordenados) // 3
paso = lambda lista, k: [lista[(j * len(lista)) // k + 7] for j in range(k)]
renta_veh = []
categorias = []
for nivel, (ini, fin, nombre) in enumerate([(0, tercio, "Económico"), (tercio, 2 * tercio, "Estándar"),
                                            (2 * tercio, len(ordenados), "Premium")]):
    for r in paso(ordenados[ini:fin], 4):
        renta_veh.append(r)
        categorias.append(nombre)
usados = {r["vin"] for r in renta_veh}
candidatos = [r for r in con_precio if r["vin"] not in usados]
venta_veh = paso(candidatos, 16)

escribir("ofertas_venta.csv", ["vin", "precioVenta", "condicion"],
         [[r["vin"], f"{r['precio']}.00", "Nuevo"] for r in venta_veh])

# rentas historicas en forma plana (22): 12 finalizadas, 3 activas, 4 reservadas, 3 canceladas
tarifa = {}
for r, c in zip(renta_veh, categorias):
    tarifa[r["vin"]] = int(round(r["precio"] / 250 / 10.0) * 10)

plan = []  # (idx vehiculo, estado, cliente, empleado)
cat_idx = {c: [i for i, x in enumerate(categorias) if x == c] for c in set(categorias)}
cliente_cero = [cat_idx["Económico"][0], cat_idx["Estándar"][0], cat_idx["Premium"][0]]
for i in range(12):
    if i in cliente_cero:
        cl = 0
    else:
        cl = 1 + (i * 3) % 13
    plan.append((i, "Finalizada", cl, i % 10))
for k, i in enumerate([0, 1, 2]):
    plan.append((i, "Activa", 14 + k, (i + 3) % 10))
for k, i in enumerate([3, 4, 5, 6]):
    plan.append((i, "Reservada", 18 + k, (i + 5) % 10))
for k, i in enumerate([7, 8, 9]):
    plan.append((i, "Cancelada", 2 + k, (i + 1) % 10))

cabecera_plana = ["VIN", "fechaHoraInicio", "fechaHoraDevPrevista", "fechaHoraDevReal", "tarifaAplicada",
                  "importeTotal", "estado", "correoCliente", "nombreCliente", "apellidoPaternoCliente",
                  "apellidoMaternoCliente", "calleCliente", "numeroCliente", "coloniaCliente",
                  "codigoPostalCliente", "numeroEmpleado", "nombreEmpleado", "apellidoPaternoEmpleado",
                  "telefonoEmpleado", "correoEmpleado", "marca", "modelo", "anio", "color", "kilometraje",
                  "categoria", "tarifaDiaria"]
filas = []
for orden, (iv, estado, ic, ie) in enumerate(plan):
    v = renta_veh[iv]
    dias = 2 + (orden * 3) % 6
    if estado == "Finalizada":
        ini = datetime(2026, 8, 3) + timedelta(days=iv * 9 + (orden % 3), hours=9 + orden % 8)
    elif estado == "Activa":
        ini = datetime(2026, 11, 30, 10 + iv % 4)
    elif estado == "Reservada":
        ini = datetime(2026, 12, 10) + timedelta(days=iv * 2, hours=9 + iv % 6)
    else:
        ini = datetime(2026, 11, 22) + timedelta(days=iv - 6, hours=11)
    prev = ini + timedelta(days=dias)
    real = ""
    if estado == "Finalizada":
        real_dt = prev + timedelta(hours=(orden % 5) - 2)
        real = real_dt.strftime("%Y-%m-%d %H:%M:%S")
    tf = tarifa[v["vin"]]
    importe = 0 if estado == "Cancelada" else tf * dias
    c = clientes[ic]
    e = empleados[ie]
    filas.append([v["vin"], ini.strftime("%Y-%m-%d %H:%M:%S"), prev.strftime("%Y-%m-%d %H:%M:%S"), real,
                  f"{tf}.00", f"{importe}.00", estado, c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7],
                  e[0], e[1], e[2], e[4], e[5], v["marca"], v["modelo"], v["anio"], v["color"],
                  v["kilometraje"], categorias[iv], f"{tf}.00"])

solo_plano_clientes = {c[0] for c in clientes[18:]}
usadas = {f[7] for f in filas}
for c in clientes[18:]:
    assert c[0] in usadas, c[0]
asignados_plano = {f[15] for f in filas}
escribir("rentas_historicas.csv", cabecera_plana, filas)
escribir("empleados.csv", ["numeroEmpleado", "nombre", "apellidoPaterno", "apellidoMaterno", "telefono", "correo"],
         [e for e in empleados if e[0] in {f"EMP-{i:03d}" for i in range(1, 9)}])
escribir("telefonos_cliente.csv", ["correo", "telefono"], telefonos)

# ventas (12): 10 con una linea y 2 con dos lineas
vins = [r["vin"] for r in venta_veh]
ventas = []
pos = 0
for k in range(12):
    n = 2 if k in (3, 8) else 1
    lineas = vins[pos:pos + n]
    pos += n
    fecha = date(2026, 3, 2) + timedelta(days=k * 21 + (k % 4))
    cl = clientes[(k * 5) % 18][0]
    em = f"EMP-{(k * 3) % 10 + 1:03d}"
    for linea, vin in enumerate(lineas, start=1):
        precio = next(r["precio"] for r in venta_veh if r["vin"] == vin)
        aplicado = precio - (precio * (k % 4)) // 100
        ventas.append([k + 1, cl, em, fecha.isoformat(), linea, vin, f"{aplicado}.00"])
escribir("ventas.csv", ["folio", "correoCliente", "numeroEmpleado", "fecha", "numLinea", "vin", "precioAplicado"],
         ventas)
print("rentas", len(filas), "ventas", len({v[0] for v in ventas}), "lineas", len(ventas),
      "vehiculos", len(venta_veh) + len(renta_veh))
