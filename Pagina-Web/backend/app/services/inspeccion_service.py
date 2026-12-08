
from app.repositories import inspeccion_repository


# ==========================================
# REGISTRO DE INSPECCIONES
# ==========================================

def crear_inspeccion(
    id_renta,
    datos,
    id_empleado,
    es_administrador
):

    return inspeccion_repository.crear_inspeccion(
        id_renta,
        datos,
        id_empleado,
        es_administrador
    )


# ==========================================
# CONSULTA DE INSPECCIONES
# ==========================================

def obtener_inspecciones(
    id_renta,
    id_empleado,
    es_administrador
):

    return inspeccion_repository.obtener_inspecciones(
        id_renta,
        id_empleado,
        es_administrador
    )
