"use client";

// Front de Sports.AI: registro (nombre, correo, EPS, Google Calendar) y chat con pestañas.
// El chat le pregunta al servidor qué responder en /api/chat.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import "./SportsApp.css";

const s = {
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
};

type Perfil = { name: string; email: string; eps: string; cal: boolean };
type Enlace = { label: string; url: string };
type Mensaje = { role: "user" | "bot"; text: string; links?: Enlace[] };
type Respuesta = {
  msg: { role: "bot"; text: string; links: Enlace[] };
  mode: string | null;
  stage: string | null;
  ctx: Record<string, unknown>;
  chips: string[];
};

const CLAVE_PERFIL = "sportsai.perfil";
const EPS = ["Sura", "Sanitas", "Nueva EPS", "Compensar", "Salud Total", "Famisanar", "Coosalud", "Mutual Ser", "Prepagada / otra"];
const TABS: [string, string][] = [
  ["Entrenamiento", "ent"],
  ["Recuperación", "rec"],
  ["Citas médicas", "cit"],
  ["Calzado", "shoe"],
  ["Nutrición", "nut"],
  ["Preguntas de deporte", "triv"],
];
const SUGERENCIAS = ["¿Qué como antes y durante el entreno?", "Arma mi rutina de velocidad", "¿Quién ganó el Mundial 2002?", "Me duele el tobillo"];
const FORM_VACIO: Perfil = { name: "", email: "", eps: "", cal: false };
const EVENTO_PERFIL = "sportsai-perfil";

// El perfil vive en el almacenamiento del navegador para no pedir el registro cada vez.
function suscribir(aviso: () => void) {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO_PERFIL, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO_PERFIL, aviso);
  };
}
function leerGuardado(): string | null {
  try {
    return localStorage.getItem(CLAVE_PERFIL);
  } catch {
    return null;
  }
}
function parsearPerfil(texto: string | null | undefined): Perfil | null {
  if (!texto) return null;
  try {
    return JSON.parse(texto) as Perfil;
  } catch {
    return null;
  }
}

const correoValido = (c: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.trim());

function Logo({ size }: { size: number }) {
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

export default function SportsApp() {
  // undefined = todavía no sabemos (servidor); null = no hay perfil guardado.
  const guardado = useSyncExternalStore<string | null | undefined>(suscribir, leerGuardado, () => undefined);
  const [perfilMemoria, setPerfilMemoria] = useState<Perfil | null>(null);
  const perfil = useMemo(() => parsearPerfil(guardado) ?? perfilMemoria, [guardado, perfilMemoria]);
  const listo = guardado !== undefined;
  const [eleccion, setPantalla] = useState<"auto" | "reg" | "chat">("auto");
  const pantalla = eleccion === "auto" ? (perfil ? "chat" : "reg") : eleccion;
  const [form, setForm] = useState<Perfil>(FORM_VACIO);
  const [correoTocado, setCorreoTocado] = useState(false);

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [entrada, setEntrada] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [modo, setModo] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<string | null>(null);
  const [ctx, setCtx] = useState<Record<string, unknown>>({});
  const listaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listaRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mensajes, escribiendo, chips]);

  const editando = perfil !== null;
  const puedeRegistrar = form.name.trim() !== "" && correoValido(form.email) && form.eps !== "";
  const cambiar = (k: keyof Perfil, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  function registrar() {
    const p: Perfil = { name: form.name.trim(), email: form.email.trim(), eps: form.eps, cal: form.cal };
    setPerfilMemoria(p);
    try {
      localStorage.setItem(CLAVE_PERFIL, JSON.stringify(p));
      window.dispatchEvent(new Event(EVENTO_PERFIL));
    } catch {
      // Sin almacenamiento, igual funciona mientras la página esté abierta.
    }
    setPantalla("chat");
  }

  function abrirPerfil() {
    setForm(perfil ? { ...perfil } : FORM_VACIO);
    setCorreoTocado(false);
    setPantalla("reg");
  }

  function nuevoChat() {
    setMensajes([]);
    setEntrada("");
    setChips([]);
    setModo(null);
    setEtapa(null);
    setCtx({});
  }

  async function enviar(texto: string) {
    const t = texto.trim();
    if (!t || escribiendo) return;
    setMensajes((m) => [...m, { role: "user", text: t }]);
    setEntrada("");
    setChips([]);
    setEscribiendo(true);
    try {
      const [res] = await Promise.all([
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: t, mode: modo, stage: etapa, ctx, profile: perfil }),
        }),
        new Promise((r) => setTimeout(r, 600)),
      ]);
      if (!res.ok) throw new Error("respuesta no válida");
      const r = (await res.json()) as Respuesta;
      setMensajes((m) => [...m, { role: "bot", text: r.msg.text, links: r.msg.links }]);
      setModo(r.mode);
      setEtapa(r.stage);
      setCtx(r.ctx);
      setChips(r.chips);
    } catch {
      setMensajes((m) => [...m, { role: "bot", text: "Uy, no pude conectarme. Revisa tu internet e inténtalo otra vez." }]);
    } finally {
      setEscribiendo(false);
    }
  }

  function alPresionar(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      enviar(entrada);
    }
  }

  const saludo = perfil?.name ? perfil.name.split(" ")[0] : "deportista";
  const inicial = perfil?.name ? perfil.name.charAt(0).toUpperCase() : "D";

  return (
    <div className={s.page}>
      <div className={s.phone}>
        {!listo ? null : pantalla === "reg" ? (
          <div className={s.reg}>
            <div className={s.regHead}>
              <Logo size={64} />
              <h1>{editando ? "Tu perfil" : "Crea tu cuenta"}</h1>
              <p>Así te busco médicos de tu EPS y guardo tus rutinas y citas en tu calendario.</p>
            </div>

            <label className={s.field}>
              Nombre
              <input className={s.input} value={form.name} onChange={(e) => cambiar("name", e.target.value)} placeholder="¿Cómo te llamas?" autoComplete="name" />
            </label>

            <label className={s.field}>
              Correo electrónico
              <input
                className={s.input}
                type="email"
                value={form.email}
                onChange={(e) => cambiar("email", e.target.value)}
                onBlur={() => setCorreoTocado(true)}
                placeholder="tucorreo@gmail.com"
                autoComplete="email"
              />
            </label>
            {correoTocado && form.email.trim() !== "" && !correoValido(form.email) && (
              <div className={s.error} role="alert">
                Revisa el correo: debe verse como nombre@correo.com
              </div>
            )}

            <div className={s.field}>
              <span className={s.label} id="eps-label">
                Tu EPS o seguro médico
              </span>
              <div className={s.epsGrid} role="radiogroup" aria-labelledby="eps-label">
                {EPS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    role="radio"
                    aria-checked={form.eps === e}
                    className={`${s.eps} ${form.eps === e ? s.epsOn : ""}`}
                    onClick={() => cambiar("eps", e)}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.calCard}>
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#3FD0FF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </svg>
              <div className={s.calText}>
                <div className={s.calTitle}>Google Calendar</div>
                <div className={s.calHint}>{form.cal ? "Listo: aquí guardo tus rutinas, citas y recordatorios." : "Opcional. Guardo tus rutinas, citas y recordatorios."}</div>
              </div>
              <button type="button" className={`${s.gc} ${form.cal ? s.gcOn : ""}`} aria-pressed={form.cal} onClick={() => cambiar("cal", !form.cal)}>
                {form.cal ? "Conectado ✓" : "Conectar"}
              </button>
            </div>

            <button type="button" className={s.cta} disabled={!puedeRegistrar} onClick={registrar}>
              {editando ? "Guardar cambios" : "Crear cuenta"}
            </button>

            <div className={s.regFoot}>
              <span>Tus datos se usan solo para tus citas y tu calendario.</span>
              {!editando && (
                <button type="button" className={s.linkBtn} onClick={() => setPantalla("chat")}>
                  Probar sin cuenta
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <header className={s.header}>
              <div className={s.logoRow}>
                <Logo size={32} />
                <span className={s.brand}>
                  Sports<span className={s.accent}>.AI</span>
                </span>
              </div>
              <div className={s.logoRow}>
                <button type="button" className={s.iconBtn} onClick={nuevoChat} aria-label="Nuevo chat">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                </button>
                <button type="button" className={s.iconBtn} onClick={abrirPerfil} aria-label="Mi perfil: EPS y calendario">
                  <span className={s.avatar}>{inicial}</span>
                </button>
              </div>
            </header>

            <nav className={s.tabs} aria-label="Secciones">
              {TABS.map(([label, key]) => (
                <button key={key} type="button" className={`${s.tab} ${modo === key ? s.tabOn : ""}`} onClick={() => enviar(label)}>
                  {label}
                </button>
              ))}
            </nav>

            <div className={s.list} ref={listaRef} aria-live="polite">
              {mensajes.length === 0 && !escribiendo && (
                <div className={s.empty}>
                  <div className={s.emptyHead}>
                    <h1>¿En qué te ayudo hoy, {saludo}?</h1>
                    <p className={s.muted}>Habla conmigo como con tu entrenador. Usa las pestañas o pregúntame lo que quieras de deporte.</p>
                  </div>
                  <div className={s.sugGrid}>
                    {SUGERENCIAS.map((x) => (
                      <button key={x} type="button" className={s.sug} onClick={() => enviar(x)}>
                        {x}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mensajes.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className={s.userMsg}>
                    {m.text}
                  </div>
                ) : (
                  <div key={i} className={s.botRow}>
                    <div className={s.botAvatar} aria-hidden="true">
                      AI
                    </div>
                    <div className={s.botBody}>
                      <div className={s.botText}>{m.text}</div>
                      {m.links && m.links.length > 0 && (
                        <div className={s.links}>
                          {m.links.map((l) => (
                            <a key={l.url} className={s.lnk} href={l.url} target="_blank" rel="noopener noreferrer">
                              {l.label} ↗
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ),
              )}

              {escribiendo && (
                <div className={s.botRow}>
                  <div className={s.botAvatar} aria-hidden="true">
                    AI
                  </div>
                  <div className={s.typing}>
                    <span className={s.srOnly}>Sports.AI está escribiendo</span>
                    <span className={s.dot} />
                    <span className={s.dot} />
                    <span className={s.dot} />
                  </div>
                </div>
              )}
            </div>

            {chips.length > 0 && !escribiendo && (
              <div className={s.chips}>
                {chips.map((c) => (
                  <button key={c} type="button" className={s.chip} onClick={() => enviar(c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            <div className={s.composer}>
              <input
                className={s.composerInput}
                aria-label="Escribe tu mensaje a Sports.AI"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                onKeyDown={alPresionar}
                placeholder="Escribe tu mensaje…"
                maxLength={500}
              />
              <button type="button" className={s.send} onClick={() => enviar(entrada)} disabled={escribiendo} aria-label="Enviar mensaje">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
      <p className={s.footer}>© 2026 Sports.AI · Hecho en NEXT</p>
    </div>
  );
}
