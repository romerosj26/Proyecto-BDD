
from getpass import getpass

from argon2 import PasswordHasher

from app.database.connection import obtener_conexion


def crear_administrador():

    print("\n=== CREAR ADMINISTRADOR AUTOMERI ===\n")

    idempleado = int(input("ID del empleado: "))
    nombreusuario = input("Nombre de usuario: ").strip()

    contrasena = getpass("Contraseña: ")
    confirmacion = getpass("Confirmar contraseña: ")

    if not nombreusuario:
        print("El nombre de usuario es obligatorio.")
        return

    if len(contrasena) < 10:
        print("La contraseña debe tener al menos 10 caracteres.")
        return

    if contrasena != confirmacion:
        print("Las contraseñas no coinciden.")
        return

    hasher = PasswordHasher()
    password_hash = hasher.hash(contrasena)

    try:
        with obtener_conexion() as conexion:
            with conexion.cursor() as cursor:

                cursor.execute(
                    "SELECT idempleado FROM empleado WHERE idempleado = %s",
                    (idempleado,)
                )

                if cursor.fetchone() is None:
                    print("El empleado no existe.")
                    return

                cursor.execute("""
                    INSERT INTO usuario (
                        idempleado,
                        nombreusuario,
                        password_hash,
                        rol,
                        activo
                    )
                    VALUES (%s, %s, %s, 'Administrador', TRUE)
                    RETURNING idusuario;
                """, (
                    idempleado,
                    nombreusuario,
                    password_hash
                ))

                idusuario = cursor.fetchone()[0]

        print("\nAdministrador creado correctamente.")
        print(f"ID de usuario: {idusuario}")
        print(f"ID de empleado: {idempleado}")
        print(f"Nombre de usuario: {nombreusuario}")

    except Exception as error:
        print(f"\nNo fue posible crear el administrador: {error}")


if __name__ == "__main__":
    crear_administrador()
