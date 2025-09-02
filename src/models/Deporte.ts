import type { Equipo } from "./Equipo.js";

export abstract class Deporte {
  constructor(
    public readonly nombre: string,
    public readonly maxPorEquipo: number
  ) {
    if (!nombre.trim()) throw new Error("El nombre del deporte no puede ser vacío.");
    if (!Number.isInteger(maxPorEquipo) || maxPorEquipo <= 0) {
      throw new Error("maxPorEquipo debe ser un entero positivo.");
    }
  }

  /** Cada deporte define sus reglas de validación del equipo */
  abstract validar(equipo: Equipo): boolean;

  /** Regla base: 1..maxPorEquipo */
  protected validarCupos(equipo: Equipo): boolean {
    const cant = equipo.cantidad;
    return cant >= 1 && cant <= this.maxPorEquipo;
  }
}
