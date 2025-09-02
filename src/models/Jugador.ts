import type { IIdentificable } from "../interfaces/IIdentificable.js";

export type Posicion =
  | "arquero" | "defensor" | "mediocampista" | "delantero"
  | "base" | "escolta" | "alero" | "ala-pivot" | "pivot"
  | (string & {});

export class Jugador implements IIdentificable {
  public readonly id: string;
  public nombre: string;
  public edad: number;
  public posicion: Posicion | undefined;

  constructor(id: string, nombre: string, edad: number, posicion?: Posicion) {
    if (!id.trim()) throw new Error("El id del jugador no puede ser vacío.");
    if (!nombre.trim()) throw new Error("El nombre del jugador no puede ser vacío.");
    if (!Number.isInteger(edad) || edad <= 0) throw new Error("Edad inválida.");

    this.id = id;
    this.nombre = nombre;
    this.edad = edad;
    this.posicion = posicion;
  }

  toString(): string {
    const pos = this.posicion ? ` (${this.posicion})` : "";
    return `${this.nombre}${pos}, ${this.edad} años [${this.id}]`;
  }
}
