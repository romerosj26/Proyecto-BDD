
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


# ==========================================
# REGISTRO DE INSPECCIONES
# ==========================================

class InspeccionCrear(BaseModel):

    tipo: Literal["Entrega", "Devolución"]

    kilometraje: int = Field(ge=0)

    nivel_combustible: int = Field(
        ge=0,
        le=100
    )

    observaciones: str | None = None


# ==========================================
# RESPUESTA DE INSPECCIÓN
# ==========================================

class InspeccionRespuesta(BaseModel):

    id_inspeccion: int
    id_renta: int

    tipo: str
    fecha_hora: datetime

    kilometraje: int
    nivel_combustible: int

    observaciones: str | None
