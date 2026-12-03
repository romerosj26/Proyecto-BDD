
from app.repositories import empleado_repository
from app.services.auth_service import password_hasher


# ==========================================
# CONSULTAR EMPLEADOS
# ==========================================

def obtener_empleados():
    return empleado_repository.obtener_todos()


def obtener_empleado(id_empleado):
    return empleado_repository.obtener_por_id(id_empleado)


# ==========================================
# REGISTRAR EMPLEADO Y CUENTA
# ==========================================

def crear_empleado(datos):

    datos_empleado = datos.model_dump()

    # Generar el hash antes de guardar la contraseña.
    datos_empleado["password_hash"] = password_hasher.hash(
        datos_empleado.pop("contrasena")
    )

    return empleado_repository.crear_empleado(datos_empleado)


# ==========================================
# ACTUALIZAR EMPLEADO
# ==========================================

def actualizar_empleado(id_empleado, datos):

    campos = datos.model_dump(exclude_unset=True)

    if not campos:
        raise ValueError(
            "Debes proporcionar al menos un campo para actualizar."
        )

    # Solo el apellido materno puede quedar vacío.
    for campo, valor in campos.items():

        if campo != "apellido_materno" and valor is None:
            raise ValueError(
                f"El campo {campo} no puede ser nulo."
            )

        if isinstance(valor, str) and not valor.strip():
            if campo != "apellido_materno":
                raise ValueError(
                    f"El campo {campo} no puede estar vacío."
                )

    return empleado_repository.actualizar_empleado(
        id_empleado,
        campos
    )


# ==========================================
# ACTIVAR / DESACTIVAR CUENTA
# ==========================================

def cambiar_estado_usuario(id_empleado, activo):

    if not isinstance(activo, bool):
        raise ValueError("El estado debe ser verdadero o falso.")

    return empleado_repository.cambiar_estado_usuario(
        id_empleado,
        activo
    )

def cambiar_rol_empleado(id_empleado, nuevo_rol):
    if nuevo_rol not in ("Administrador", "Empleado"):
        raise ValueError("El rol proporcionado no es válido.")

    return empleado_repository.cambiar_rol(
        id_empleado,
        nuevo_rol
    )

def eliminar_empleado(id_empleado):
    return empleado_repository.eliminar_empleado(id_empleado)