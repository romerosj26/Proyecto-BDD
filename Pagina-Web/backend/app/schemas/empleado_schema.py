
import re

from pydantic import BaseModel, Field, ConfigDict, field_validator


# ==========================================
# DATOS PARA REGISTRAR UN EMPLEADO
# ==========================================

class EmpleadoCrear(BaseModel):
    nombre: str = Field(min_length=1, max_length=60)
    apellido_paterno: str = Field(min_length=1, max_length=60)
    apellido_materno: str | None = Field(default=None, max_length=60)
    telefono: str = Field(min_length=1, max_length=15)
    correo: str = Field(min_length=5, max_length=100)

    nombre_usuario: str = Field(min_length=1, max_length=50)
    contrasena: str = Field(min_length=8, max_length=128)

    @field_validator(
        "nombre",
        "apellido_paterno",
        "telefono",
        "correo",
        "nombre_usuario",
        mode="before"
    )
    @classmethod
    def limpiar_texto(cls, valor):
        if isinstance(valor, str):
            return valor.strip()
        return valor

    @field_validator("apellido_materno", mode="before")
    @classmethod
    def limpiar_apellido_materno(cls, valor):
        if isinstance(valor, str):
            valor = valor.strip()
            return valor or None
        return valor

    @field_validator("correo")
    @classmethod
    def validar_correo(cls, valor):
        patron = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

        if not re.match(patron, valor):
            raise ValueError("El correo electrónico no es válido.")

        return valor.lower()

    @field_validator("telefono")
    @classmethod
    def validar_telefono(cls, valor):
        if not re.fullmatch(r"\+?[0-9]{7,14}", valor):
            raise ValueError("El teléfono debe contener entre 7 y 15 caracteres numéricos.")

        return valor

    @field_validator("nombre_usuario")
    @classmethod
    def validar_nombre_usuario(cls, valor):
        if not re.fullmatch(r"[a-zA-Z0-9_.-]+", valor):
            raise ValueError(
                "El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos."
            )

        return valor


# ==========================================
# DATOS PARA ACTUALIZAR UN EMPLEADO
# ==========================================

class EmpleadoActualizar(BaseModel):

    nombre: str | None = Field(default=None, min_length=1, max_length=60)
    apellido_paterno: str | None = Field(default=None, min_length=1, max_length=60)
    apellido_materno: str | None = Field(default=None, max_length=60)
    telefono: str | None = Field(default=None, min_length=1, max_length=15)
    correo: str | None = Field(default=None, min_length=5, max_length=100)

    @field_validator(
        "nombre",
        "apellido_paterno",
        "telefono",
        "correo",
        mode="before"
    )
    @classmethod
    def limpiar_texto(cls, valor):
        if isinstance(valor, str):
            return valor.strip()
        return valor

    @field_validator("apellido_materno", mode="before")
    @classmethod
    def limpiar_apellido_materno(cls, valor):
        if isinstance(valor, str):
            valor = valor.strip()
            return valor or None
        return valor

    @field_validator("correo")
    @classmethod
    def validar_correo(cls, valor):
        if valor is not None:
            patron = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

            if not re.match(patron, valor):
                raise ValueError("El correo electrónico no es válido.")

            return valor.lower()

        return valor

    @field_validator("telefono")
    @classmethod
    def validar_telefono(cls, valor):
        if valor is not None:
            if not re.fullmatch(r"\+?[0-9]{7,14}", valor):
                raise ValueError("El teléfono no es válido.")

        return valor


# ==========================================
# RESPUESTA DE EMPLEADO
# ==========================================

class EmpleadoRespuesta(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id_empleado: int
    numero_empleado: str 
    nombre: str
    apellido_paterno: str
    apellido_materno: str | None
    telefono: str
    correo: str

    nombre_usuario: str | None = None
    rol: str | None = None
    activo: bool | None = None


# ==========================================
# RESPUESTA DE ELIMINACIÓN / DESACTIVACIÓN
# ==========================================

class EmpleadoEstadoRespuesta(BaseModel):

    mensaje: str
    activo: bool

class EmpleadoEstadoActualizar(BaseModel):
    activo: bool

from typing import Literal


class EmpleadoRolActualizar(BaseModel):
    rol: Literal["Administrador", "Empleado"]