
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, model_validator


# ==========================================
# REGISTRO DE RENTAS
# ==========================================

class RentaCrear(BaseModel):

    id_cliente: int = Field(gt=0)
    id_vehiculo: int = Field(gt=0)

    fecha_hora_inicio: datetime
    fecha_hora_dev_prevista: datetime

    @model_validator(mode="after")
    def validar_periodo(self):

        if (
            self.fecha_hora_inicio.tzinfo is not None
            or self.fecha_hora_dev_prevista.tzinfo is not None
        ):
            raise ValueError(
                "Las fechas deben enviarse sin zona horaria."
            )

        if self.fecha_hora_dev_prevista <= self.fecha_hora_inicio:
            raise ValueError(
                "La fecha de devolución debe ser posterior "
                "a la fecha de inicio."
            )

        return self


# ==========================================
# RESPUESTA DE RENTA
# ==========================================

class RentaRespuesta(BaseModel):

    id_renta: int
    id_cliente: int
    id_empleado: int
    id_vehiculo: int

    fecha_hora_inicio: datetime
    fecha_hora_dev_prevista: datetime
    fecha_hora_dev_real: datetime | None

    tarifa_aplicada: Decimal
    importe_total: Decimal
    estado: str
