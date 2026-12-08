
from fastapi import APIRouter, Depends, HTTPException, Path, status
from psycopg.errors import UniqueViolation, Error

from app.dependencias.auth import requiere_rol
from app.schemas.empleado_schema import (
    EmpleadoCrear,
    EmpleadoActualizar,
    EmpleadoRespuesta,
    EmpleadoEstadoActualizar,
    EmpleadoEstadoRespuesta,
    EmpleadoRolActualizar
)
from app.services import empleado_service

from app.dependencias.auth import (
    requiere_rol,
    obtener_usuario_actual
)

from psycopg.errors import (
    UniqueViolation,
    ForeignKeyViolation,
    Error
)

router = APIRouter(
    prefix="/empleados",
    tags=["Empleados"],
    dependencies=[Depends(requiere_rol("Administrador"))]
)


@router.get(
    "/",
    response_model=list[EmpleadoRespuesta],
    status_code=status.HTTP_200_OK
)
def listar_empleados():
    try:
        return empleado_service.obtener_empleados()

    except Error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al consultar los empleados."
        )


@router.get(
    "/{id_empleado}",
    response_model=EmpleadoRespuesta,
    status_code=status.HTTP_200_OK
)
def consultar_empleado(
    id_empleado: int = Path(gt=0)
):
    try:
        empleado = empleado_service.obtener_empleado(id_empleado)

        if empleado is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El empleado no existe."
            )

        return empleado

    except Error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al consultar el empleado."
        )


@router.post(
    "/",
    response_model=EmpleadoRespuesta,
    status_code=status.HTTP_201_CREATED
)
def registrar_empleado(datos: EmpleadoCrear):
    try:
        return empleado_service.crear_empleado(datos)

    except UniqueViolation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "El número de empleado, correo o nombre de usuario "
                "ya está registrado."
            )
        )

    except Error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al registrar el empleado."
        )


@router.put(
    "/{id_empleado}",
    response_model=EmpleadoRespuesta,
    status_code=status.HTTP_200_OK
)
def modificar_empleado(
    datos: EmpleadoActualizar,
    id_empleado: int = Path(gt=0)
):
    try:
        empleado = empleado_service.actualizar_empleado(
            id_empleado,
            datos
        )

        if empleado is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El empleado no existe."
            )

        return empleado

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )

    except UniqueViolation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El correo ya está registrado."
        )

    except Error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al actualizar el empleado."
        )


@router.patch(
    "/{id_empleado}/usuario",
    response_model=EmpleadoEstadoRespuesta,
    status_code=status.HTTP_200_OK
)
def cambiar_estado_empleado(
    datos: EmpleadoEstadoActualizar,
    id_empleado: int = Path(gt=0)
):
    try:
        empleado = empleado_service.cambiar_estado_usuario(
            id_empleado,
            datos.activo
        )

        if empleado is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El empleado no existe o no tiene una cuenta de usuario."
            )

        return {
            "mensaje": (
                "Cuenta de usuario activada."
                if datos.activo
                else "Cuenta de usuario desactivada."
            ),
            "activo": datos.activo
        }

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )

    except Error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al cambiar el estado de la cuenta."
        )

@router.patch(
    "/{id_empleado}/rol",
    response_model=EmpleadoRespuesta,
    status_code=status.HTTP_200_OK
)
def cambiar_rol_empleado(
    datos: EmpleadoRolActualizar,
    id_empleado: int = Path(gt=0),
    usuario_actual: dict = Depends(obtener_usuario_actual)
):
    # Impedir que el administrador cambie su propio rol.
    if id_empleado == usuario_actual["idempleado"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No puedes cambiar tu propio rol."
        )

    try:
        empleado = empleado_service.cambiar_rol_empleado(
            id_empleado,
            datos.rol
        )

        if empleado is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El empleado no existe o no tiene una cuenta de usuario."
            )

        return empleado

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error)
        )

    except Error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al cambiar el rol del empleado."
        )

@router.delete(
    "/{id_empleado}",
    status_code=status.HTTP_204_NO_CONTENT
)
def eliminar_empleado(
    id_empleado: int = Path(gt=0),
    usuario_actual: dict = Depends(obtener_usuario_actual)
):
    # Impedir que el administrador elimine su propia cuenta.
    if id_empleado == usuario_actual["idempleado"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No puedes eliminar tu propia cuenta."
        )

    try:
        eliminado = empleado_service.eliminar_empleado(id_empleado)

        if not eliminado:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El empleado no existe."
            )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error)
        )

    except ForeignKeyViolation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "No se puede eliminar el empleado porque tiene "
                "ventas o rentas registradas."
            )
        )

    except Error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al eliminar el empleado."
        )