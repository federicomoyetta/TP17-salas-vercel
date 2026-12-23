const { consultarClima } = require("../servicios/clima");

async function obtenerClima() {
  const clima = await consultarClima();

  return {
    clima,
    estado: clima.disponible ? 200 : 503,
  };
}

async function mostrarClima(req, res) {
  const { clima, estado } = await obtenerClima();

  res.status(estado).render("clima", {
    titulo: "Información meteorológica",
    clima,
  });
}

async function consultarClimaApi(req, res) {
  const { clima, estado } = await obtenerClima();

  res.status(estado).json(clima);
}

module.exports = {
  mostrarClima,
  consultarClimaApi,
};
