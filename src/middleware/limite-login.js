const intentos = new Map();

const MAX_INTENTOS = 5;
const VENTANA_MS = 15 * 60 * 1000;

function obtenerRegistro(ip) {
  const ahora = Date.now();

  for (const [direccion, registro] of intentos) {
    if (registro.expira <= ahora) {
      intentos.delete(direccion);
    }
  }

  return intentos.get(ip);
}

function limitarLogin(req, res, next) {
  const registro = obtenerRegistro(req.ip);

  if (registro && registro.cantidad >= MAX_INTENTOS) {
    const segundos = Math.ceil((registro.expira - Date.now()) / 1000);

    res.set("Retry-After", String(Math.max(1, segundos)));

    const mensaje =
      "Demasiados intentos fallidos. Intentá nuevamente más tarde.";

    if (req.baseUrl === "/api/auth") {
      return res.status(429).json({
        error: mensaje,
      });
    }

    return res.status(429).render("auth/login", {
      titulo: "Iniciar sesión",
      error: mensaje,
      email: "",
    });
  }

  next();
}

function registrarFalloLogin(req) {
  const ip = req.ip;
  const registro = obtenerRegistro(ip);

  if (registro) {
    registro.cantidad += 1;
  } else {
    intentos.set(ip, {
      cantidad: 1,
      expira: Date.now() + VENTANA_MS,
    });
  }
}

function limpiarIntentosLogin(req) {
  intentos.delete(req.ip);
}

module.exports = {
  limitarLogin,
  registrarFalloLogin,
  limpiarIntentosLogin,
};
