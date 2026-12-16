"use client";

// Front de Sports.AI: bienvenida, inicio de sesión con WorkOS, perfil (EPS opcional y calendario) y chat con pestañas.
// El chat le pregunta al servidor qué responder en /api/chat. La voz llega en la Capa 5 (ElevenLabs).

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { Logo, s } from "./ui";
import PerfilForm from "./PerfilForm";
import { guardarDatosPerfil, useDatosPerfil } from "@/lib/perfil";

type Perfil = { name: string; email: string; eps: string; cal: boolean };
type Enlace = { label: string; url: string };
type Foto = { src: string; alt: string; credito: string; fuente: string };
type Mensaje = { role: "user" | "bot"; text: string; links?: Enlace[]; img?: Foto | null };
type Respuesta = {
  msg: { role: "bot"; text: string; links: Enlace[]; img: Foto | null };
  mode: string | null;
  stage: string | null;
  ctx: Record<string, unknown>;
  chips: string[];
};

const TABS: [string, string][] = [
  ["Entrenamiento", "ent"],
  ["Recuperación", "rec"],
  ["Citas médicas", "cit"],
  ["Calzado", "shoe"],
  ["Nutrición", "nut"],
  ["Preguntas de deporte", "triv"],
];
const SUGERENCIAS = ["¿Qué como antes y durante el entreno?", "Arma mi rutina de velocidad", "¿Quién ganó el Mundial 2002?", "Me duele el tobillo"];

export default function SportsApp() {
  const { user, loading } = useAuth();
  const datos = useDatosPerfil(user?.id ?? null);
  const [invitado, setInvitado] = useState(false);

  const nombre = user ? [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email.split("@")[0] : "";
  const perfil: Perfil | null = user && datos ? { name: nombre, email: user.email, eps: datos.eps, cal: datos.cal } : null;

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [entrada, setEntrada] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [modo, setModo] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<string | null>(null);
  const [ctx, setCtx] = useState<Record<string, unknown>>({});
  const listaRef = useRef<HTMLDivElement>(null);

  // Sin EPS no se muestran las citas médicas.
  const tieneEps = Boolean(perfil?.eps);
  const pestanas = TABS.filter(([, key]) => key !== "cit" || tieneEps);

  useEffect(() => {
    const el = listaRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mensajes, escribiendo, chips]);

  // Qué pantalla mostrar.
  const cargando = loading || (user && datos === undefined);
  const pantalla = cargando ? "cargando" : user ? (datos ? "chat" : "perfil") : invitado ? "chat" : "bienvenida";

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
          body: JSON.stringify({ text: t, mode: modo, stage: etapa, ctx, profile: perfil, historial: mensajes.slice(-10).map((m) => ({ role: m.role, text: m.text })) }),
        }),
        new Promise((r) => setTimeout(r, 600)),
      ]);
      if (!res.ok) throw new Error("respuesta no válida");
      const r = (await res.json()) as Respuesta;
      setMensajes((m) => [...m, { role: "bot", text: r.msg.text, links: r.msg.links, img: r.msg.img }]);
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
        {pantalla === "cargando" && null}

        {pantalla === "bienvenida" && (
          <div className={s.welcome}>
            <div className={s.regHead}>
              <Logo size={88} />
              <h1>
                Bienvenido a <span className={s.brand}>Sports</span>
                <span className={s.accent}>.AI</span>
              </h1>
              <p>Tu asistente de alto rendimiento: rutinas, recuperación, citas con tu EPS, calzado y nutrición en un chat.</p>
            </div>
            <a className={s.cta} href="/sign-in">
              Iniciar sesión
            </a>
            <a className={s.secondary} href="/sign-up">
              Crear cuenta
            </a>
            <div className={s.regFoot} style={{ justifyContent: "center" }}>
              <button type="button" className={s.linkBtn} onClick={() => setInvitado(true)}>
                Probar sin cuenta
              </button>
            </div>
            <p className={s.muted} style={{ textAlign: "center", fontSize: 12 }}>
              Entra con tu correo o con Google.
            </p>
          </div>
        )}

        {pantalla === "perfil" && user && (
          <div className={s.reg}>
            <div className={s.regHead}>
              <Logo size={64} />
              <h1>¡Hola, {nombre.split(" ")[0]}!</h1>
              <p>Completa tu perfil. Tu EPS es opcional: con ella te busco médicos de tu seguro. También puedes guardar tus rutinas en tu calendario.</p>
            </div>
            <div className={s.accountRow}>
              <span>Tu cuenta</span>
              <span>{user.email}</span>
            </div>
            <PerfilForm inicial={null} textoBoton="Guardar y entrar" alGuardar={(d) => guardarDatosPerfil(user.id, d)} />
          </div>
        )}

        {pantalla === "chat" && (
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
                {user ? (
                  <Link className={s.iconBtn} href="/mi-cuenta" aria-label="Mi cuenta">
                    <span className={s.avatar}>{inicial}</span>
                  </Link>
                ) : (
                  <a className={s.iconBtn} href="/sign-in" aria-label="Iniciar sesión">
                    <span className={s.avatar}>{inicial}</span>
                  </a>
                )}
              </div>
            </header>

            <nav className={s.tabs} aria-label="Secciones">
              {pestanas.map(([label, key]) => (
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
                      {m.img && (
                        <figure className={s.photo}>
                          <Image className={s.photoImg} src={m.img.src} alt={m.img.alt} width={640} height={480} sizes="(max-width: 480px) 80vw, 360px" />
                          <figcaption className={s.photoCap}>
                            Foto de referencia: {m.img.alt}.{" "}
                            <a href={m.img.fuente} target="_blank" rel="noopener noreferrer">
                              {m.img.credito}
                            </a>
                          </figcaption>
                        </figure>
                      )}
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
