const crypto = require("node:crypto");

function prepararCsrf(req, res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }

  res.locals.csrfToken = req.session.csrfToken;

  next();
}

function validarCsrf(req, res, next) {
  const metodosProtegidos = ["POST", "PUT", "PATCH", "DELETE"];

  if (!metodosProtegidos.includes(req.method)) {
    return next();
  }

  const esApi = req.originalUrl.startsWith("/api/");

  const tokenRecibido = esApi ? req.get("X-CSRF-Token") : req.body?._csrf;

  const tokenEsperado = req.session.csrfToken;

  let tokenValido = false;

  if (typeof tokenRecibido === "string" && typeof tokenEsperado === "string") {
    const recibido = Buffer.from(tokenRecibido);
    const esperado = Buffer.from(tokenEsperado);

    tokenValido =
      recibido.length === esperado.length &&
      crypto.timingSafeEqual(recibido, esperado);
  }

  if (!tokenValido) {
    const mensaje = "El token de seguridad CSRF no es válido.";

    if (esApi) {
      return res.status(403).json({
        error: mensaje,
      });
    }

    return res.status(403).render("no-encontrado", {
      titulo: "403 - Solicitud prohibida",
      mensaje,
    });
  }

  if (req.body && Object.hasOwn(req.body, "_csrf")) {
    delete req.body._csrf;
  }

  next();
}

module.exports = {
  prepararCsrf,
  validarCsrf,
};
