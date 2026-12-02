/** Tracciati delle icone a linea (griglia 24px). Usate tramite Icon.astro. */
export const ICONS = {
  // Interfaccia
  "arrow-right": '<path d="M4 12h15M13 6l6 6-6 6"/>',
  "arrow-up-right": '<path d="M7 17 17 7M8 7h9v9"/>',
  "chevron-left": '<path d="m15 5-7 7 7 7"/>',
  "chevron-right": '<path d="m9 5 7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  // Contatti
  whatsapp:
    '<path d="M4.5 19.5 5.6 15.8A8 8 0 1 1 8.4 18.5Z"/><path d="M9.2 8.6c.3-.6.9-.6 1.2 0l.6 1.4c.1.3 0 .6-.2.8l-.5.5a5 5 0 0 0 2.4 2.4l.5-.5c.2-.2.5-.3.8-.2l1.4.6c.6.3.6.9 0 1.2-.7.5-1.6.7-2.4.4a7.5 7.5 0 0 1-4.3-4.3c-.3-.8-.1-1.7.4-2.4Z"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2h.01"/>',
  facebook: '<path d="M14.5 4H13a3.5 3.5 0 0 0-3.5 3.5V20M7 11h7"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  phone: '<path d="M6.5 4h2.7l1.3 3.8-1.8 1.3a10 10 0 0 0 6.2 6.2l1.3-1.8 3.8 1.3v2.7A2.5 2.5 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4Z"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M15.5 14.2A4.5 4.5 0 0 1 20.5 19"/>',
  // Dotazioni
  table: '<path d="M6 10h12M8 10v9M16 10v9"/><path d="M3 7v12M3 14.5h2.5V19M21 7v12M21 14.5h-2.5V19"/>',
  kids: '<rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/><rect x="8.5" y="5" width="7" height="7" rx="1.5"/>',
  tv: '<rect x="3" y="4.5" width="18" height="12" rx="2.5"/><path d="M8.5 20h7M12 16.5V20"/>',
  oven: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><rect x="6.5" y="8" width="8.5" height="8" rx="1.5"/><path d="M18 9v.01M18 12.5v.01"/>',
  fridge: '<rect x="5.5" y="3" width="13" height="18" rx="2.5"/><path d="M5.5 10h13M9 6v1.5M9 13v3"/>',
  bath: '<path d="M12 3.5c3 4 5.5 7.2 5.5 10.5a5.5 5.5 0 0 1-11 0c0-3.3 2.5-6.5 5.5-10.5Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  wifi: '<path d="M4 9.5a11.5 11.5 0 0 1 16 0M7 12.8a7.2 7.2 0 0 1 10 0M10 16a3 3 0 0 1 4 0"/><path d="M12 19.2h.01"/>',
  heat: '<path d="M8 4c-1.5 2 1.5 3.5 0 5.5M12 4c-1.5 2 1.5 3.5 0 5.5M16 4c-1.5 2 1.5 3.5 0 5.5"/><rect x="4" y="12.5" width="16" height="7.5" rx="2.5"/>',
  sparkle: '<path d="M12 4c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6Z"/><path d="M18.5 15.5c.2 1.2.8 1.8 2 2-1.2.2-1.8.8-2 2-.2-1.2-.8-1.8-2-2 1.2-.2 1.8-.8 2-2Z"/>',
  // Regole della casa
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h8.5M17.5 12v3M20.5 12v2"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z"/>',
  garland: '<path d="M3 5.5c5.5 4 12.5 4 18 0"/><path d="M6.5 7.6 7.8 12l2.4-3.4M12 8.8V13.3l2.3-3.6M17.5 7.6 16.2 12l-2.3-3.4"/>',
  bag: '<path d="M6.5 8.5h11l-1 11.5h-9Z"/><path d="M9 8.5c0-2.5 1.2-4 3-4s3 1.5 3 4M10 12.5v4M14 12.5v4"/>',
  euro: '<path d="M17.5 6.8a6.5 6.5 0 1 0 0 10.4"/><path d="M5 10.5h8M5 13.5h8"/>',
  heart: '<path d="M12 19.5s-7.5-4.6-7.5-10A4.25 4.25 0 0 1 12 7a4.25 4.25 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10Z"/>',
  coin:'<circle cx="12" cy="12" r="8"/><path d="M14.8 9a3.6 3.6 0 1 0 0 6M8 11h5M8 13.2h5"/>',
  // Occasioni
  cake: '<path d="M5 20v-6.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V20M3.5 20h17M5 15.5c1.4 1 2.6 1 4 0s2.6-1 4 0 2.6 1 4 0 1.6-.6 2-.4M12 11.5V8"/><path d="M12 4.2c.8.8 1 1.6.6 2.2-.3.4-.9.4-1.2 0-.4-.6-.2-1.4.6-2.2Z"/>',
  pizza: '<path d="M4 6.5c5-2.6 11-2.6 16 0L12 21Z"/><path d="M5.6 9.5c4.2-1.9 8.6-1.9 12.8 0"/><circle cx="10.5" cy="12" r=".9"/><circle cx="13.8" cy="14.5" r=".9"/>',
  ball: '<circle cx="12" cy="12" r="8"/><path d="m12 8.3 3.2 2.3-1.2 3.8h-4l-1.2-3.8Z"/><path d="M12 8.3V4M15.2 10.6l4.3-1.5M14 14.4l2.6 3.7M10 14.4l-2.6 3.7M8.8 10.6 4.5 9.1"/>',
  family: '<circle cx="7" cy="7.5" r="2.5"/><circle cx="17" cy="7.5" r="2.5"/><circle cx="12" cy="13" r="2"/><path d="M3 19.5a4 4 0 0 1 8 0M13 19.5a4 4 0 0 1 8 0M9.5 20a2.5 2.5 0 0 1 5 0"/>',
  team: '<path d="M7.5 4.5 4 7l1.8 3 1.7-.9V19h9V9.1l1.7.9L20 7l-3.5-2.5h-2a2.5 2.5 0 0 1-5 0Z"/>',
  book: '<path d="M12 6.5C10 5 7.5 4.5 4 4.5v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-13c-3.5 0-6 .5-8 2ZM12 6.5v13"/>',
  // Marchio
  star: '<path d="M12 3.5c.9 5.4 3.1 7.6 8.5 8.5-5.4.9-7.6 3.1-8.5 8.5-.9-5.4-3.1-7.6-8.5-8.5 5.4-.9 7.6-3.1 8.5-8.5Z"/>',
  tortoise:
    '<path d="M4.5 15.5a7.5 6.5 0 0 1 15 0Z"/><path d="M19.5 15.5h1.8a1.7 1.7 0 0 0 0-3.4h-1.6M6.5 15.5v2.5M17.5 15.5v2.5M4.5 15.5 3 16.5"/><path d="M9 12l1.5-2 1.5 1.5 1.5-2 1.5 2.5"/>',
} as const;

export type IconName = keyof typeof ICONS;
