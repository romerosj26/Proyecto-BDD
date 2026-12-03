from fastapi import APIRouter, HTTPException, Depends
import psycopg

from app.services import configuracion_service

from app.dependencias.auth import (
    obtener_usuario_actual,
    requiere_rol
)

from app.schemas.configuracion_schema import (
    ConfiguracionActualizar,
    ConfiguracionRespuesta
)


router = APIRouter(
    prefix="/configuracion",
    tags=["Configuración"],
    dependencies=[Depends(obtener_usuario_actual)]
)


# ==========================================
# CONSULTAR (cualquier usuario autenticado)
# ==========================================

@router.get("/", response_model=ConfiguracionRespuesta)
def consultar_configuracion():

    try:
        return configuracion_service.obtener_configuracion()

    except psycopg.Error as error:
        print(f"Error de PostgreSQL: {error}")

        raise HTTPException(
            status_code=500,
            detail="No fue posible consultar la configuración."
        )


# ==========================================
# ACTUALIZAR (solo administradores)
# ==========================================

@router.put(
    "/",
    response_model=ConfiguracionRespuesta,
    dependencies=[Depends(requiere_rol("Administrador"))]
)
def actualizar_configuracion(datos: ConfiguracionActualizar):

    try:
        return configuracion_service.actualizar_configuracion(datos)

    except psycopg.Error as error:
        print(f"Error de PostgreSQL: {error}")

        raise HTTPException(
            status_code=500,
            detail="No fue posible guardar la configuración."
        )