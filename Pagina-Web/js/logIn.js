
import { iniciarSesion } from "./servicios/auth.service.js";
import { validarCorreo } from "./shared/validaciones.js";

const formulario = document.getElementById("formulario-login");
const campoCorreo = document.getElementById("correo");
const campoContrasena = document.getElementById("contrasena");
const btnMostrarVisible = document.getElementById("mostrar-contrasena-visible");
const btnMostrarOculto = document.getElementById("mostrar-contrasena-oculto");
const errorCorreo = document.getElementById("error-correo");
const errorContrasena = document.getElementById("error-contrasena");
const mensajeGeneral = document.getElementById("mensaje-general");
const grupoCorreo = campoCorreo.closest(".grupo-campo");
const grupoContrasena = campoContrasena.closest(".grupo-campo");
const botonLogin = document.getElementById("btn-login");

// Mostrar contraseña
btnMostrarVisible.addEventListener("click", function () {
    campoContrasena.type = "text";
    btnMostrarVisible.hidden = true;
    btnMostrarOculto.hidden = false;
});

// Ocultar contraseña
btnMostrarOculto.addEventListener("click", function () {
    campoContrasena.type = "password";
    btnMostrarVisible.hidden = false;
    btnMostrarOculto.hidden = true;
});

// Validar formulario
function validarFormulario() {
    let formularioValido = true;

    const correo = campoCorreo.value.trim();
    const contrasena = campoContrasena.value;

    errorCorreo.textContent = "";
    errorContrasena.textContent = "";
    mensajeGeneral.textContent = "";

    grupoCorreo.classList.remove("campo-error");
    grupoContrasena.classList.remove("campo-error");

    if (correo === "") {
        errorCorreo.textContent = "El correo electrónico es obligatorio.";
        grupoCorreo.classList.add("campo-error");

        formularioValido = false;
    } else if (!validarCorreo(correo)) {
        errorCorreo.textContent = "Ingresa un correo electrónico válido.";
        grupoCorreo.classList.add("campo-error");

        formularioValido = false;
    }

    if (contrasena.trim() === "") {
        errorContrasena.textContent = "La contraseña es obligatoria.";
        grupoContrasena.classList.add("campo-error");

        formularioValido = false;
    }
    return formularioValido;
}

// Limpiar errores del correo
campoCorreo.addEventListener("input", function () {
    if (validarCorreo(campoCorreo.value.trim())) {
        grupoCorreo.classList.remove("campo-error");
        errorCorreo.textContent = "";
    }
});

// Limpiar errores de contraseña
campoContrasena.addEventListener("input", function () {
    if (campoContrasena.value.trim() !== "") {
        grupoContrasena.classList.remove("campo-error");
        errorContrasena.textContent = "";
    }
});

// Iniciar sesión
formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    if (!validarFormulario()) {
        return;
    }

    const correo = campoCorreo.value.trim();
    const contrasena = campoContrasena.value;

    botonLogin.disabled = true;
    botonLogin.textContent = "Iniciando sesión...";

    mensajeGeneral.textContent = "";

    try {
        const { respuesta, datos } = await iniciarSesion(
            correo,
            contrasena
        );

        if (!respuesta.ok) {
            mensajeGeneral.textContent = datos.detail || "No fue posible iniciar sesión.";
            return;
        }

        // Guardar la sesión durante la pestaña actual.
        sessionStorage.setItem("access_token", datos.access_token);

        sessionStorage.setItem(
            "usuario",
            JSON.stringify(datos.usuario)
        );

        // Acceso al dashboard.
        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Error de autenticación:", error);
        mensajeGeneral.textContent = "No fue posible conectar con el servidor.";
    } finally {
        botonLogin.disabled = false;
        botonLogin.textContent = "Iniciar sesión";
    }
});
