/** Voci del menu. Sulla pagina corsi le ancore puntano alla homepage. */
export const nav = (home: boolean) => {
  const a = (h: string) => (home ? h : `/${h}`);
  return [
    { href: a("#occasioni"), testo: "Occasioni" },
    { href: a("#spazio"), testo: "Lo spazio" },
    { href: a("#prezzi"), testo: "Prezzi" },
    { href: a("#domande"), testo: "Domande" },
    { href: "/corsi-e-riunioni/", testo: "Corsi e riunioni" },
  ];
};
