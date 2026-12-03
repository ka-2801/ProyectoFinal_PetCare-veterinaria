import { describe, expect, it } from "vitest";

import { DATOS_INICIALES } from "@/store/seed";
import { agruparCitas, estadoDeVacuna, estadoVacunacion, HORARIOS, historialMedico, horariosDisponibles } from "@/store/selectors";
import type { Cita, Vacuna } from "@/store/types";
import { validarCita, validarPerfil, validarVacuna } from "@/store/validaciones";

const cita = (parcial: Partial<Cita>): Cita => ({
  id: "c",
  mascotaId: "pet-choco",
  servicioId: "srv-consulta",
  fecha: "2026-12-10",
  hora: "11:00",
  motivo: "",
  estado: "Pendiente",
  ...parcial,
});

const vacuna = (parcial: Partial<Vacuna>): Vacuna => ({
  id: "v",
  mascotaId: "pet-choco",
  nombre: "Antirrábica",
  fechaAplicacion: null,
  proximaFecha: null,
  veterinario: "",
  observaciones: "",
  estado: "Pendiente",
  ...parcial,
});

describe("horarios de las citas", () => {
  it("van cada media hora, de 9:00 a 17:30", () => {
    expect(HORARIOS).toHaveLength(18);
    expect(HORARIOS[0]).toBe("09:00");
    expect(HORARIOS.at(-1)).toBe("17:30");
  });

  it("ocultan los ocupados por citas activas, pero no los de citas canceladas", () => {
    const citas = [cita({ hora: "11:00", estado: "Confirmada" }), cita({ id: "c2", hora: "11:30", estado: "Cancelada" })];
    const libres = horariosDisponibles(citas, "2026-12-10");
    expect(libres).not.toContain("11:00");
    expect(libres).toContain("11:30");
    expect(libres).toHaveLength(17);
  });

  it("no ocupan horarios de otra fecha", () => {
    expect(horariosDisponibles([cita({ fecha: "2026-12-11" })], "2026-12-10")).toHaveLength(18);
  });

  it("si la fecha es hoy, quitan los horarios que ya pasaron", () => {
    const libres = horariosDisponibles([cita({ hora: "11:00" })], "2026-12-10", { hoyISO: "2026-12-10", hora: "10:00" });
    expect(libres).toHaveLength(14);
    expect(libres[0]).toBe("10:30");
  });
});

describe("agrupar citas", () => {
  it("separa por estado y no completa citas por la fecha", () => {
    const g = agruparCitas(DATOS_INICIALES.citas);
    expect(g.proximas).toHaveLength(1);
    expect(g.anteriores).toHaveLength(1);
    expect(g.canceladas).toHaveLength(1);
    const vieja = agruparCitas([cita({ fecha: "2020-01-01", estado: "Pendiente" })]);
    expect(vieja.proximas).toHaveLength(1);
    expect(vieja.anteriores).toHaveLength(0);
  });
});

describe("estado de vacunación de una mascota", () => {
  it("sin registros", () => {
    expect(estadoVacunacion([], "2026-12-02").estado).toBe("Sin registros");
  });

  it("al día cuando todas están aplicadas", () => {
    const r = estadoVacunacion([vacuna({ estado: "Aplicada", fechaAplicacion: "2026-03-10", proximaFecha: "2027-03-10" })], "2026-12-02");
    expect(r.estado).toBe("Al día");
    expect(r.pendientes).toBe(0);
  });

  it("pendiente si hay alguna por aplicar y muestra su fecha", () => {
    const r = estadoVacunacion([vacuna({ estado: "Próxima", proximaFecha: "2026-12-20" })], "2026-12-02");
    expect(r).toEqual({ estado: "Pendiente", pendientes: 1, proximaFecha: "2026-12-20" });
  });

  it("deduce el estado de una vacuna por sus fechas", () => {
    expect(estadoDeVacuna("2026-03-10", null)).toBe("Aplicada");
    expect(estadoDeVacuna(null, "2026-12-20")).toBe("Próxima");
    expect(estadoDeVacuna(null, null)).toBe("Pendiente");
  });
});

describe("historial médico", () => {
  it("solo incluye citas completadas y vacunas aplicadas de esa mascota", () => {
    const luna = historialMedico(DATOS_INICIALES.citas, DATOS_INICIALES.vacunas, "pet-luna");
    expect(luna).toHaveLength(2);
    expect(luna.every((e) => (e.tipo === "cita" ? e.cita.mascotaId : e.vacuna.mascotaId) === "pet-luna")).toBe(true);
    const choco = historialMedico(DATOS_INICIALES.citas, DATOS_INICIALES.vacunas, "pet-choco");
    expect(choco).toHaveLength(1);
    expect(choco[0]?.tipo).toBe("vacuna");
  });
});

describe("validaciones", () => {
  it("la cita exige mascota, servicio, fecha y hora", () => {
    const e = validarCita({ mascotaId: "", servicioId: "", fecha: "", hora: "" }, "2026-12-02");
    expect(Object.keys(e).sort()).toEqual(["fecha", "hora", "mascotaId", "servicioId"]);
  });

  it("la cita no acepta fechas pasadas", () => {
    expect(validarCita({ mascotaId: "m", servicioId: "s", fecha: "2026-12-01", hora: "10:00" }, "2026-12-02").fecha).toBeDefined();
    expect(validarCita({ mascotaId: "m", servicioId: "s", fecha: "2026-12-02", hora: "10:00" }, "2026-12-02")).toEqual({});
  });

  it("el perfil valida correo y teléfono de 10 dígitos", () => {
    expect(validarPerfil({ nombre: "Karen", correo: "karen@correo.com", telefono: "33 1234 5678" })).toEqual({});
    const e = validarPerfil({ nombre: "", correo: "karen@", telefono: "123456789" });
    expect(Object.keys(e).sort()).toEqual(["correo", "nombre", "telefono"]);
  });

  it("la vacuna pide nombre y alguna fecha, y la próxima debe ser posterior", () => {
    expect(validarVacuna({ mascotaId: "m", nombre: "", fechaAplicacion: "", proximaFecha: "" })).toHaveProperty("nombre");
    expect(validarVacuna({ mascotaId: "m", nombre: "X", fechaAplicacion: "2026-12-10", proximaFecha: "2026-12-01" })).toHaveProperty("proximaFecha");
    expect(validarVacuna({ mascotaId: "m", nombre: "X", fechaAplicacion: "2026-12-01", proximaFecha: "2027-12-01" })).toEqual({});
  });
});
