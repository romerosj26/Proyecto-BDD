
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    correo: EmailStr
    contrasena: str = Field(min_length=1, max_length=128)


class UsuarioAutenticado(BaseModel):
    idusuario: int
    idempleado: int
    nombre: str
    correo: EmailStr
    rol: str


class LoginResponse(BaseModel):
    mensaje: str
    access_token: str
    token_type: str
    usuario: UsuarioAutenticado
