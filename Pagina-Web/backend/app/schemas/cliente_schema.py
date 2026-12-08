
import re
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    field_validator,
    model_validator
)


# ==========================================
# RESPUESTA DE CLIENTES
# ==========================================

class ClienteRespuesta(BaseModel):

    id_cliente: int

    nombre: str
    apellido_paterno: str
    apellido_materno: str | None

    correo: str

    calle: str
    numero: str
    colonia: str
    codigo_postal: str

    alcaldia_municipio: str
    estado_cliente: str

    telefonos: list[str]


# ==========================================
# REGISTRO DE CLIENTES
# ==========================================

class ClienteCrear(BaseModel):

    nombre: str = Field(min_length=1, max_length=60)

    apellido_paterno: str = Field(
        min_length=1,
        max_length=60
    )

    apellido_materno: str | None = Field(
        default=None,
        max_length=60
    )

    correo: str = Field(
        min_length=5,
        max_length=100
    )

    calle: str = Field(min_length=1, max_length=80)

    numero: str = Field(min_length=1, max_length=10)

    colonia: str = Field(min_length=1, max_length=60)

    codigo_postal: str = Field(
        min_length=5,
        max_length=5
    )

    alcaldia_municipio: str = Field(
        min_length=1,
        max_length=60
    )

    estado_cliente: Literal["Activo", "Inactivo"] = "Activo"

    telefonos: list[str] = Field(default_factory=list)

    @field_validator(
        "nombre",
        "apellido_paterno",
        "apellido_materno",
        "correo",
        "calle",
        "numero",
        "colonia",
        "alcaldia_municipio"
    )
    @classmethod
    def quitar_espacios(cls, valor):

        if valor is not None:
            valor = valor.strip()

            if not valor:
                raise ValueError(
                    "El campo no puede estar vacío."
                )

        return valor

    @field_validator("correo")
    @classmethod
    def validar_correo(cls, valor):

        patron = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

        if not re.match(patron, valor):
            raise ValueError(
                "El correo electrónico no tiene un formato válido."
            )

        return valor

    @field_validator("codigo_postal")
    @classmethod
    def validar_codigo_postal(cls, valor):

        if not re.fullmatch(r"[0-9]{5}", valor):
            raise ValueError(
                "El código postal debe contener exactamente 5 dígitos."
            )

        return valor

    @field_validator("telefonos")
    @classmethod
    def validar_telefonos(cls, telefonos):

        telefonos_limpios = []

        for telefono in telefonos:

            telefono = telefono.strip()

            if not re.fullmatch(r"\+?[0-9]{7,15}", telefono):
                raise ValueError(
                    "Cada teléfono debe contener entre 7 y 15 dígitos."
                )

            if telefono in telefonos_limpios:
                raise ValueError(
                    "No puedes registrar teléfonos duplicados."
                )

            telefonos_limpios.append(telefono)

        return telefonos_limpios


# ==========================================
# ACTUALIZACIÓN DE CLIENTES
# ==========================================

class ClienteActualizar(BaseModel):

    nombre: str | None = Field(
        default=None,
        min_length=1,
        max_length=60
    )

    apellido_paterno: str | None = Field(
        default=None,
        min_length=1,
        max_length=60
    )

    apellido_materno: str | None = Field(
        default=None,
        max_length=60
    )

    correo: str | None = Field(
        default=None,
        min_length=5,
        max_length=100
    )

    calle: str | None = Field(
        default=None,
        min_length=1,
        max_length=80
    )

    numero: str | None = Field(
        default=None,
        min_length=1,
        max_length=10
    )

    colonia: str | None = Field(
        default=None,
        min_length=1,
        max_length=60
    )

    codigo_postal: str | None = Field(
        default=None,
        min_length=5,
        max_length=5
    )

    alcaldia_municipio: str | None = Field(
        default=None,
        min_length=1,
        max_length=60
    )

    estado_cliente: Literal["Activo", "Inactivo"] | None = None

    telefonos: list[str] | None = None

    @field_validator(
        "nombre",
        "apellido_paterno",
        "apellido_materno",
        "correo",
        "calle",
        "numero",
        "colonia",
        "alcaldia_municipio"
    )
    @classmethod
    def quitar_espacios(cls, valor):

        if valor is not None:
            valor = valor.strip()

            if not valor:
                raise ValueError(
                    "El campo no puede estar vacío."
                )

        return valor

    @field_validator("correo")
    @classmethod
    def validar_correo(cls, valor):

        if valor is not None:

            patron = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

            if not re.match(patron, valor):
                raise ValueError(
                    "El correo electrónico no tiene un formato válido."
                )

        return valor

    @field_validator("codigo_postal")
    @classmethod
    def validar_codigo_postal(cls, valor):

        if valor is not None:

            if not re.fullmatch(r"[0-9]{5}", valor):
                raise ValueError(
                    "El código postal debe contener exactamente 5 dígitos."
                )

        return valor

    @field_validator("telefonos")
    @classmethod
    def validar_telefonos(cls, telefonos):

        if telefonos is not None:

            telefonos_limpios = []

            for telefono in telefonos:

                telefono = telefono.strip()

                if not re.fullmatch(r"\+?[0-9]{7,15}", telefono):
                    raise ValueError(
                        "Cada teléfono debe contener entre 7 y 15 dígitos."
                    )

                if telefono in telefonos_limpios:
                    raise ValueError(
                        "No puedes registrar teléfonos duplicados."
                    )

                telefonos_limpios.append(telefono)

            return telefonos_limpios

        return telefonos

    @model_validator(mode="after")
    def validar_campos(self):

        if not self.model_fields_set:
            raise ValueError(
                "Debes proporcionar al menos un campo."
            )

        for campo in self.model_fields_set:

            valor = getattr(self, campo)

            if valor is None and campo != "apellido_materno":
                raise ValueError(
                    f"El campo '{campo}' no puede ser nulo."
                )

        return self


# ==========================================
# ELIMINACIÓN DE CLIENTES
# ==========================================

class ClienteEliminarRespuesta(BaseModel):

    mensaje: str
