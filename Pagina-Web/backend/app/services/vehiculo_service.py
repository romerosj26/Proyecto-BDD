from app.repositories import vehiculo_repository


def obtener_vehiculos():

    vehiculos = vehiculo_repository.obtener_todos()

    return vehiculos

def crear_vehiculo(datos):
    return vehiculo_repository.crear_vehiculo(datos)

def actualizar_vehiculo(id_vehiculo, datos):
    return vehiculo_repository.actualizar_vehiculo(
        id_vehiculo,
        datos
    )

def habilitar_renta(id_vehiculo, datos):
    return vehiculo_repository.habilitar_renta(
        id_vehiculo,
        datos
    )

def deshabilitar_renta(id_vehiculo):
    return vehiculo_repository.deshabilitar_renta(
        id_vehiculo
    )


def habilitar_venta(id_vehiculo, datos):
    return vehiculo_repository.habilitar_venta(
        id_vehiculo,
        datos
    )

def obtener_vehiculos_habilitados_renta():
    return vehiculo_repository.obtener_habilitados_renta()


def eliminar_vehiculo(id_vehiculo):
    return vehiculo_repository.eliminar_vehiculo(id_vehiculo)