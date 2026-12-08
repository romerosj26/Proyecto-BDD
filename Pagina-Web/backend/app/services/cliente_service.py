
from app.repositories import cliente_repository


# ==========================================
# CONSULTAR CLIENTES
# ==========================================

def obtener_clientes():

    return cliente_repository.obtener_todos()


def obtener_cliente(id_cliente):

    return cliente_repository.obtener_por_id(id_cliente)


# ==========================================
# REGISTRAR CLIENTE
# ==========================================

def crear_cliente(datos):

    datos_cliente = datos.model_dump()

    return cliente_repository.crear_cliente(datos_cliente)


# ==========================================
# ACTUALIZAR CLIENTE
# ==========================================

def actualizar_cliente(id_cliente, datos, usuario):

    campos = datos.model_dump(exclude_unset=True)

    # El administrador puede modificar todos los campos.
    if usuario["rol"] == "Administrador":
        pass

    # El empleado tiene permisos limitados.
    elif usuario["rol"] == "Empleado":

        campos_permitidos = {
            "correo",
            "calle",
            "numero",
            "colonia",
            "codigo_postal",
            "alcaldia_municipio",
            "telefonos"
        }

        campos_prohibidos = (
            set(campos.keys()) - campos_permitidos
        )

        if campos_prohibidos:
            raise PermissionError(
                "No tienes permisos para modificar: "
                + ", ".join(sorted(campos_prohibidos))
            )

    else:
        raise PermissionError(
            "No tienes permisos para modificar clientes."
        )

    return cliente_repository.actualizar_cliente(
        id_cliente,
        campos
    )


# ==========================================
# ELIMINAR CLIENTE
# ==========================================

def eliminar_cliente(id_cliente):

    return cliente_repository.eliminar_cliente(id_cliente)
