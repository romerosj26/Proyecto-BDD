
from decimal import Decimal

from app.schemas.vehiculo_schema import (
    VehiculoCrear,
    VehiculoActualizar,
    VehiculoHabilitarRenta
)


# PRUEBA 1: Registro válido

vehiculo = VehiculoCrear(
    vin="ABC12345678901234",
    marca="Nissan",
    modelo="Versa",
    anio=2024,
    color="Gris",
    kilometraje=0,
    precio_venta=Decimal("250000.00"),
    condicion="Nuevo"
)

print("Registro válido:", vehiculo)


# PRUEBA 2: Actualización parcial

actualizacion = VehiculoActualizar(
    kilometraje=15000
)

print(
    "Campos actualizados:",
    actualizacion.model_dump(exclude_unset=True)
)


# PRUEBA 3: Tarifa de renta válida

renta = VehiculoHabilitarRenta(
    tarifa_diaria=Decimal("650.00"),
    categoria="Sedán"
)

print("Renta válida:", renta)


# PRUEBA 4: Marca vacía (debe fallar)

try:
    VehiculoCrear(
        vin="ABC12345678901234",
        marca="   ",
        modelo="Versa",
        anio=2024,
        color="Gris",
        precio_venta=Decimal("250000.00"),
        condicion="Nuevo"
    )

except Exception as error:
    print("Error esperado:", error)


# PRUEBA 5: Actualización sin campos (debe fallar)

try:
    VehiculoActualizar()

except Exception as error:
    print("Error esperado:", error)
