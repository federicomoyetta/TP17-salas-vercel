const express = require("express");

const {
  prepararAreaReservas,
  validarReserva,
} = require("../middleware/reservas");

const { exigirSesion } = require("../middleware/auth");

const { crearControladorReservas } = require("../controladores/reservas");

function crearReservasRouter(servicio) {
  const router = express.Router();

  const controlador = crearControladorReservas(servicio);

  router.use(prepararAreaReservas);

  router.get("/", controlador.listarReservas);

  router.get("/nueva", exigirSesion, controlador.mostrarFormulario);

  router.get("/:id/editar", exigirSesion, controlador.mostrarEdicion);

  router.post("/:id/editar", exigirSesion, controlador.guardarEdicion);

  router.get("/:id/estado", exigirSesion, controlador.mostrarCambioParcial);

  router.post("/:id/estado", exigirSesion, controlador.guardarCambioParcial);

  router.get(
    "/:id/eliminar",
    exigirSesion,
    controlador.mostrarConfirmacionEliminacion,
  );

  router.post("/:id/eliminar", exigirSesion, controlador.eliminarReserva);

  router.get("/:id/propietario", exigirSesion, controlador.mostrarPropietario);

  router.get("/:id", controlador.mostrarDetalle);

  router.post("/", exigirSesion, validarReserva, controlador.crearReserva);

  return router;
}

module.exports = crearReservasRouter;
