import type { Equipo } from "./Equipo.js";
import type { Deporte } from "./Deporte.js";
import { Resultado } from "./Resultado.js";

export class Partido {
  public resultado?: Resultado;

  constructor(
    public readonly id: string,
    public readonly local: Equipo,
    public readonly visitante: Equipo,
    public readonly deporte: Deporte,
    public readonly fecha: number = 1
  ) {
    if (!id.trim()) throw new Error("El id del partido no puede ser vacío.");
    if (local === visitante) {
      throw new Error("El local y el visitante no pueden ser el mismo equipo.");
    }
  }

  puedeJugar(): boolean {
    return (
      this.local !== this.visitante &&
      this.deporte.validar(this.local) &&
      this.deporte.validar(this.visitante)
    );
  }

  jugar(golesLocal?: number, golesVisitante?: number): void {
    if (this.resultado) throw new Error("El partido ya fue jugado.");
    if (!this.puedeJugar()) {
      throw new Error("El partido no puede jugarse: equipos inválidos para el deporte o equipos iguales.");
    }

    let gl = golesLocal;
    let gv = golesVisitante;

    if (gl === undefined || gv === undefined) {
      gl = Math.floor(Math.random() * 6);
      gv = Math.floor(Math.random() * 6);
    }

    this.resultado = new Resultado(gl, gv);
  }

  toString(): string {
    const base = `[${this.deporte.nombre}] Fecha ${this.fecha}: ${this.local.nombre} vs ${this.visitante.nombre}`;
    return this.resultado ? `${base} | Resultado: ${this.resultado}` : `${base} | Aún no jugado`;
  }
}
