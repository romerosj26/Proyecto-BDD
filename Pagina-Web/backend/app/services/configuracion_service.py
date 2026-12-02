from app.repositories import configuracion_repository


VALORES_PREDETERMINADOS = {
    "nombre_comercial": "AUTOMERI",
    "razon_social": "",
    "rfc": "",
    "telefono": "",
    "correo": "",
    "direccion": "",
    "moneda": "MXN",
    "formato_fecha": "DD/MM/YYYY",
    "zona_horaria": "America/Mexico_City",
    "duracion_renta_dias": 1
}


def obtener_configuracion():

    configuracion = configuracion_repository.obtener_configuracion()

    # Si la tabla existe pero aún no tiene fila, se devuelven
    # los valores iniciales.
    return configuracion or dict(VALORES_PREDETERMINADOS)


def actualizar_configuracion(datos):

    return configuracion_repository.actualizar_configuracion(
        datos.model_dump()
    )