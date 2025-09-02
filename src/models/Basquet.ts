import { Deporte } from "./Deporte.js";
import type { Equipo } from "./Equipo.js";

export class Basquet extends Deporte {
  constructor() {
    super("Básquet", 5);
  }

  validar(equipo: Equipo): boolean {
    return this.validarCupos(equipo);
  }
}
