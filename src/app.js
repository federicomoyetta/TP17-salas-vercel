const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const helmet = require("helmet");

const { manejarErrores } = require("./middleware/errores");
const { crearSesion } = require("./config/sesion");

const { prepararCsrf, validarCsrf } = require("./middleware/csrf");

const {
  identificarSolicitud,
  medirDuracion,
} = require("./middleware/solicitudes");

const crearReservasRouter = require("./rutas/reservas");
const { crearRouterReservasApi } = require("./rutas/reservas-api");
const { crearControladorReservas } = require("./controladores/reservas");

const { crearRouterAuth, crearRouterAuthApi } = require("./rutas/auth");
const { crearRouterClima } = require("./rutas/clima");

function crearApp(servicio, configuracion) {
  const app = express();

  app.locals.usuario = null;

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "upgrade-insecure-requests":
            process.env.NODE_ENV === "production" ? [] : null,
        },
      },
      strictTransportSecurity: process.env.NODE_ENV === "production",
    }),
  );

  app.use(morgan(configuracion.formatoMorgan));
  app.use(identificarSolicitud);
  app.use(medirDuracion);

  app.set("view engine", "ejs");
  app.set("views", __dirname + "/../views");

  app.use(expressLayouts);
  app.set("layout", "layouts/main");

  app.use(express.static(__dirname + "/../public"));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());

  app.use(crearSesion());

  app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null;
    next();
  });

  app.use(prepararCsrf);
  app.use(validarCsrf);

  const controlador = crearControladorReservas(servicio);

  app.get("/", (req, res) => {
    res.render("inicio", {
      titulo: "Inicio - Sistema de Reservas",
    });
  });

  app.get("/estado", async (req, res) => {
    res.json({
      servicio: "activo",
      reservas: await servicio.contar(),
      solicitudId: res.locals.solicitudId,
    });
  });

  app.use("/auth", crearRouterAuth());
  app.use("/api/auth", crearRouterAuthApi());

  app.use("/reservas", crearReservasRouter(servicio));
  app.use("/api/reservas", crearRouterReservasApi(controlador));

  app.use(crearRouterClima());

  app.use((req, res) => {
    if (req.originalUrl.startsWith("/api/")) {
      return res.status(404).json({
        error: "La dirección solicitada no existe.",
      });
    }

    res.status(404).render("no-encontrado", {
      titulo: "404 - Página no encontrada",
      mensaje: "La dirección solicitada no existe.",
    });
  });

  app.use(manejarErrores);
  return app;
}

module.exports = {
  crearApp,
};
