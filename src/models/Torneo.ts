import { Partido } from "./Partido.js";
import type { Equipo } from "./Equipo.js";
import type { Deporte } from "./Deporte.js";

type KeyDep = string; // usamos deporte.nombre como clave

type Stats = {
  equipo: Equipo;
  pj: number; pg: number; pe: number; pp: number;
  gf: number; gc: number; dg: number; pts: number;
};

export class Torneo {
  #partidos: Map<string, Partido> = new Map();
  #equiposPorDeporte: Map<KeyDep, Equipo[]> = new Map();

  constructor(
    public readonly id: string,
    public nombre: string
  ) {
    if (!id.trim()) throw new Error("El id del torneo no puede ser vacío.");
    if (!nombre.trim()) throw new Error("El nombre del torneo no puede ser vacío.");
  }

  // ========= Equipos & programación =========
  inscribirEquipo(deporte: Deporte, equipo: Equipo): void {
    const k = deporte.nombre;
    const lista = this.#equiposPorDeporte.get(k) ?? [];
    if (lista.some(e => e === equipo)) {
      throw new Error(`El equipo "${equipo.nombre}" ya está inscripto en ${k}.`);
    }
    this.#equiposPorDeporte.set(k, [...lista, equipo]);
  }

  programarPartido(id: string, local: Equipo, visitante: Equipo, deporte: Deporte, fecha: number = 1): Partido {
    if (this.#partidos.has(id)) throw new Error(`Ya existe un partido con id=${id} en el torneo.`);
    const p = new Partido(id, local, visitante, deporte, fecha);
    this.#partidos.set(id, p);
    return p;
  }

  /**
   * Genera un fixture round-robin (todos contra todos, ida) para el deporte dado.
   * Si hay cantidad impar, se agrega un "bye" y se omiten los partidos con bye.
   * Retorna cantidad de fechas generadas.
   */
  generarFixtureRoundRobin(deporte: Deporte): number {
    const k = deporte.nombre;
    const equipos = [...(this.#equiposPorDeporte.get(k) ?? [])];
    if (equipos.length < 2) throw new Error(`Se necesitan al menos 2 equipos en ${k}.`);

    // Manejo de impar con bye (null)
    let tieneBye = false;
    if (equipos.length % 2 === 1) {
      equipos.push(null as unknown as Equipo);
      tieneBye = true;
    }

    const n = equipos.length;
    const rondas = n - 1; // con bye incluido
    const mitad = n / 2;

    // "Algoritmo del círculo": fijamos el primero, rotamos el resto
    const fijos = equipos[0];
    let rotativos = equipos.slice(1);

    let fecha = 1;
    for (let r = 0; r < rondas; r++) {
      const round: Array<[Equipo, Equipo]> = [];
      const izq = [fijos, ...rotativos.slice(0, mitad - 1)];
      const der = rotativos.slice(mitad - 1).reverse();

      for (let i = 0; i < izq.length; i++) {
        const A = izq[i];
        const B = der[i];
        if (!A || !B) continue; // bye
        // Alternamos localía por fecha
        const localPrimero = (r % 2 === 0);
        const local = localPrimero ? A : B;
        const vis   = localPrimero ? B : A;
        round.push([local, vis]);
      }

      // Programar partidos de la fecha r+1
      round.forEach((par, idx) => {
        const [local, visitante] = par;
        const id = `${k}-F${fecha}-M${idx + 1}`;
        this.programarPartido(id, local, visitante, deporte, fecha);
      });

      // Rotación: mover último de rotativos al inicio
      rotativos = [rotativos.pop() as Equipo, ...rotativos];
      fecha++;
    }

    // Si había bye, igualmente el nº de rondas es el correcto
    return rondas - (tieneBye ? 0 : 0);
  }

  // ========= Jugar & consultar =========
  jugarFecha(deporte: Deporte, fecha: number): void {
    const k = deporte.nombre;
    this.#partidosPor((p) => p.deporte.nombre === k && p.fecha === fecha)
      .forEach((p) => p.jugar());
  }

  jugarTodo(deporte: Deporte): void {
    const k = deporte.nombre;
    this.#partidosPor(p => p.deporte.nombre === k).forEach(p => {
      if (!p.resultado) p.jugar();
    });
  }

  buscarPartido(id: string): Partido | undefined {
    return this.#partidos.get(id);
  }

  listarPartidos(): string[] {
    return Array.from(this.#partidos.values())
      .sort((a, b) => a.fecha - b.fecha)
      .map((p) => p.toString());
  }

  listarPorFecha(deporte: Deporte, fecha: number): string[] {
    const k = deporte.nombre;
    return this.#partidosPor(p => p.deporte.nombre === k && p.fecha === fecha)
      .sort((a, b) => a.id.localeCompare(b.id))
      .map(p => p.toString());
  }

  get cantidadPartidos(): number { return this.#partidos.size; }

  // ========= Tabla de posiciones =========
  tabla(deporte: Deporte): Stats[] {
    const k = deporte.nombre;
    const equipos = this.#equiposPorDeporte.get(k) ?? [];
    const mapa = new Map<string, Stats>();

    // init
    for (const e of equipos) {
      mapa.set(e.nombre, { equipo: e, pj:0, pg:0, pe:0, pp:0, gf:0, gc:0, dg:0, pts:0 });
    }

    // acumular
    this.#partidosPor(p => p.deporte.nombre === k && !!p.resultado).forEach(p => {
      const r = p.resultado!;
      const L = mapa.get(p.local.nombre)!;
      const V = mapa.get(p.visitante.nombre)!;

      L.pj++; V.pj++;
      L.gf += r.golesLocal; L.gc += r.golesVisitante;
      V.gf += r.golesVisitante; V.gc += r.golesLocal;

      if (r.golesLocal > r.golesVisitante) { L.pg++; V.pp++; L.pts += 3; }
      else if (r.golesLocal < r.golesVisitante) { V.pg++; L.pp++; V.pts += 3; }
      else { L.pe++; V.pe++; L.pts += 1; V.pts += 1; }

      L.dg = L.gf - L.gc;
      V.dg = V.gf - V.gc;
    });

    // ordenar: puntos, diferencia, goles a favor, nombre
    return Array.from(mapa.values()).sort((a, b) =>
      b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || a.equipo.nombre.localeCompare(b.equipo.nombre)
    );
  }

  // ========= Internos =========
  #partidosPor(pred: (p: Partido) => boolean): Partido[] {
    return Array.from(this.#partidos.values()).filter(pred);
  }
}
