// Piezas compartidas de la interfaz de Sports.AI.
import "./SportsApp.css";

export const s = {
  page: "sa-page",
  phone: "sa-phone",
  footer: "sa-footer",
  brand: "sa-brand",
  accent: "sa-accent",
  reg: "sa-reg",
  regHead: "sa-regHead",
  muted: "sa-muted",
  field: "sa-field",
  input: "sa-input",
  composerInput: "sa-composerInput",
  error: "sa-error",
  label: "sa-label",
  epsGrid: "sa-epsGrid",
  eps: "sa-eps",
  epsOn: "sa-epsOn",
  calCard: "sa-calCard",
  calText: "sa-calText",
  calTitle: "sa-calTitle",
  calHint: "sa-calHint",
  gc: "sa-gc",
  gcOn: "sa-gcOn",
  cta: "sa-cta",
  regFoot: "sa-regFoot",
  linkBtn: "sa-linkBtn",
  header: "sa-header",
  logoRow: "sa-logoRow",
  iconBtn: "sa-iconBtn",
  avatar: "sa-avatar",
  tabs: "sa-tabs",
  tab: "sa-tab",
  tabOn: "sa-tabOn",
  list: "sa-list",
  empty: "sa-empty",
  emptyHead: "sa-emptyHead",
  sugGrid: "sa-sugGrid",
  sug: "sa-sug",
  userMsg: "sa-userMsg",
  botRow: "sa-botRow",
  botAvatar: "sa-botAvatar",
  botBody: "sa-botBody",
  botText: "sa-botText",
  links: "sa-links",
  lnk: "sa-lnk",
  typing: "sa-typing",
  dot: "sa-dot",
  chips: "sa-chips",
  chip: "sa-chip",
  composer: "sa-composer",
  send: "sa-send",
  srOnly: "sa-srOnly",
  welcome: "sa-welcome",
  secondary: "sa-secondary",
  account: "sa-account",
  accountRow: "sa-accountRow",
  note: "sa-note",
  optional: "sa-optional",
  hint: "sa-hint",
  photo: "sa-photo",
  photoImg: "sa-photoImg",
  photoCap: "sa-photoCap",
  msgTools: "sa-msgTools",
  speak: "sa-speak",
  speakOn: "sa-speakOn",
  mic: "sa-mic",
  micOn: "sa-micOn",
  back: "sa-back",
};

export const EPS = ["Sura", "Sanitas", "Nueva EPS", "Compensar", "Salud Total", "Famisanar", "Coosalud", "Mutual Ser", "Prepagada / otra"];

export function Logo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Logo de Sports.AI" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="60" cy="60" r="55" stroke="#2F7BFF" strokeWidth="6" />
      <g stroke="#E8EEF9" strokeWidth="6">
        <path d="M60 40v22M60 46l-9-11M60 46l9-11M60 62l-8 10 4 10M60 62l8 10-2 10" />
        <path d="M33 60l-5 16M31 64l-9 5M31 64l7 6M28 76l-8 9-6-2M28 76l8 8-2 10" />
        <path d="M87 60l3 16M88 64l-8-3M88 64l9 3M90 76l-2 18M90 76l10 6 6-4" />
      </g>
      <g fill="#E8EEF9">
        <circle cx="60" cy="31" r="7" />
        <circle cx="32" cy="52" r="6" />
        <circle cx="88" cy="52" r="6" />
      </g>
    </svg>
  );
}
