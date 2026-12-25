const PATHS = {
  sound: "M4 9.5v5h3.2l4.8 4v-13l-4.8 4z M15.3 9.2a4 4 0 0 1 0 5.6 M18 6.7a7.5 7.5 0 0 1 0 10.6",
  silent: "M4 9.5v5h3.2l4.8 4v-13l-4.8 4z M15.6 9.6l5 5 M20.6 9.6l-5 5",
  motion: "M3.500 9c3-3.400 5.700-3.400 8.500 0s5.500 3.400 8.500 0 M3.500 15.500c3-3.400 5.700-3.400 8.500 0s5.500 3.400 8.500 0",
  still: "M3.500 9h17 M3.500 15.500h17",
  back: "M20 12H5 M11.2 5.6 4.8 12l6.4 6.4",
  next: "M4 12h15 M12.8 5.6 19.2 12l-6.400 6.400",
  read: "M12 6.600C10 5.100 7 4.600 3.600 5v13.200c3.400-.4 6.400.1 8.400 1.600 2-1.500 5-2 8.400-1.600V5C17 4.600 14 5.100 12 6.600z M12 6.600v13.200",
  listen: "M4 14.500v-2.200a8 8 0 0 1 16 0v2.200 M7.400 12.800H6a2 2 0 0 0-2 2v2.400a2 2 0 0 0 2 2h1.400z M16.600 12.800H18a2 2 0 0 1 2 2v2.400a2 2 0 0 1-2 2h-1.400z",
  share: "M20.800 3.600 10.400 14 M20.800 3.600l-6.200 16.800L10.400 14 3.600 9.900z",
  memory:
    "M12 5.900v12.600 M12 6.400a2.700 2.700 0 0 0-5.200-1A3 3 0 0 0 4.500 9.500a3.200 3.200 0 0 0 .2 5.200 3 3 0 0 0 3.100 4.100A2.600 2.600 0 0 0 12 18 M12 6.400a2.700 2.700 0 0 1 5.200-1 3 3 0 0 1 2.300 4.100 3.200 3.200 0 0 1-.2 5.200 3 3 0 0 1-3.100 4.100A2.600 2.600 0 0 1 12 18 M8 10.300c1.200 0 2 .6 2.200 1.600 M16 10.300c-1.200 0-2 .6-2.200 1.600",
  chapters: "M4 6.500h16 M4 12h9 M4 17.500h7 M16 12.700v6.600l5-3.300z",
  journal: "M6.500 3.800h12v16.400h-12a1.900 1.900 0 0 1 0-3.800h12 M4.600 18.300V5.700a1.900 1.900 0 0 1 1.900-1.900 M9.500 8.300h5.500",
  mic: "M12 3.600a2.800 2.800 0 0 0-2.800 2.800v5a2.800 2.800 0 0 0 5.600 0v-5A2.800 2.800 0 0 0 12 3.600z M5.600 11.200a6.400 6.400 0 0 0 12.800 0 M12 17.600v3",
  pause: "M9 6v12 M15 6v12",
  play: "M8 5.400v13.200L18.800 12z",
  again: "M4.600 12a7.400 7.400 0 1 0 2.400-5.500 M4.400 4.200v4.200h4.200",
  remove: "M5 7h14 M9.600 7V4.600h4.800V7 M7 7l.8 12.400h8.400L17 7 M10.300 10.600v5.400 M13.700 10.600v5.400",
  close: "M6.500 6.500l11 11 M17.500 6.500l-11 11",
  pen: "M4.400 19.600l1-4.200L16.200 4.600a1.900 1.900 0 0 1 2.700 0l.5.5a1.900 1.900 0 0 1 0 2.700L8.600 18.600z M14.200 6.600l3.200 3.200",
  search: "M10.600 4.400a6.200 6.200 0 1 0 0 12.400 6.200 6.200 0 0 0 0-12.400z M15.200 15.200l4.800 4.800",
  camera: "M4 8h3.500L9 5.600h6L16.500 8H20v11H4z M12 10a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600z",
  file: "M6.500 3.600h7l4 4v12.800h-11z M13.500 3.600v4h4",
  upload: "M12 15.600V4.600 M7 9.500l5-4.900 5 4.900 M4.600 15.200v4.600h14.800v-4.600",
  link: "M9.600 14.400l4.800-4.800 M8.200 11.200 6 13.400a3.300 3.300 0 0 0 4.600 4.600l2.200-2.200 M15.800 12.800l2.200-2.200A3.300 3.300 0 0 0 13.400 6l-2.200 2.200",
  save: "M12 4v11 M7.200 10.400 12 15.200l4.800-4.800 M5 19.800h14",
  chat: "M12 4a8 8 0 0 0-6.900 12L4 20l4.100-1.100A8 8 0 1 0 12 4z",
  check: "M5 12.600l4.700 4.700L19.200 7.200",
  ahead: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M12 7.800v4.600l3 1.900",
};
export type IconName = keyof typeof PATHS;

/** Drawn with one thin line, like the rings around the globes. */
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

type Props = { name?: IconName; label: string; onClick?: () => void; main?: boolean; disabled?: boolean; pressed?: boolean; submit?: boolean; quiet?: boolean; plain?: boolean; on?: boolean };
/** Everything to press, but for the orb and the covers. One on each screen is `main`. A `quiet` one is only a sign, and says its name when pointed at. A `plain` one stands beside something else, and has no ground of its own. One that is `on` is listening, and ends it. */
export const Act = ({ name, label, onClick, main, disabled, pressed, submit, quiet, plain, on }: Props) => (
  <button type={submit ? "submit" : "button"} className={main ? "act main" : "act"} onClick={onClick} disabled={disabled} aria-pressed={pressed} data-quiet={quiet ? "" : undefined} data-plain={plain ? "" : undefined} data-on={on ? "" : undefined}>
    {name && <Icon name={name} />}
    <span>{label}</span>
  </button>
);
