export class Resultado {
  constructor(
    public readonly golesLocal: number,
    public readonly golesVisitante: number
  ) {
    if (!Number.isInteger(golesLocal) || golesLocal < 0) {
      throw new Error("golesLocal inválido.");
    }
    if (!Number.isInteger(golesVisitante) || golesVisitante < 0) {
      throw new Error("golesVisitante inválido.");
    }
  }

  toString(): string {
    return `${this.golesLocal} - ${this.golesVisitante}`;
  }
}
