
# from fastapi import APIRouter, HTTPException, Depends
# import psycopg

# from app.services import renta_service
# from app.dependencias.auth import (
#     obtener_usuario_actual,
#     requiere_rol
# )
# from app.schemas.renta_schema import (
#     RentaCrear,
#     RentaRespuesta
# )


# router = APIRouter(
#     prefix="/rentas",
#     tags=["Rentas"],
#     dependencies=[Depends(obtener_usuario_actual)]
# )


# # ==========================================
# # REGISTRO DE RENTAS
# # ==========================================

# @router.post(
#     "/",
#     response_model=RentaRespuesta,
#     status_code=201,
#     dependencies=[
#         Depends(requiere_rol("Administrador", "Empleado"))
#     ]
# )
# def registrar_renta(
#     datos: RentaCrear,
#     usuario: dict = Depends(obtener_usuario_actual)
# ):

#     try:

#         return renta_service.crear_renta(
#             datos,
#             usuario["idempleado"]
#         )

#     except ValueError as error:

#         raise HTTPException(
#             status_code=409,
#             detail=str(error)
#         )

#     except psycopg.errors.ExclusionViolation:

#         raise HTTPException(
#             status_code=409,
#             detail=(
#                 "El vehículo ya tiene una renta "
#                 "reservada o activa durante ese periodo."
#             )
#         )

#     except psycopg.Error:

#         raise HTTPException(
#             status_code=500,
#             detail="No fue posible registrar la renta."
#         )


# # ==========================================
# # CONSULTA DE RENTAS
# # ==========================================

# @router.get(
#     "/",
#     response_model=list[RentaRespuesta]
# )
# def listar_rentas(
#     usuario: dict = Depends(obtener_usuario_actual)
# ):

#     try:

#         es_administrador = usuario["rol"] == "Administrador"

#         return renta_service.obtener_rentas(
#             usuario["idempleado"],
#             es_administrador
#         )

#     except psycopg.Error:

#         raise HTTPException(
#             status_code=500,
#             detail="No fue posible consultar las rentas."
#         )


# @router.get(
#     "/{id_renta}",
#     response_model=RentaRespuesta
# )
# def consultar_renta(
#     id_renta: int,
#     usuario: dict = Depends(obtener_usuario_actual)
# ):

#     if id_renta <= 0:
#         raise HTTPException(
#             status_code=422,
#             detail="El identificador de renta debe ser positivo."
#         )

#     try:

#         es_administrador = usuario["rol"] == "Administrador"

#         renta = renta_service.obtener_renta_por_id(
#             id_renta,
#             usuario["idempleado"],
#             es_administrador
#         )

#         if renta is None:
#             raise HTTPException(
#                 status_code=404,
#                 detail=(
#                     "La renta no existe o no tienes permiso "
#                     "para consultarla."
#                 )
#             )

#         return renta

#     except psycopg.Error:

#         raise HTTPException(
#             status_code=500,
#             detail="No fue posible consultar la renta."
#         )


# # ==========================================
# # INICIAR RENTA
# # ==========================================

# @router.post(
#     "/{id_renta}/iniciar",
#     response_model=RentaRespuesta,
#     dependencies=[
#         Depends(requiere_rol("Administrador", "Empleado"))
#     ]
# )
# def iniciar_renta(
#     id_renta: int,
#     usuario: dict = Depends(obtener_usuario_actual)
# ):

#     if id_renta <= 0:
#         raise HTTPException(
#             status_code=422,
#             detail="El identificador de renta debe ser positivo."
#         )

#     try:

#         es_administrador = (
#             usuario["rol"] == "Administrador"
#         )

#         renta = renta_service.iniciar_renta(
#             id_renta,
#             usuario["idempleado"],
#             es_administrador
#         )

#         if renta is None:
#             raise HTTPException(
#                 status_code=404,
#                 detail=(
#                     "La renta no existe o no tienes permiso "
#                     "para realizar esta operación."
#                 )
#             )

#         return renta

#     except ValueError as error:

#         raise HTTPException(
#             status_code=409,
#             detail=str(error)
#         )

#     except psycopg.Error:

#         raise HTTPException(
#             status_code=500,
#             detail="No fue posible iniciar la renta."
#         )


# # ==========================================
# # FINALIZAR RENTA
# # ==========================================

# @router.post(
#     "/{id_renta}/finalizar",
#     response_model=RentaRespuesta,
#     dependencies=[
#         Depends(requiere_rol("Administrador", "Empleado"))
#     ]
# )
# def finalizar_renta(
#     id_renta: int,
#     usuario: dict = Depends(obtener_usuario_actual)
# ):

#     if id_renta <= 0:
#         raise HTTPException(
#             status_code=422,
#             detail="El identificador de renta debe ser positivo."
#         )

#     try:

#         es_administrador = (
#             usuario["rol"] == "Administrador"
#         )

#         renta = renta_service.finalizar_renta(
#             id_renta,
#             usuario["idempleado"],
#             es_administrador
#         )

#         if renta is None:
#             raise HTTPException(
#                 status_code=404,
#                 detail=(
#                     "La renta no existe o no tienes permiso "
#                     "para realizar esta operación."
#                 )
#             )

#         return renta

#     except ValueError as error:

#         raise HTTPException(
#             status_code=409,
#             detail=str(error)
#         )

#     except psycopg.Error as error:
#         print(
#             f"ERROR POSTGRESQL AL FINALIZAR RENTA {id_renta}: "
#             f"{repr(error)}"
#         )

#         raise HTTPException(
#             status_code=500,
#             detail="No fue posible finalizar la renta."
#         )


# # ==========================================
# # CANCELAR RENTA
# # ==========================================

# @router.post(
#     "/{id_renta}/cancelar",
#     response_model=RentaRespuesta,
#     dependencies=[
#         Depends(requiere_rol("Administrador", "Empleado"))
#     ]
# )
# def cancelar_renta(
#     id_renta: int,
#     usuario: dict = Depends(obtener_usuario_actual)
# ):

#     if id_renta <= 0:
#         raise HTTPException(
#             status_code=422,
#             detail="El identificador de renta debe ser positivo."
#         )

#     try:

#         es_administrador = (
#             usuario["rol"] == "Administrador"
#         )

#         renta = renta_service.cancelar_renta(
#             id_renta,
#             usuario["idempleado"],
#             es_administrador
#         )

#         if renta is None:
#             raise HTTPException(
#                 status_code=404,
#                 detail=(
#                     "La renta no existe o no tienes permiso "
#                     "para realizar esta operación."
#                 )
#             )

#         return renta

#     except ValueError as error:

#         raise HTTPException(
#             status_code=409,
#             detail=str(error)
#         )

#     except psycopg.Error:

#         raise HTTPException(
#             status_code=500,
#             detail="No fue posible cancelar la renta."
#         )


from fastapi import APIRouter, HTTPException, Depends
import psycopg

from app.services import renta_service
from app.dependencias.auth import (
    obtener_usuario_actual,
    requiere_rol
)
from app.schemas.renta_schema import (
    RentaCrear,
    RentaRespuesta
)


router = APIRouter(
    prefix="/rentas",
    tags=["Rentas"],
    dependencies=[Depends(obtener_usuario_actual)]
)


# ==========================================
# REGISTRO DE RENTAS
# ==========================================

@router.post(
    "/",
    response_model=RentaRespuesta,
    status_code=201,
    dependencies=[
        Depends(requiere_rol("Administrador", "Empleado"))
    ]
)
def registrar_renta(
    datos: RentaCrear,
    usuario: dict = Depends(obtener_usuario_actual)
):

    try:

        return renta_service.crear_renta(
            datos,
            usuario["idempleado"]
        )

    except ValueError as error:

        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.errors.ExclusionViolation:

        raise HTTPException(
            status_code=409,
            detail=(
                "El vehículo ya tiene una renta "
                "reservada o activa durante ese periodo."
            )
        )

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar la renta."
        )


# ==========================================
# CONSULTA DE RENTAS
# ==========================================

@router.get(
    "/",
    response_model=list[RentaRespuesta]
)
def listar_rentas(
    usuario: dict = Depends(obtener_usuario_actual)
):

    try:

        es_administrador = usuario["rol"] == "Administrador"

        return renta_service.obtener_rentas(
            usuario["idempleado"],
            es_administrador
        )

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar las rentas."
        )


@router.get(
    "/{id_renta}",
    response_model=RentaRespuesta
)
def consultar_renta(
    id_renta: int,
    usuario: dict = Depends(obtener_usuario_actual)
):

    if id_renta <= 0:
        raise HTTPException(
            status_code=422,
            detail="El identificador de renta debe ser positivo."
        )

    try:

        es_administrador = usuario["rol"] == "Administrador"

        renta = renta_service.obtener_renta_por_id(
            id_renta,
            usuario["idempleado"],
            es_administrador
        )

        if renta is None:
            raise HTTPException(
                status_code=404,
                detail=(
                    "La renta no existe o no tienes permiso "
                    "para consultarla."
                )
            )

        return renta

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar la renta."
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

@router.post(
    "/{id_renta}/cancelar",
    response_model=RentaRespuesta,
    dependencies=[
        Depends(requiere_rol("Administrador", "Empleado"))
    ]
)
def cancelar_renta(
    id_renta: int,
    usuario: dict = Depends(obtener_usuario_actual)
):

    if id_renta <= 0:
        raise HTTPException(
            status_code=422,
            detail="El identificador de renta debe ser positivo."
        )

    try:

        es_administrador = (
            usuario["rol"] == "Administrador"
        )

        renta = renta_service.cancelar_renta(
            id_renta,
            usuario["idempleado"],
            es_administrador
        )

        if renta is None:
            raise HTTPException(
                status_code=404,
                detail=(
                    "La renta no existe o no tienes permiso "
                    "para realizar esta operación."
                )
            )

        return renta

    except ValueError as error:

        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible cancelar la renta."
        )