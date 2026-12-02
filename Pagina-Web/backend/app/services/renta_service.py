
# from app.repositories import renta_repository


# # ==========================================
# # REGISTRO DE RENTAS
# # ==========================================

# def crear_renta(datos, id_empleado):

#     return renta_repository.crear_renta(
#         datos,
#         id_empleado
#     )

# # ==========================================
# # CONSULTA DE RENTAS
# # ==========================================

# def obtener_rentas(id_empleado, es_administrador):

#     return renta_repository.obtener_rentas(
#         id_empleado,
#         es_administrador
#     )


# def obtener_renta_por_id(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     return renta_repository.obtener_renta_por_id(
#         id_renta,
#         id_empleado,
#         es_administrador
#     )


# # ==========================================
# # INICIAR RENTA
# # ==========================================

# def iniciar_renta(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     return renta_repository.iniciar_renta(
#         id_renta,
#         id_empleado,
#         es_administrador
#     )


# # ==========================================
# # FINALIZAR RENTA
# # ==========================================

# def finalizar_renta(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     return renta_repository.finalizar_renta(
#         id_renta,
#         id_empleado,
#         es_administrador
#     )


# # ==========================================
# # CANCELAR RENTA
# # ==========================================

# def cancelar_renta(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     return renta_repository.cancelar_renta(
#         id_renta,
#         id_empleado,
#         es_administrador
#     )





from app.repositories import renta_repository


# ==========================================
# REGISTRO DE RENTAS
# ==========================================

def crear_renta(datos, id_empleado):

    return renta_repository.crear_renta(
        datos,
        id_empleado
    )

# ==========================================
# CONSULTA DE RENTAS
# ==========================================

def obtener_rentas(id_empleado, es_administrador):

    return renta_repository.obtener_rentas(
        id_empleado,
        es_administrador
    )


def obtener_renta_por_id(
    id_renta,
    id_empleado,
    es_administrador
):

    return renta_repository.obtener_renta_por_id(
        id_renta,
        id_empleado,
        es_administrador
    )


# ==========================================
# INICIO Y CIERRE DE UNA RENTA
# ==========================================
# Las transiciones Reservada -> Activa y Activa -> Finalizada las realiza
# únicamente el registro de inspecciones (inspeccion_repository.crear_inspeccion):
# la inspección de Entrega activa la renta y la de Devolución la finaliza
# y calcula el importe. Aquí solo se puede crear, consultar y cancelar.


# ==========================================
# CANCELAR RENTA
# ==========================================

def cancelar_renta(
    id_renta,
    id_empleado,
    es_administrador
):

    return renta_repository.cancelar_renta(
        id_renta,
        id_empleado,
        es_administrador
    )