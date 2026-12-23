const express = require("express");

const auth = require("../controladores/auth");
const { limitarLogin } = require("../middleware/limite-login");

function crearRouterAuth() {
  const router = express.Router();

  router.get("/registro", auth.mostrarRegistro);
  router.post("/registro", auth.registrar);

  router.get("/login", auth.mostrarLogin);
  router.post("/login", limitarLogin, auth.login);

  router.post("/salir", auth.salir);

  router.use(auth.manejarErrorAuth);

  return router;
}

function crearRouterAuthApi() {
  const router = express.Router();

  router.get("/csrf", auth.obtenerCsrf);
  router.get("/sesion", auth.verSesion);

  router.post("/registro", auth.registrar);
  router.post("/login", limitarLogin, auth.login);
  router.post("/salir", auth.salir);

  router.use(auth.manejarErrorAuth);

  return router;
}

module.exports = {
  crearRouterAuth,
  crearRouterAuthApi,
};
