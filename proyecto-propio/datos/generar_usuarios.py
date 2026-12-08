import csv
import sys
from getpass import getpass
from pathlib import Path

from argon2 import PasswordHasher

SALIDA = Path(__file__).resolve().parent / "usuarios.csv"

numero = input("Número de empleado (ej. EMP-001): ").strip()
nombre = input("Nombre de usuario: ").strip()
contrasena = getpass("Contraseña (mínimo 10 caracteres): ")
if getpass("Confirmar contraseña: ") != contrasena:
    sys.exit("Las contraseñas no coinciden.")
if not numero or not nombre or len(contrasena) < 10:
    sys.exit("Datos inválidos.")

nuevo = not SALIDA.exists()
with SALIDA.open("a", encoding="utf-8", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    if nuevo:
        w.writerow(["numeroEmpleado", "nombreUsuario", "passwordHash", "rol", "activo"])
    w.writerow([numero, nombre, PasswordHasher().hash(contrasena), "Administrador", "true"])
print("Usuario agregado en", SALIDA)
