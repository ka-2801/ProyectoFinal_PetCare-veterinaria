import { describe, expect, it } from "vitest";

import { DATOS_INICIALES, SERVICIOS } from "@/store/seed";
import { calcularEdad, contarVacunasPendientes, edadTexto, formatearFecha, formatearHora, formatearPrecio, proximasCitas } from "@/store/selectors";

const hoy = new Date(2026, 11, 2);
const mascota = (nombre: string) => DATOS_INICIALES.mascotas.find((m) => m.nombre === nombre)!;

describe("edad calculada desde fechaNacimiento", () => {
  it("Choco tiene 11 años y Luna 2 años", () => {
    expect(calcularEdad(mascota("Choco").fechaNacimiento, hoy).anios).toBe(11);
    expect(edadTexto(mascota("Luna").fechaNacimiento, hoy)).toBe("2 años");
  });

  it("no cuenta el año si aún no cumple", () => {
    expect(calcularEdad("2020-12-03", hoy).anios).toBe(5);
    expect(calcularEdad("2020-12-02", hoy).anios).toBe(6);
  });
});

describe("próximas citas", () => {
  it("solo incluye citas pendientes o confirmadas de hoy en adelante", () => {
    const lista = proximasCitas(DATOS_INICIALES.citas, "2026-12-02");
    expect(lista).toHaveLength(1);
    expect(lista[0]?.fecha).toBe("2026-12-10");
    expect(lista[0]?.estado).toBe("Confirmada");
    expect(formatearFecha(lista[0]!.fecha)).toBe("10 dic 2026");
    expect(formatearHora(lista[0]!.hora)).toBe("11:00 a.m.");
  });

  it("deja fuera las citas que ya pasaron", () => {
    expect(proximasCitas(DATOS_INICIALES.citas, "2026-12-11")).toHaveLength(0);
  });
});

describe("contadores y precios", () => {
  it("cuenta las vacunas que no están aplicadas", () => {
    expect(contarVacunasPendientes(DATOS_INICIALES.vacunas)).toBe(2);
  });

  it("usa los precios en MXN indicados", () => {
    const precios = Object.fromEntries(SERVICIOS.map((s) => [s.nombre, formatearPrecio(s)]));
    expect(precios).toEqual({
      "Consulta general": "$150",
      Vacunación: "$150",
      Desparasitación: "Desde $100 a $350",
      "Baño y estética": "$350",
      "Revisión médica": "$300",
      "Corte de uñas": "$200",
    });
  });
});
