
from fastapi import FastAPI, HTTPException
import psycopg
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import obtener_conexion
from app.routers import vehiculo_router, auth_router, cliente_router
from app.routers.empleado_router import router as empleado_router
from app.routers.venta_router import router as venta_router
from app.routers.renta_router import router as renta_router
from app.routers.inspeccion_router import router as inspeccion_router
from app.routers.configuracion_router import router as configuracion_router


# Crear la aplicación
app = FastAPI(
    title="CONCESIONARIA IPN API",
    description="API para el sistema de gestión de CONCESIONARIA IPN",
    version="1.0.0"
)


# Configuración CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Endpoint principal
@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido a CONCESIONARIA IPN API",
        "estado": "Servidor funcionando correctamente"
    }


# Comprobar conexión con PostgreSQL
@app.get("/db-check")
def comprobar_base_datos():

    try:
        with obtener_conexion() as conexion:
            with conexion.cursor() as cursor:
                cursor.execute("""
                    SELECT
                        current_database(), current_user, version();
                """)

                resultado = cursor.fetchone()

                return {
                    "estado": "Conexión exitosa",
                    "base_datos": resultado[0],
                    "usuario": resultado[1],
                    "version_postgresql": resultado[2]
                }

    except psycopg.Error as error:

        print(f"Error de PostgreSQL: {error}")

        raise HTTPException(
            status_code=500,
            detail="No fue posible conectar con PostgreSQL."
        )


# Registrar routers
app.include_router(vehiculo_router.router)
app.include_router(auth_router.router)
app.include_router(cliente_router.router)
app.include_router(empleado_router)
app.include_router(venta_router)
app.include_router(renta_router)
app.include_router(inspeccion_router)
app.include_router(configuracion_router)