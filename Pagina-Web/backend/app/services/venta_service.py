
from app.repositories import venta_repository


# ==========================================
# REGISTRO DE VENTAS
# ==========================================

def crear_venta(datos, id_empleado):

    return venta_repository.crear_venta(
        datos,
        id_empleado
    )

# ==========================================
# CONSULTA DE VENTAS
# ==========================================

def obtener_ventas(id_empleado, es_administrador):

    return venta_repository.obtener_ventas(
        id_empleado,
        es_administrador
    )


def obtener_venta_por_id(
    id_venta,
    id_empleado,
    es_administrador
):

    return venta_repository.obtener_venta_por_id(
        id_venta,
        id_empleado,
        es_administrador
    )

