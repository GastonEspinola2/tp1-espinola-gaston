import type { ICompetidor } from "../interfaces/ICompetidor.js";
import { Jugador } from "./Jugador.js";

export class Equipo implements ICompetidor {
  public nombre: string;
  #jugadores: Map<string, Jugador>;

  constructor(nombre: string, jugadores?: Jugador[]) {
    if (!nombre.trim()) throw new Error("El nombre del equipo no puede ser vacío.");
    this.nombre = nombre;
    this.#jugadores = new Map();
    jugadores?.forEach((j) => this.agregarJugador(j));
  }

  agregarJugador(jugador: Jugador): void {
    if (this.#jugadores.has(jugador.id)) {
      throw new Error(`Jugador duplicado en equipo "${this.nombre}": id=${jugador.id}`);
    }
    this.#jugadores.set(jugador.id, jugador);
  }

  listarIntegrantes(): string[] {
    return Array.from(this.#jugadores.values()).map((j) => j.nombre);
  }

  get cantidad(): number {
    return this.#jugadores.size;
  }

  /** Uso interno (validaciones): copia segura de jugadores */
  getIntegrantes(): readonly Jugador[] {
    return Array.from(this.#jugadores.values());
  }

  toString(): string {
    return `Equipo ${this.nombre} (${this.cantidad} jugadores)`;
  }
}
