import { Deporte } from "./Deporte.js";
import type { Equipo } from "./Equipo.js";

export class Basquet extends Deporte {
  constructor() {
    super("Básquet", 5);
  }

  validar(equipo: Equipo): boolean {
    // Reglas específicas de básquet si quisieras (p.ej., posiciones).
    return this.validarCupos(equipo);
  }
}
