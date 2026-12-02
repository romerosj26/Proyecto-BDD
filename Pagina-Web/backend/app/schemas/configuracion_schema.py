import re

from typing import Literal

from pydantic import BaseModel, Field, field_validator




# ==========================================
# RESPUESTA
# ==========================================

class ConfiguracionRespuesta(BaseModel):

    nombre_comercial: str
    razon_social: str
    rfc: str
    telefono: str
    correo: str
    direccion: str

    moneda: str
    formato_fecha: str
    zona_horaria: str

    duracion_renta_dias: int


# ==========================================
# ACTUALIZACIÓN (reemplaza la configuración completa)
# ==========================================

class ConfiguracionActualizar(BaseModel):

    nombre_comercial: str = Field(min_length=1, max_length=100)
    razon_social: str = Field(default="", max_length=150)
    rfc: str = Field(default="", max_length=13)
    telefono: str = Field(default="", max_length=15)
    correo: str = Field(default="", max_length=100)
    direccion: str = Field(default="", max_length=200)

    moneda: Literal["MXN", "USD", "EUR"]
    formato_fecha: Literal["DD/MM/YYYY", "YYYY-MM-DD", "MM/DD/YYYY"]
    zona_horaria: Literal[
        "America/Mexico_City",
        "America/Cancun",
        "America/Monterrey",
        "America/Tijuana",
        "America/Merida"
    ]

    duracion_renta_dias: int = Field(ge=1, le=365)

    @field_validator(
        "nombre_comercial",
        "razon_social",
        "rfc",
        "telefono",
        "correo",
        "direccion"
    )
    @classmethod
    def limpiar_espacios(cls, valor):
        return valor.strip()

    @field_validator("nombre_comercial")
    @classmethod
    def validar_nombre(cls, valor):
        if not valor:
            raise ValueError("El nombre comercial es obligatorio.")
        return valor

    @field_validator("rfc")
    @classmethod
    def validar_rfc(cls, valor):
        valor = valor.upper()

        if valor and not re.fullmatch(
            r"[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}",
            valor
        ):
            raise ValueError("El RFC no tiene un formato válido.")

        return valor

    @field_validator("telefono")
    @classmethod
    def validar_telefono(cls, valor):
        if valor and not re.fullmatch(r"[0-9+()\-\s]{7,15}", valor):
            raise ValueError("El teléfono no tiene un formato válido.")

        return valor

    @field_validator("correo")
    @classmethod
    def validar_correo(cls, valor):
        if valor and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", valor):
            raise ValueError("El correo electrónico no es válido.")

        return valor