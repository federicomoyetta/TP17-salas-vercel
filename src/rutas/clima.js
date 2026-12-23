const express = require("express");

const { mostrarClima, consultarClimaApi } = require("../controladores/clima");

function crearRouterClima() {
  const router = express.Router();

  router.get("/clima", mostrarClima);
  router.get("/api/clima", consultarClimaApi);

  return router;
}

module.exports = { crearRouterClima };
