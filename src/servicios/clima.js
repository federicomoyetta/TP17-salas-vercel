const ejemplo = require("./clima-ejemplo.json");

const localidad = "San Fernando del Valle de Catamarca";

const url =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=-28.47&longitude=-65.78" +
  "&current=temperature_2m,wind_speed_10m" +
  "&timezone=America%2FArgentina%2FCatamarca";

function representarClima(dato, fuente) {
  const actual = dato?.current;

  if (
    !actual ||
    typeof actual.time !== "string" ||
    !Number.isFinite(Date.parse(actual.time)) ||
    !Number.isFinite(actual.temperature_2m) ||
    !Number.isFinite(actual.wind_speed_10m) ||
    actual.wind_speed_10m < 0
  ) {
    return {
      disponible: false,
      mensaje: "Los datos meteorológicos no son válidos.",
    };
  }

  return {
    disponible: true,
    localidad,
    hora: actual.time,
    temperatura: actual.temperature_2m,
    viento: actual.wind_speed_10m,
    fuente,
  };
}

async function consultarClima(opciones = {}) {
  const modo = opciones.modo ?? process.env.CLIMA_MODO ?? "local";

  if (modo === "local") {
    return representarClima(ejemplo, "ejemplo-local");
  }

  if (modo !== "externo") {
    throw new Error("Revisá CLIMA_MODO.");
  }

  const solicitar = opciones.solicitar ?? globalThis.fetch;
  const signal = AbortSignal.timeout(3000);

  try {
    const respuesta = await solicitar(url, { signal });

    if (!respuesta.ok) {
      return {
        disponible: false,
        mensaje: "Open-Meteo no está disponible.",
      };
    }

    return representarClima(await respuesta.json(), "Open-Meteo");
  } catch (error) {
    const mensaje =
      signal.aborted || error.name === "TimeoutError"
        ? "Open-Meteo tardó demasiado."
        : "No se pudo consultar el clima.";

    return {
      disponible: false,
      mensaje,
    };
  }
}

module.exports = { consultarClima };
