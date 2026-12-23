const test = require("node:test");
const assert = require("node:assert/strict");

const { consultarClima } = require("../src/servicios/clima");

test("Consulta meteorológica exitosa", async () => {
  const clima = await consultarClima({
    modo: "externo",
    solicitar: async () => ({
      ok: true,
      json: async () => ({
        current: {
          time: "2026-12-21T08:00",
          temperature_2m: 26.5,
          wind_speed_10m: 12.3,
        },
      }),
    }),
  });

  assert.equal(clima.disponible, true);
  assert.equal(clima.localidad, "San Fernando del Valle de Catamarca");
  assert.equal(clima.temperatura, 26.5);
  assert.equal(clima.viento, 12.3);
  assert.equal(clima.fuente, "Open-Meteo");
});

test("Consulta meteorológica fallida", async () => {
  const clima = await consultarClima({
    modo: "externo",
    solicitar: async () => ({
      ok: false,
      status: 503,
    }),
  });

  assert.equal(clima.disponible, false);
  assert.equal(clima.mensaje, "Open-Meteo no está disponible.");
});
