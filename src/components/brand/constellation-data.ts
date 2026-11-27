/**
 * La W di Cassiopea: le cinque stelle (proporzioni della costellazione vera, normalizzate)
 * e la stella a quattro punte del marchio. Usate da ConstellationLine e HeroConstellation.
 */
export const W: readonly (readonly [number, number])[] = [
  [0, 18], [22, 40], [46, 22], [70, 38], [92, 6],
];

/** viewBox che contiene la W con un margine per le punte delle stelle */
export const W_VIEWBOX = "-6 0 104 46";

/** Stella a quattro punte centrata in 0,0 (raggio 4.6) */
export const STAR_PATH = "M0-4.6Q.92-.92 4.6 0Q.92.92 0 4.6Q-.92.92-4.6 0Q-.92-.92 0-4.6Z";
