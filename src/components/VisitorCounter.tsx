"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";

// Contador de visitas estilo flip clock, discreto, no rodapé.
// Usa o Abacus (contador público, sem cadastro): conta 1 visita por sessão
// do navegador e recebe as atualizações ao vivo por stream (SSE).
const BASE = "https://abacus.jasoncameron.dev";
const NS = "otavio-ramalho-portfolio";
const KEY = "visitantes-site";
const SESSION_FLAG = "pf_visit_counted";

// Uma única chamada inicial por carregamento de página (mesmo que o efeito
// rode duas vezes), contando a visita só uma vez por sessão do navegador.
let initial: Promise<number | null> | null = null;
function loadInitial(): Promise<number | null> {
  if (initial) return initial;
  let counted = false;
  try {
    counted = sessionStorage.getItem(SESSION_FLAG) === "1";
  } catch {}
  initial = fetch(`${BASE}/${counted ? "get" : "hit"}/${NS}/${KEY}`)
    .then((r) => (r.ok ? r.json() : r.status === 404 ? { value: 0 } : null))
    .then((d) => {
      const v = d?.value;
      if (typeof v !== "number") return null;
      if (!counted) {
        try {
          sessionStorage.setItem(SESSION_FLAG, "1");
        } catch {}
      }
      return v;
    })
    .catch(() => null);
  return initial;
}

export function VisitorCounter() {
  const { t } = useLang();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let es: EventSource | null = null;
    let poll: ReturnType<typeof setInterval> | null = null;
    let alive = true;

    const apply = (data: unknown) => {
      const v = (data as { value?: unknown })?.value;
      if (alive && typeof v === "number") setCount(v);
    };

    loadInitial().then((v) => {
      if (alive && v !== null) setCount(v);
    });

    const startPolling = () => {
      if (poll) return;
      poll = setInterval(() => {
        fetch(`${BASE}/get/${NS}/${KEY}`)
          .then((r) => r.json())
          .then(apply)
          .catch(() => {});
      }, 30000);
    };

    // ao vivo: stream do contador; se cair, vira consulta a cada 30s
    try {
      es = new EventSource(`${BASE}/stream/${NS}/${KEY}`);
      es.onmessage = (e) => {
        try {
          apply(JSON.parse(e.data));
        } catch {}
      };
      es.onerror = () => {
        es?.close();
        es = null;
        startPolling();
      };
    } catch {
      startPolling();
    }

    return () => {
      alive = false;
      es?.close();
      if (poll) clearInterval(poll);
    };
  }, []);

  // some enquanto carrega (ou se o serviço estiver fora), sem estado quebrado
  if (count === null) return null;

  const digits = String(count).padStart(4, "0").split("");

  return (
    <div
      className="flex items-center justify-center gap-2 text-[11px] text-[var(--muted-2)]"
      title={t.footer.visitorsHint}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-400" />
      </span>
      <span className="flex gap-[3px]" aria-label={`${count} ${t.footer.visitors}`}>
        {digits.map((d, i) => (
          <FlipDigit key={digits.length - i} d={d} />
        ))}
      </span>
      <span>{t.footer.visitors}</span>

      <style>{FLIP_CSS}</style>
    </div>
  );
}

// Um dígito com a animação de "virar a plaquinha" do flip clock.
function FlipDigit({ d }: { d: string }) {
  const [cur, setCur] = useState(d);
  const [prev, setPrev] = useState(d);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (d === cur) return;
    setPrev(cur);
    setCur(d);
    setFlipping(true);
    const timer = setTimeout(() => {
      setFlipping(false);
      setPrev(d);
    }, 620);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);

  return (
    <span className="fd" aria-hidden="true">
      <span className="fd-half fd-top">
        <span className="fd-in">{cur}</span>
      </span>
      <span className="fd-half fd-bottom">
        <span className="fd-in">{flipping ? prev : cur}</span>
      </span>
      {flipping && (
        <>
          <span className="fd-half fd-top fd-fold">
            <span className="fd-in">{prev}</span>
          </span>
          <span className="fd-half fd-bottom fd-unfold">
            <span className="fd-in">{cur}</span>
          </span>
        </>
      )}
    </span>
  );
}

const FLIP_CSS = `
.fd{position:relative;display:inline-block;width:19px;height:28px;perspective:160px;
  font-family:var(--font-mono),ui-monospace,monospace;font-size:17px;font-weight:600;color:#f1f3f9;
  font-variant-numeric:tabular-nums;text-shadow:0 1px 2px rgba(0,0,0,.6);}
.fd::after{content:"";position:absolute;left:1px;right:1px;top:50%;height:1px;margin-top:-.5px;
  background:rgba(0,0,0,.35);box-shadow:0 1px 0 rgba(255,255,255,.04);z-index:4;pointer-events:none;}
.fd-half{position:absolute;left:0;right:0;height:50%;overflow:hidden;text-align:center;
  background:linear-gradient(180deg,#22252e,#1a1d24);border:1px solid rgba(255,255,255,.09);}
.fd-top{top:0;border-radius:5px 5px 0 0;border-bottom:none;}
.fd-bottom{bottom:0;border-radius:0 0 5px 5px;border-top:none;
  background:linear-gradient(180deg,#1a1d24,#14161c);}
.fd-in{display:block;height:28px;line-height:28px;}
.fd-top .fd-in{margin-top:-1px;}
.fd-bottom .fd-in{margin-top:-14px;}
.fd-fold{transform-origin:bottom;z-index:3;animation:fd-fold .3s ease-in forwards;backface-visibility:hidden;}
.fd-unfold{transform-origin:top;z-index:3;transform:rotateX(90deg);animation:fd-unfold .3s ease-out .3s forwards;backface-visibility:hidden;}
@keyframes fd-fold{to{transform:rotateX(-90deg)}}
@keyframes fd-unfold{to{transform:rotateX(0)}}
@media (prefers-reduced-motion: reduce){.fd-fold,.fd-unfold{display:none}}
`;
