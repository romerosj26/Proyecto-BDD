
from fastapi import APIRouter, HTTPException, Depends
import psycopg

from app.services import venta_service
from app.dependencias.auth import (
    obtener_usuario_actual,
    requiere_rol
)
from app.schemas.venta_schema import (
    VentaCrear,
    VentaRespuesta
)


router = APIRouter(
    prefix="/ventas",
    tags=["Ventas"],
    dependencies=[Depends(obtener_usuario_actual)]
)


# ==========================================
# CONSULTA DE VENTAS
# ==========================================

@router.get(
    "/",
    response_model=list[VentaRespuesta]
)
def listar_ventas(
    usuario: dict = Depends(obtener_usuario_actual)
):

    try:

        es_administrador = usuario["rol"] == "Administrador"

        return venta_service.obtener_ventas(
            usuario["idempleado"],
            es_administrador
        )

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar las ventas."
        )


@router.get(
    "/{id_venta}",
    response_model=VentaRespuesta
)
def consultar_venta(
    id_venta: int,
    usuario: dict = Depends(obtener_usuario_actual)
):

    if id_venta <= 0:
        raise HTTPException(
            status_code=422,
            detail="El identificador de venta debe ser positivo."
        )

    try:

        es_administrador = usuario["rol"] == "Administrador"

        venta = venta_service.obtener_venta_por_id(
            id_venta,
            usuario["idempleado"],
            es_administrador
        )

        if venta is None:
            raise HTTPException(
                status_code=404,
                detail="La venta no existe o no tienes permiso para consultarla."
            )

        return venta

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar la venta."
        )


# ==========================================
# REGISTRO DE VENTAS
# ==========================================

@router.post(
    "/",
    response_model=VentaRespuesta,
    status_code=201,
    dependencies=[
        Depends(requiere_rol("Administrador", "Empleado"))
    ]
)
def registrar_venta(
    datos: VentaCrear,
    usuario: dict = Depends(obtener_usuario_actual)
):

    try:

        return venta_service.crear_venta(
            datos,
            usuario["idempleado"]
        )

    except ValueError as error:

        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.errors.UniqueViolation:

        raise HTTPException(
            status_code=409,
            detail=(
                "Uno de los vehículos ya se encuentra "
                "asociado a una venta."
            )
        )

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar la venta."
        )
