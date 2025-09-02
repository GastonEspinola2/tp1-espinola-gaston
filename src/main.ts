// src/main.ts
import { Jugador } from "./models/Jugador.js";
import { Equipo } from "./models/Equipo.js";
import { Futbol } from "./models/Futbol.js";
import { Basquet } from "./models/Basquet.js";
import { Torneo } from "./models/Torneo.js";

function genId(prefijo: string, n: number): string {
  return `${prefijo}-${n}`;
}

function crearJugadores(cant: number, prefijo: string, posicion?: string) {
  const arr: Jugador[] = [];
  for (let i = 1; i <= cant; i++) {
    arr.push(new Jugador(genId(prefijo, i), `${prefijo} Jug${i}`, 18 + (i % 10), posicion));
  }
  return arr;
}

function presentarTabla(titulo: string, filas: ReturnType<Torneo["tabla"]>) {
  console.log(`\n${titulo}`);
  console.log("Equipo                PJ  PG  PE  PP   GF  GC  DG   Pts");
  for (const s of filas) {
    const line = `${s.equipo.nombre.padEnd(20)}  ${s.pj.toString().padStart(2)}  ${s.pg
      .toString().padStart(2)}  ${s.pe.toString().padStart(2)}  ${s.pp.toString().padStart(2)}   ${s.gf
      .toString().padStart(2)}  ${s.gc.toString().padStart(2)}  ${s.dg
      .toString().padStart(3)}   ${s.pts.toString().padStart(3)}`;
    console.log(line);
  }
}

// Campeón + plantel (seguro con noUncheckedIndexedAccess)
function anunciarCampeon(torneo: Torneo, deporte: Futbol | Basquet) {
  const tabla = torneo.tabla(deporte);
  const campeon = tabla.at(0); // Stats | undefined
  if (!campeon) {
    console.log(`\n( No hay equipos inscriptos en ${deporte.nombre} )`);
    return;
  }

  console.log(`\nCampeón de ${deporte.nombre}: ${campeon.equipo.nombre} (${campeon.pts} pts, DG ${campeon.dg})`);

  // 👥 Nombres de los jugadores del equipo campeón
  const nombres = campeon.equipo.listarIntegrantes();
  console.log(`Plantel campeón (${nombres.length}): ${nombres.join(", ")}`);

  // Podio opcional
  const podio = tabla.slice(0, 3);
  if (podio.length > 1) {
    console.log("Podio:");
    podio.forEach((s, i) => {
      console.log(`  ${i + 1}. ${s.equipo.nombre} - ${s.pts} pts (DG ${s.dg})`);
    });
  }
}

function main() {
  console.log("Bienvenidos a la Copa Intercolegial");

  const futbol = new Futbol();   // 11 por equipo
  const basquet = new Basquet(); // 5 por equipo
  const torneo = new Torneo("T-001", "Copa Intercolegial");

  // ====== Equipos de FÚTBOL (4 equipos) ======
  const tigres  = new Equipo("Tigres",  crearJugadores(11, "TIG"));
  const leones  = new Equipo("Leones",  crearJugadores(11, "LEO"));
  const pumas   = new Equipo("Pumas",   crearJugadores(11, "PUM"));
  const coyotes = new Equipo("Coyotes", crearJugadores(11, "COY"));
  [tigres, leones, pumas, coyotes].forEach(e => torneo.inscribirEquipo(futbol, e));

  // ====== Equipos de BÁSQUET (4 equipos) ======
  const halcones = new Equipo("Halcones", crearJugadores(5, "HAL", "base"));
  const zorros   = new Equipo("Zorros",   crearJugadores(5, "ZOR", "alero"));
  const toros    = new Equipo("Toros",    crearJugadores(5, "TOR"));
  const linces   = new Equipo("Linces",   crearJugadores(5, "LIN"));
  [halcones, zorros, toros, linces].forEach(e => torneo.inscribirEquipo(basquet, e));

  // ====== Generar fixture completo (todos contra todos) ======
  const fechasFutbol  = torneo.generarFixtureRoundRobin(futbol);   // 4 equipos → 3 fechas
  const fechasBasquet = torneo.generarFixtureRoundRobin(basquet);  // 4 equipos → 3 fechas

  console.log(`Se programaron ${fechasFutbol} fechas de Fútbol y ${fechasBasquet} fechas de Básquet.\n`);
  console.log("El torneo comienza... ¡suerte a todos!\n");

  // ====== Jugar TODAS las fechas de cada deporte ======
  for (let f = 1; f <= fechasFutbol; f++) {
    console.log(`=== Fecha ${f} – Fútbol ===`);
    torneo.jugarFecha(futbol, f);
    torneo.listarPorFecha(futbol, f).forEach(l => console.log(" • " + l));
    presentarTabla("Tabla de Fútbol", torneo.tabla(futbol));
    console.log();
  }

  for (let f = 1; f <= fechasBasquet; f++) {
    console.log(`=== Fecha ${f} – Básquet ===`);
    torneo.jugarFecha(basquet, f);
    torneo.listarPorFecha(basquet, f).forEach(l => console.log(" • " + l));
    presentarTabla("Tabla de Básquet", torneo.tabla(basquet));
    console.log();
  }

  // ====== Campeones + planteles ======
  anunciarCampeon(torneo, futbol);
  anunciarCampeon(torneo, basquet);

  console.log("\nEl torneo ha finalizado. ¡Gracias por acompañarnos!");
}

main();
