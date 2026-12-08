
from app.database.connection import obtener_conexion


def obtener_usuario_por_correo(correo: str):
    """
    Busca una cuenta de usuario mediante el correo
    electrónico asociado al empleado.
    """

    consulta = """
        SELECT
            u.idusuario,
            u.idempleado,
            u.nombreusuario,
            u.password_hash,
            u.rol,
            u.activo,
            e.nombre,
            e.apellidopaterno,
            e.apellidomaterno,
            e.correo
        FROM usuario AS u
        INNER JOIN empleado AS e
            ON u.idempleado = e.idempleado
        WHERE LOWER(TRIM(e.correo)) = LOWER(TRIM(%s));
    """

    with obtener_conexion() as conexion:
        with conexion.cursor() as cursor:
            cursor.execute(consulta, (correo,))
            resultado = cursor.fetchone()

    if resultado is None:
        return None

    return {
        "idusuario": resultado[0],
        "idempleado": resultado[1],
        "nombreusuario": resultado[2],
        "password_hash": resultado[3],
        "rol": resultado[4],
        "activo": resultado[5],
        "nombre": resultado[6],
        "apellidopaterno": resultado[7],
        "apellidomaterno": resultado[8],
        "correo": resultado[9]
    }

def obtener_usuario_por_id(idusuario: int):
    """
    Busca una cuenta mediante su identificador.
    """

    consulta = """
        SELECT
            u.idusuario,
            u.idempleado,
            u.rol,
            u.activo
        FROM usuario AS u
        WHERE u.idusuario = %s;
    """

    with obtener_conexion() as conexion:
        with conexion.cursor() as cursor:
            cursor.execute(consulta, (idusuario,))
            resultado = cursor.fetchone()

    if resultado is None:
        return None

    return {
        "idusuario": resultado[0],
        "idempleado": resultado[1],
        "rol": resultado[2],
        "activo": resultado[3]
    }
