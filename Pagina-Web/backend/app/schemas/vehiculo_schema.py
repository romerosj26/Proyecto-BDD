
# from decimal import Decimal
# from typing import Literal

# from pydantic import (
#     BaseModel,
#     Field,
#     field_validator,
#     model_validator
# )


# # ==========================================
# # RESPUESTA DE VEHÍCULOS
# # ==========================================

# class VehiculoRespuesta(BaseModel):

#     id_vehiculo: int
#     vin: str
#     marca: str
#     modelo: str
#     anio: int
#     color: str
#     kilometraje: int
#     tipo: Literal["Automatico", "Estandar"] | None = None
#     version: str | None = None
#     placas: str | None = None
#     estado_inventario: str

#     precio_venta: Decimal | None = None
#     condicion: str | None = None

#     tarifa_diaria: Decimal | None = None
#     categoria_renta: str | None = None

#     habilitado_renta: bool


# # ==========================================
# # REGISTRO DE VEHÍCULOS
# # ==========================================

# class VehiculoCrear(BaseModel):

#     vin: str = Field(min_length=17, max_length=17)

#     marca: str = Field(min_length=1, max_length=40)
#     modelo: str = Field(min_length=1, max_length=40)

#     anio: int = Field(ge=1980, le=2100)

#     color: str = Field(min_length=1, max_length=30)

#     kilometraje: int = Field(default=0, ge=0)

#     tipo: Literal["Automatico", "Estandar"] | None = None
#     version: str | None = Field(default=None, max_length=100)
#     placas: str | None = Field(default=None, max_length=15)

#     precio_venta: Decimal = Field(
#         gt=0,
#         max_digits=12,
#         decimal_places=2
#     )

#     condicion: Literal["Nuevo", "Usado"]

#     estado: Literal["Disponible", "Mantenimiento"] = "Disponible"

#     @field_validator("vin", "marca", "modelo", "color")
#     @classmethod
#     def quitar_espacios(cls, valor):

#         valor = valor.strip()

#         if not valor:
#             raise ValueError("El campo no puede estar vacío.")

#         return valor


# # ==========================================
# # ACTUALIZACIÓN DE VEHÍCULOS
# # ==========================================

# class VehiculoActualizar(BaseModel):

#     vin: str | None = Field(
#         default=None,
#         min_length=17,
#         max_length=17
#     )

#     marca: str | None = Field(
#         default=None,
#         min_length=1,
#         max_length=40
#     )

#     modelo: str | None = Field(
#         default=None,
#         min_length=1,
#         max_length=40
#     )

#     anio: int | None = Field(
#         default=None,
#         ge=1980,
#         le=2100
#     )

#     color: str | None = Field(
#         default=None,
#         min_length=1,
#         max_length=30
#     )

#     kilometraje: int | None = Field(
#         default=None,
#         ge=0
#     )

#     tipo: Literal["Automatico", "Estandar"] | None = None
        
#     version: str | None = Field(
#         default=None, 
#         max_length=100
#     )
    
#     placas: str | None = Field(
#         default=None, 
#         max_length=15
#     )

#     precio_venta: Decimal | None = Field(
#         default=None,
#         gt=0,
#         max_digits=12,
#         decimal_places=2
#     )

#     condicion: Literal["Nuevo", "Usado"] | None = None

#     estado: Literal["Disponible", "Mantenimiento"] | None = None

#     @field_validator("vin", "marca", "modelo", "color")
#     @classmethod
#     def quitar_espacios(cls, valor):

#         if valor is not None:

#             valor = valor.strip()

#             if not valor:
#                 raise ValueError("El campo no puede estar vacío.")

#         return valor

#     @model_validator(mode="after")
#     def validar_campos(self):

#         if not self.model_fields_set:
#             raise ValueError(
#                 "Debes proporcionar al menos un campo."
#             )

#         opcionales = {"tipo", "version", "placas"}

#         for campo in self.model_fields_set:

#             if campo in opcionales:
#                 continue

#             if getattr(self, campo) is None:
#                 raise ValueError(
#                     f"El campo '{campo}' no puede ser nulo."
#                 )

#         return self


# # ==========================================
# # HABILITACIÓN PARA RENTA
# # ==========================================

# class VehiculoHabilitarRenta(BaseModel):

#     tarifa_diaria: Decimal = Field(
#         gt=0,
#         max_digits=10,
#         decimal_places=2
#     )

#     categoria: str = Field(
#         min_length=1,
#         max_length=30
#     )

#     @field_validator("categoria")
#     @classmethod
#     def validar_categoria(cls, valor):

#         valor = valor.strip()

#         if not valor:
#             raise ValueError(
#                 "La categoría no puede estar vacía."
#             )

#         return valor


# # ==========================================
# # RESPUESTA DE HABILITACIÓN PARA RENTA
# # ==========================================

# class VehiculoRentaRespuesta(BaseModel):

#     id_vehiculo: int

#     habilitado_renta: bool

#     tarifa_diaria: Decimal

#     categoria_renta: str


# # ==========================================
# # HABILITACIÓN PARA VENTA
# # ==========================================

# class VehiculoHabilitarVenta(BaseModel):

#     precio_venta: Decimal = Field(
#         gt=0,
#         max_digits=10,
#         decimal_places=2
#     )

#     condicion: str = Field(
#         min_length=1,
#         max_length=20
#     )

#     @field_validator("condicion")
#     @classmethod
#     def validar_condicion(cls, valor):

#         valor = valor.strip()

#         if valor not in ("Nuevo", "Usado"):
#             raise ValueError(
#                 "La condición debe ser Nuevo o Usado."
#             )

#         return valor


# # ==========================================
# # RESPUESTA DE HABILITACIÓN PARA VENTA
# # ==========================================

# class VehiculoVentaRespuesta(BaseModel):

#     id_vehiculo: int

#     habilitado_venta: bool

#     precio_venta: Decimal

#     condicion: str

from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    field_validator,
    model_validator
)


# ==========================================
# RESPUESTA DE VEHÍCULOS
# ==========================================

class VehiculoRespuesta(BaseModel):

    id_vehiculo: int
    vin: str
    marca: str
    modelo: str
    anio: int
    color: str
    kilometraje: int
    tipo: Literal["Automatico", "Estandar"] | None = None
    version: str | None = None
    placas: str | None = None
    estado_inventario: str

    precio_venta: Decimal | None = None
    condicion: str | None = None

    tarifa_diaria: Decimal | None = None
    categoria_renta: str | None = None

    habilitado_renta: bool


# ==========================================
# REGISTRO DE VEHÍCULOS
# ==========================================

class VehiculoCrear(BaseModel):

    vin: str = Field(min_length=17, max_length=17)

    marca: str = Field(min_length=1, max_length=40)
    modelo: str = Field(min_length=1, max_length=40)

    anio: int = Field(ge=1980, le=2100)

    color: str = Field(min_length=1, max_length=30)

    kilometraje: int = Field(default=0, ge=0)

    tipo: Literal["Automatico", "Estandar"] | None = None
    version: str | None = Field(default=None, max_length=100)
    placas: str | None = Field(default=None, max_length=15)

    precio_venta: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    condicion: Literal["Nuevo", "Usado"]

    estado: Literal["Disponible", "Mantenimiento"] = "Disponible"

    @field_validator("vin", "marca", "modelo", "color")
    @classmethod
    def quitar_espacios(cls, valor):

        valor = valor.strip()

        if not valor:
            raise ValueError("El campo no puede estar vacío.")

        return valor


# ==========================================
# ACTUALIZACIÓN DE VEHÍCULOS
# ==========================================

class VehiculoActualizar(BaseModel):

    vin: str | None = Field(
        default=None,
        min_length=17,
        max_length=17
    )

    marca: str | None = Field(
        default=None,
        min_length=1,
        max_length=40
    )

    modelo: str | None = Field(
        default=None,
        min_length=1,
        max_length=40
    )

    anio: int | None = Field(
        default=None,
        ge=1980,
        le=2100
    )

    color: str | None = Field(
        default=None,
        min_length=1,
        max_length=30
    )

    kilometraje: int | None = Field(
        default=None,
        ge=0
    )

    tipo: Literal["Automatico", "Estandar"] | None = None
        
    version: str | None = Field(
        default=None, 
        max_length=100
    )
    
    placas: str | None = Field(
        default=None, 
        max_length=15
    )

    precio_venta: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    condicion: Literal["Nuevo", "Usado"] | None = None

    estado: Literal["Disponible", "Mantenimiento"] | None = None

    @field_validator("version", "placas")
    @classmethod
    def vacio_a_nulo(cls, valor):

        if valor is not None and not valor.strip():
            return None

        return valor

    @field_validator("vin", "marca", "modelo", "color")
    @classmethod
    def quitar_espacios(cls, valor):

        if valor is not None:

            valor = valor.strip()

            if not valor:
                raise ValueError("El campo no puede estar vacío.")

        return valor

    @model_validator(mode="after")
    def validar_campos(self):

        if not self.model_fields_set:
            raise ValueError(
                "Debes proporcionar al menos un campo."
            )

        opcionales = {"tipo", "version", "placas"}

        for campo in self.model_fields_set:

            if campo in opcionales:
                continue

            if getattr(self, campo) is None:
                raise ValueError(
                    f"El campo '{campo}' no puede ser nulo."
                )

        return self


# ==========================================
# HABILITACIÓN PARA RENTA
# ==========================================

class VehiculoHabilitarRenta(BaseModel):

    tarifa_diaria: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2
    )

    categoria: str = Field(
        min_length=1,
        max_length=30
    )

    @field_validator("categoria")
    @classmethod
    def validar_categoria(cls, valor):

        valor = valor.strip()

        if not valor:
            raise ValueError(
                "La categoría no puede estar vacía."
            )

        return valor


# ==========================================
# RESPUESTA DE HABILITACIÓN PARA RENTA
# ==========================================

class VehiculoRentaRespuesta(BaseModel):

    id_vehiculo: int

    habilitado_renta: bool

    tarifa_diaria: Decimal

    categoria_renta: str


# ==========================================
# HABILITACIÓN PARA VENTA
# ==========================================

class VehiculoHabilitarVenta(BaseModel):

    precio_venta: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2
    )

    condicion: str = Field(
        min_length=1,
        max_length=20
    )

    @field_validator("condicion")
    @classmethod
    def validar_condicion(cls, valor):

        valor = valor.strip()

        if valor not in ("Nuevo", "Usado"):
            raise ValueError(
                "La condición debe ser Nuevo o Usado."
            )

        return valor


# ==========================================
# RESPUESTA DE HABILITACIÓN PARA VENTA
# ==========================================

class VehiculoVentaRespuesta(BaseModel):

    id_vehiculo: int

    habilitado_venta: bool

    precio_venta: Decimal

    condicion: str