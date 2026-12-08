
from fastapi import APIRouter, HTTPException, status

from app.schemas.auth_schema import LoginRequest, LoginResponse
from app.services.auth_service import autenticar_usuario


router = APIRouter(
    prefix="/api/auth",
    tags=["Autenticación"]
)


@router.post(
    "/login",
    response_model=LoginResponse
)
def iniciar_sesion(datos: LoginRequest):

    try:
        resultado = autenticar_usuario(
            correo=str(datos.correo),
            contrasena=datos.contrasena
        )

        if resultado is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Correo o contraseña incorrectos."
            )

        return {
            "mensaje": "Inicio de sesión exitoso.",
            **resultado
        }

    except HTTPException:
        raise

    # except Exception:
    #     raise HTTPException(
    #         status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    #         detail="Ocurrió un error al iniciar sesión."
    #     )

    except Exception as error:
        print(f"ERROR REAL EN LOGIN: {repr(error)}")

    raise HTTPException(
        status_code=500,
        detail="Ocurrió un error al iniciar sesión."
    )
