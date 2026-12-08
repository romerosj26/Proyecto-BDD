
import os
import jwt

from datetime import datetime, timedelta, timezone
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError

from app.repositories.auth_repository import obtener_usuario_por_correo

password_hasher = PasswordHasher()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "30"))


def autenticar_usuario(correo: str, contrasena: str):

    if not JWT_SECRET_KEY:
        raise RuntimeError("No se configuró JWT_SECRET_KEY.")

    usuario = obtener_usuario_por_correo(correo)

    if usuario is None or not usuario["activo"]:
        return None

    try:
        password_hasher.verify(
            usuario["password_hash"],
            contrasena
        )

    except (VerifyMismatchError, VerificationError):
        return None

    fecha_expiracion = datetime.now(timezone.utc) + timedelta(
        minutes=JWT_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(usuario["idusuario"]),
        "idempleado": usuario["idempleado"],
        "rol": usuario["rol"],
        "exp": fecha_expiracion,
        "iat": datetime.now(timezone.utc)
    }

    token = jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "usuario": {
            "idusuario": usuario["idusuario"],
            "idempleado": usuario["idempleado"],
            "nombre": usuario["nombre"],
            "correo": usuario["correo"],
            "rol": usuario["rol"]
        }
    }