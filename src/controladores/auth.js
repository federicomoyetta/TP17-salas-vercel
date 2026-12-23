const crypto = require("node:crypto");
const usuarios = require("../servicios/usuarios");
const { nombreCookie, opcionesCookie } = require("../config/sesion");

const {
  registrarFalloLogin,
  limpiarIntentosLogin,
} = require("../middleware/limite-login");

function esApi(req) {
  return req.baseUrl === "/api/auth";
}

function mostrarRegistro(req, res) {
  res.render("auth/registro", {
    titulo: "Crear cuenta",
    error: "",
    email: "",
  });
}

async function registrar(req, res) {
  const usuario = await usuarios.registrar(req.body);

  if (esApi(req)) {
    return res.status(201).json({ usuario });
  }

  res.status(201).render("auth/registrado", {
    titulo: "Cuenta creada",
    email: usuario.email,
  });
}

function mostrarLogin(req, res) {
  res.render("auth/login", {
    titulo: "Iniciar sesión",
    error: "",
    email: "",
  });
}

async function login(req, res, next) {
  let usuario;

  try {
    usuario = await usuarios.autenticar(req.body);
  } catch (error) {
    if (error.estadoAuth === 400 || error.estadoAuth === 401) {
      registrarFalloLogin(req);
    }

    return next(error);
  }

  limpiarIntentosLogin(req);

  req.session.regenerate((error) => {
    if (error) {
      return next(error);
    }

    req.session.usuario = usuario;
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");

    req.session.save((fallo) => {
      if (fallo) {
        return next(fallo);
      }

      if (esApi(req)) {
        return res.status(200).json({ usuario });
      }

      res.redirect(303, "/reservas");
    });
  });
}

function manejarErrorAuth(error, req, res, next) {
  if (!error.estadoAuth) {
    return next(error);
  }

  if (esApi(req)) {
    return res.status(error.estadoAuth).json({
      error: error.message,
    });
  }

  const email = typeof req.body?.email === "string" ? req.body.email : "";

  const esLogin = req.path === "/login";

  res
    .status(error.estadoAuth)
    .render(esLogin ? "auth/login" : "auth/registro", {
      titulo: esLogin ? "Iniciar sesión" : "Crear cuenta",
      error: error.message,
      email,
    });
}

function obtenerCsrf(req, res) {
  res.set("Cache-Control", "no-store");

  res.json({
    csrfToken: req.session.csrfToken,
  });
}

function verSesion(req, res) {
  if (!req.session.usuario) {
    return res.status(401).json({
      error: "Iniciá sesión.",
    });
  }

  res.json({
    usuario: req.session.usuario,
  });
}

function salir(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie(nombreCookie, opcionesCookie);

    if (esApi(req)) {
      return res.status(204).end();
    }

    res.redirect(303, "/auth/login");
  });
}

module.exports = {
  mostrarRegistro,
  registrar,
  mostrarLogin,
  login,
  obtenerCsrf,
  verSesion,
  salir,
  manejarErrorAuth,
};
