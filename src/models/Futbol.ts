import { Deporte } from "./Deporte.js";
import type { Equipo } from "./Equipo.js";

export class Futbol extends Deporte {
  constructor() {
    super("Fútbol", 11);
  }

  validar(equipo: Equipo): boolean {
    // Podrías agregar más reglas específicas de fútbol aquí (p.ej., al menos 1 arquero).
    return this.validarCupos(equipo);
  }
}
