
from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator


# ==========================================
# REGISTRO DE VENTAS
# ==========================================

class VentaCrear(BaseModel):

    id_cliente: int = Field(gt=0)

    vehiculos: list[int] = Field(min_length=1)

    @field_validator("vehiculos")
    @classmethod
    def validar_vehiculos(cls, valores):

        if any(id_vehiculo <= 0 for id_vehiculo in valores):
            raise ValueError(
                "Los identificadores de vehículos deben ser positivos."
            )

        if len(valores) != len(set(valores)):
            raise ValueError(
                "No puedes incluir el mismo vehículo más de una vez."
            )

        return valores


# ==========================================
# RESPUESTA DE VENTA
# ==========================================

class VentaDetalleRespuesta(BaseModel):

    num_linea: int
    id_vehiculo: int
    precio_aplicado: Decimal


class VentaRespuesta(BaseModel):

    id_venta: int
    id_cliente: int
    id_empleado: int
    fecha: date
    importe_total: Decimal
    detalles: list[VentaDetalleRespuesta]
