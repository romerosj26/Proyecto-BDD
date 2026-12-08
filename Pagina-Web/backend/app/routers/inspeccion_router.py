
from fastapi import APIRouter, HTTPException, Depends
import psycopg

from app.services import inspeccion_service

from app.dependencias.auth import (
    obtener_usuario_actual,
    requiere_rol
)

from app.schemas.inspeccion_schema import (
    InspeccionCrear,
    InspeccionRespuesta
)


router = APIRouter(
    prefix="/rentas",
    tags=["Inspecciones"],
    dependencies=[
        Depends(obtener_usuario_actual)
    ]
)


# ==========================================
# REGISTRO DE INSPECCIONES
# ==========================================

@router.post(
    "/{id_renta}/inspecciones",
    response_model=InspeccionRespuesta,
    status_code=201,
    dependencies=[
        Depends(requiere_rol("Administrador", "Empleado"))
    ]
)
def registrar_inspeccion(
    id_renta: int,
    datos: InspeccionCrear,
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

        inspeccion = inspeccion_service.crear_inspeccion(
            id_renta,
            datos,
            usuario["idempleado"],
            es_administrador
        )

        if inspeccion is None:
            raise HTTPException(
                status_code=404,
                detail=(
                    "La renta no existe o no tienes permiso "
                    "para realizar esta operación."
                )
            )

        return inspeccion

    except ValueError as error:

        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.errors.UniqueViolation:

        raise HTTPException(
            status_code=409,
            detail=(
                "Ya existe una inspección de este tipo "
                "para la renta seleccionada."
            )
        )

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar la inspección."
        )


# ==========================================
# CONSULTA DE INSPECCIONES
# ==========================================

@router.get(
    "/{id_renta}/inspecciones",
    response_model=list[InspeccionRespuesta]
)
def listar_inspecciones(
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

        inspecciones = inspeccion_service.obtener_inspecciones(
            id_renta,
            usuario["idempleado"],
            es_administrador
        )

        return inspecciones

    except psycopg.Error:

        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar las inspecciones."
        )
