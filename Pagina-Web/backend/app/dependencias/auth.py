
import jwt

from fastapi import Depends, HTTPException, status
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from app.services.auth_service import (
    JWT_SECRET_KEY,
    JWT_ALGORITHM
)

from app.repositories.auth_repository import obtener_usuario_por_id


# Esquema para recibir el token Bearer
esquema_bearer = HTTPBearer(auto_error=False)


def obtener_usuario_actual(
    credenciales: HTTPAuthorizationCredentials | None = Depends(esquema_bearer)
):
    """
    Valida el JWT y comprueba que el usuario siga activo
    en la base de datos.
    """

    # 1. Comprobar que se haya enviado un token
    if credenciales is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No se proporcionó un token de autenticación.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # 2. Comprobar que exista la clave secreta
    if not JWT_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="La configuración de autenticación no está disponible."
        )

    token = credenciales.credentials

    try:
        # 3. Verificar firma y expiración del JWT
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El token de autenticación ha expirado.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El token de autenticación no es válido.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # 4. Recuperar la identidad del token
    idusuario = payload.get("sub")
    idempleado = payload.get("idempleado")

    # 5. Comprobar que existan los identificadores
    if not idusuario or not idempleado:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El token no contiene una identidad válida.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    try:
        idusuario = int(idusuario)
        idempleado = int(idempleado)

        if idusuario <= 0 or idempleado <= 0:
            raise ValueError

    except (TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La identidad del token no es válida.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # 6. Consultar el estado actual del usuario en PostgreSQL
    usuario = obtener_usuario_por_id(idusuario)

    # 7. Comprobar que la cuenta siga existiendo y activa
    if usuario is None or not usuario["activo"]:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La cuenta de usuario no existe o está deshabilitada.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # 8. Comprobar que el empleado asociado siga correspondiendo
    if usuario["idempleado"] != idempleado:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La identidad del usuario ya no es válida.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # 9. Devolver los datos actuales de PostgreSQL
    return {
        "idusuario": usuario["idusuario"],
        "idempleado": usuario["idempleado"],
        "rol": usuario["rol"]
    }

def requiere_rol(*roles_permitidos):
    """
    Comprueba que el usuario autenticado tenga
    alguno de los roles autorizados.
    """

    def verificar_rol(
        usuario=Depends(obtener_usuario_actual)
    ):
        if usuario["rol"] not in roles_permitidos:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos para realizar esta operación."
            )

        return usuario

    return verificar_rol