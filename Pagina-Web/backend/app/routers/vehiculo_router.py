
from fastapi import APIRouter, HTTPException, Path, Body, Depends
import psycopg

from app.services import vehiculo_service
from app.dependencias.auth import (
    obtener_usuario_actual,
    requiere_rol
)
from app.schemas.vehiculo_schema import (
    VehiculoCrear,
    VehiculoActualizar,
    VehiculoRespuesta,
    VehiculoHabilitarRenta,
    VehiculoRentaRespuesta,
    VehiculoHabilitarVenta,
    VehiculoVentaRespuesta
)

router = APIRouter(
    prefix="/vehiculos",
    tags=["Vehículos"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.get("/", response_model=list[VehiculoRespuesta])
def listar_vehiculos():
    return vehiculo_service.obtener_vehiculos()

@router.get(
    "/habilitados-renta",
    response_model=list[VehiculoRespuesta]
)
def listar_vehiculos_habilitados_renta():

    try:
        return vehiculo_service.obtener_vehiculos_habilitados_renta()

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar los vehículos habilitados para renta."
        )

@router.post("/", response_model=VehiculoRespuesta, status_code=201,
    dependencies=[Depends(requiere_rol("Administrador"))])
def registrar_vehiculo(datos: VehiculoCrear):

    try:
        return vehiculo_service.crear_vehiculo(datos)

    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="El VIN ya se encuentra registrado."
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar el vehículo."
        )

@router.put("/{id_vehiculo}", response_model=VehiculoRespuesta,
    dependencies=[Depends(requiere_rol("Administrador"))])
def editar_vehiculo(id_vehiculo: int = Path(gt=0),
    datos: VehiculoActualizar = Body(...)):

    try:
        vehiculo = vehiculo_service.actualizar_vehiculo(
            id_vehiculo,
            datos
        )

        if vehiculo is None:
            raise HTTPException(
                status_code=404,
                detail="El vehículo no existe."
            )

        return vehiculo

    except ValueError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="El VIN ya está registrado en otro vehículo."
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible actualizar el vehículo."
        )


@router.post("/{id_vehiculo}/habilitar-renta",
    response_model=VehiculoRentaRespuesta,
    status_code=201,
    dependencies=[Depends(requiere_rol("Administrador"))])
def habilitar_renta(
    id_vehiculo: int = Path(gt=0),
    datos: VehiculoHabilitarRenta = Body(...)
):
    try:
        resultado = vehiculo_service.habilitar_renta(
            id_vehiculo,
            datos
        )

        if resultado is None:
            raise HTTPException(
                status_code=404,
                detail="El vehículo no existe."
            )

        return resultado

    except ValueError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="El vehículo ya está habilitado para renta."
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible habilitar el vehículo para renta."
        )


@router.delete(
    "/{id_vehiculo}/habilitar-renta",
    dependencies=[Depends(requiere_rol("Administrador"))]
)
def deshabilitar_renta(
    id_vehiculo: int = Path(gt=0)
):

    try:
        resultado = vehiculo_service.deshabilitar_renta(
            id_vehiculo
        )

        if resultado is None:
            raise HTTPException(
                status_code=404,
                detail="El vehículo no existe."
            )

        return resultado

    except ValueError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible retirar la habilitación de renta."
        )


@router.post(
    "/{id_vehiculo}/habilitar-venta",
    response_model=VehiculoVentaRespuesta,
    status_code=201,
    dependencies=[Depends(requiere_rol("Administrador"))]
)
def habilitar_venta(
    id_vehiculo: int = Path(gt=0),
    datos: VehiculoHabilitarVenta = Body(...)
):
    try:
        resultado = vehiculo_service.habilitar_venta(
            id_vehiculo,
            datos
        )

        if resultado is None:
            raise HTTPException(
                status_code=404,
                detail="El vehículo no existe."
            )

        return resultado

    except ValueError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="El vehículo ya está habilitado para venta."
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible habilitar el vehículo para venta."
        )


@router.delete(
    "/{id_vehiculo}",
    dependencies=[Depends(requiere_rol("Administrador"))]
)
def eliminar_vehiculo(id_vehiculo: int = Path(gt=0)):

    try:
        eliminado = vehiculo_service.eliminar_vehiculo(id_vehiculo)

        if not eliminado:
            raise HTTPException(
                status_code=404,
                detail="El vehículo no existe."
            )

        return {
            "mensaje": "Vehículo eliminado correctamente."
        }

    except psycopg.errors.ForeignKeyViolation:
        raise HTTPException(
            status_code=409,
            detail=(
                "No se puede eliminar el vehículo porque tiene "
                "ventas o rentas asociadas en el historial."
            )
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible eliminar el vehículo."
        )