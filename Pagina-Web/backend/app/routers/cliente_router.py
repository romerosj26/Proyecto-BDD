
from fastapi import APIRouter, HTTPException, Path, Body, Depends
import psycopg

from app.services import cliente_service

from app.dependencias.auth import (
    obtener_usuario_actual,
    requiere_rol
)

from app.schemas.cliente_schema import (
    ClienteCrear,
    ClienteActualizar,
    ClienteRespuesta,
    ClienteEliminarRespuesta
)


# ==========================================
# CONFIGURACIÓN DEL ROUTER
# ==========================================

router = APIRouter(
    prefix="/clientes",
    tags=["Clientes"],
    dependencies=[Depends(obtener_usuario_actual)]
)


# ==========================================
# CONSULTAR TODOS LOS CLIENTES
# ==========================================

@router.get("/", response_model=list[ClienteRespuesta])
def listar_clientes():

    try:
        return cliente_service.obtener_clientes()

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar los clientes."
        )


# ==========================================
# CONSULTAR UN CLIENTE
# ==========================================

@router.get("/{id_cliente}", response_model=ClienteRespuesta)
def consultar_cliente(
    id_cliente: int = Path(gt=0)
):

    try:
        cliente = cliente_service.obtener_cliente(id_cliente)

        if cliente is None:
            raise HTTPException(
                status_code=404,
                detail="El cliente no existe."
            )

        return cliente

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar el cliente."
        )


# ==========================================
# REGISTRAR CLIENTE
# ==========================================

@router.post(
    "/",
    response_model=ClienteRespuesta,
    status_code=201
)
def registrar_cliente(datos: ClienteCrear):

    try:
        return cliente_service.crear_cliente(datos)

    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="El correo electrónico ya se encuentra registrado."
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar el cliente."
        )


# ==========================================
# ACTUALIZAR CLIENTE
# ==========================================

@router.put(
    "/{id_cliente}",
    response_model=ClienteRespuesta
)
def editar_cliente(
    id_cliente: int = Path(gt=0),
    datos: ClienteActualizar = Body(...),
    usuario: dict = Depends(obtener_usuario_actual)
):

    try:
        cliente = cliente_service.actualizar_cliente(
            id_cliente,
            datos,
            usuario
        )

        if cliente is None:
            raise HTTPException(
                status_code=404,
                detail="El cliente no existe."
            )

        return cliente

    except PermissionError as error:
        raise HTTPException(
            status_code=403,
            detail=str(error)
        )

    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="El correo electrónico ya está registrado en otro cliente."
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible actualizar el cliente."
        )


# ==========================================
# ELIMINAR CLIENTE
# ==========================================

@router.delete(
    "/{id_cliente}",
    response_model=ClienteEliminarRespuesta,
    dependencies=[Depends(requiere_rol("Administrador"))]
)
def eliminar_cliente(
    id_cliente: int = Path(gt=0)
):

    try:
        eliminado = cliente_service.eliminar_cliente(id_cliente)

        if not eliminado:
            raise HTTPException(
                status_code=404,
                detail="El cliente no existe."
            )

        return {
            "mensaje": "Cliente eliminado correctamente."
        }

    except psycopg.errors.ForeignKeyViolation:
        raise HTTPException(
            status_code=409,
            detail=(
                "No se puede eliminar el cliente porque "
                "tiene ventas o rentas registradas."
            )
        )

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible eliminar el cliente."
        )
