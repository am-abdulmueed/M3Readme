import { animate, AnimatePresence, motion, Reorder, useDragControls } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { radii, radiiPath, SHAPE_NAMES } from "../render/kit";
import type { Item, ShapeName } from "../render";
import { hasIcon, loadAllIcons, store } from "./data";
import type { Dict } from "./i18n";

export const spring = { type: "spring", stiffness: 520, damping: 32, mass: 0.9 } as const;
export const bouncy = { type: "spring", stiffness: 380, damping: 18 } as const;

// Glyph
export function Glyph({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  if (name.startsWith("brand:")) {
    const b = store.brand[name.slice(6)];
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        {b && <path d={b.d} fill="currentColor" transform="translate(2.4 2.4) scale(.8)" />}
      </svg>
    );
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 -960 960 960" aria-hidden="true">
      <path d={store.symbol[name] ?? ""} fill="currentColor" />
    </svg>
  );
}

// Morph
export function Morph({ shape, size = 40, className, spin }: { shape: ShapeName; size?: number; className?: string; spin?: boolean }) {
  const cur = useRef(radii(shape));
  const [d, setD] = useState(() => radiiPath(cur.current, 50, 50, 44));
  useEffect(() => {
    const from = cur.current;
    const to = radii(shape);
    const ctrl = animate(0, 1, {
      ...bouncy,
      onUpdate: (t) => {
        cur.current = from.map((r, i) => r + (to[i] - r) * t);
        setD(radiiPath(cur.current, 50, 50, 44));
      },
    });
    return () => ctrl.stop();
  }, [shape]);
  return (
    <svg className={`${className ?? ""}${spin ? " spinning" : ""}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  );
}

export function useCycle<T>(items: T[], ms: number, on = true) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), ms);
    return () => clearInterval(t);
  }, [items.length, ms, on]);
  return items[i];
}

// Buttons
export function Button({
  children, icon, kind = "filled", onClick, disabled, title, href,
}: { children?: ReactNode; icon?: string; kind?: "filled" | "tonal" | "text" | "outlined"; onClick?: () => void; disabled?: boolean; title?: string; href?: string }) {
  const content = (
    <>
      {icon && <Glyph name={icon} size={20} />}
      {children && <span>{children}</span>}
    </>
  );
  const props = {
    className: `btn ${kind}${children ? "" : " icon-only"}`,
    whileTap: disabled ? undefined : { scale: 0.92, borderRadius: 14 },
    whileHover: disabled ? undefined : { scale: 1.03 },
    transition: bouncy,
    title,
  };
  if (href) return <motion.a {...props} href={href} target="_blank" rel="noreferrer">{content}</motion.a>;
  return <motion.button {...props} type="button" onClick={onClick} disabled={disabled}>{content}</motion.button>;
}

export function IconButton({ icon, onClick, title, active }: { icon: string; onClick?: () => void; title: string; active?: boolean }) {
  return (
    <motion.button
      type="button"
      className={`icon-btn${active ? " active" : ""}`}
      onClick={onClick}
      title={title}
      aria-label={title}
      whileTap={{ scale: 0.85, borderRadius: 12 }}
      whileHover={{ scale: 1.06 }}
      transition={bouncy}
    >
      <Glyph name={icon} size={22} />
    </motion.button>
  );
}

// Fields
export function Field({
  label, value, onChange, placeholder, multiline, maxLength,
}: { label?: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; maxLength?: number }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {multiline ? (
        <textarea value={value} placeholder={placeholder} rows={2} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

export function Switch({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" className="switch-row" onClick={() => onChange(!value)} role="switch" aria-checked={value}>
      <span>{label}</span>
      <span className={`switch${value ? " on" : ""}`}>
        <motion.span className="thumb" layout transition={bouncy}>
          {value && <Glyph name="check" size={16} />}
        </motion.span>
      </span>
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  const id = useMemo(() => Math.random().toString(36).slice(2), []);
  return (
    <div className="segmented" role="radiogroup">
      {options.map(([v, label]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} className={v === value ? "on" : ""} onClick={() => onChange(v)}>
          {v === value && <motion.span layoutId={`seg-${id}`} className="seg-bg" transition={spring} />}
          <span className="seg-label">{label}</span>
        </button>
      ))}
    </div>
  );
}

export function ShapePicker({ value, onChange, allowAuto, autoLabel }: { value?: ShapeName; onChange: (v?: ShapeName) => void; allowAuto?: boolean; autoLabel?: string }) {
  return (
    <div className="shapes">
      {allowAuto && (
        <button type="button" className={`shape-opt auto${!value ? " on" : ""}`} onClick={() => onChange(undefined)}>
          {autoLabel}
        </button>
      )}
      {SHAPE_NAMES.map((s) => (
        <motion.button
          key={s}
          type="button"
          title={s}
          className={`shape-opt${value === s ? " on" : ""}`}
          onClick={() => onChange(s)}
          whileTap={{ scale: 0.85 }}
          whileHover={{ rotate: 30 }}
          transition={bouncy}
        >
          <Morph shape={s} size={28} />
        </motion.button>
      ))}
    </div>
  );
}

// Icons
export function IconSelect({ value, onChange, t, prefer }: { value?: string; onChange: (v: string) => void; t: Dict; prefer?: "symbols" | "brands" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <motion.button type="button" className="icon-select" onClick={() => setOpen(true)} title={t.icon} whileTap={{ scale: 0.88 }} transition={bouncy}>
        {value ? <Glyph name={value} size={22} /> : <span className="auto-mark">A</span>}
      </motion.button>
      <AnimatePresence>
        {open && <IconPicker t={t} prefer={value?.startsWith("brand:") ? "brands" : prefer ?? "symbols"} onClose={() => setOpen(false)} onPick={(v) => { onChange(v); setOpen(false); }} />}
      </AnimatePresence>
    </>
  );
}

function IconPicker({ onPick, onClose, t, prefer }: { onPick: (v: string) => void; onClose: () => void; t: Dict; prefer: "symbols" | "brands" }) {
  const [tab, setTab] = useState(prefer);
  const [q, setQ] = useState("");
  const [ready, setReady] = useState(false);
  const trap = useFocusTrap();
  useEffect(() => {
    loadAllIcons().then(() => setReady(true));
  }, []);
  const list = useMemo(() => {
    const query = q.trim().toLowerCase().replace(/\s+/g, "_");
    if (tab === "brands") {
      return Object.entries(store.brand)
        .filter(([k, v]) => !query || k.includes(query.replace(/_/g, "")) || v.t.toLowerCase().includes(q.trim().toLowerCase()))
        .slice(0, 180)
        .map(([k, v]) => ["brand:" + k, v.t] as const);
    }
    return Object.keys(store.symbol)
      .filter((k) => !k.endsWith("#fill") && (!query || k.includes(query)))
      .slice(0, 180)
      .map((k) => [k, k.replace(/_/g, " ")] as const);
  }, [tab, q, ready]);
  return (
    <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        ref={trap}
        role="dialog"
        aria-modal="true"
        aria-label={t.search}
        className="dialog picker"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={spring}
      >
        <div className="picker-head">
          <label className="search">
            <Glyph name="search" size={20} />
            <input autoFocus value={q} placeholder={t.search} onChange={(e) => setQ(e.target.value)} />
          </label>
          <IconButton icon="close" title={t.close} onClick={onClose} />
        </div>
        <Segmented value={tab} onChange={setTab} options={[["symbols", t.symbols], ["brands", t.brands]]} />
        <div className="picker-grid">
          {!ready && list.length < 20 && <div className="picker-empty"><Morph shape="cookie12" size={32} spin /> {t.loadingIcons}</div>}
          {ready && !list.length && <div className="picker-empty">{t.noIcons}</div>}
          {list.map(([name, title]) => (
            <motion.button key={name} type="button" className="picker-cell" title={title} onClick={() => onPick(name)} whileTap={{ scale: 0.85 }} whileHover={{ scale: 1.12 }} transition={bouncy}>
              {hasIcon(name) && <Glyph name={name} size={26} />}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Platforms
export interface Platform {
  id: string;
  icon: string;
  url: string;
  name?: string;
}

const PLATFORMS: Platform[] = [
  { id: "email", icon: "mail", url: "mailto:" },
  { id: "website", icon: "language", url: "https://" },
  { id: "phone", icon: "call", url: "tel:" },
  { id: "github", icon: "brand:github", url: "https://github.com/", name: "GitHub" },
  { id: "x", icon: "brand:x", url: "https://x.com/", name: "X" },
  { id: "bluesky", icon: "brand:bluesky", url: "https://bsky.app/profile/", name: "Bluesky" },
  { id: "youtube", icon: "brand:youtube", url: "https://youtube.com/@", name: "YouTube" },
  { id: "instagram", icon: "brand:instagram", url: "https://instagram.com/", name: "Instagram" },
  { id: "telegram", icon: "brand:telegram", url: "https://t.me/", name: "Telegram" },
  { id: "discord", icon: "brand:discord", url: "https://discord.com/", name: "Discord" },
  { id: "tiktok", icon: "brand:tiktok", url: "https://tiktok.com/@", name: "TikTok" },
  { id: "twitch", icon: "brand:twitch", url: "https://twitch.tv/", name: "Twitch" },
  { id: "reddit", icon: "brand:reddit", url: "https://reddit.com/user/", name: "Reddit" },
  { id: "facebook", icon: "brand:facebook", url: "https://facebook.com/", name: "Facebook" },
  { id: "threads", icon: "brand:threads", url: "https://threads.net/@", name: "Threads" },
  { id: "mastodon", icon: "brand:mastodon", url: "https://mastodon.social/@", name: "Mastodon" },
  { id: "whatsapp", icon: "brand:whatsapp", url: "https://wa.me/", name: "WhatsApp" },
  { id: "messenger", icon: "brand:messenger", url: "https://m.me/", name: "Messenger" },
  { id: "vk", icon: "brand:vk", url: "https://vk.com/", name: "VK" },
  { id: "pinterest", icon: "brand:pinterest", url: "https://pinterest.com/", name: "Pinterest" },
  { id: "snapchat", icon: "brand:snapchat", url: "https://snapchat.com/add/", name: "Snapchat" },
  { id: "soundcloud", icon: "brand:soundcloud", url: "https://soundcloud.com/", name: "SoundCloud" },
  { id: "spotify", icon: "brand:spotify", url: "https://open.spotify.com/user/", name: "Spotify" },
  { id: "dev", icon: "brand:devdotto", url: "https://dev.to/", name: "DEV" },
  { id: "hashnode", icon: "brand:hashnode", url: "https://hashnode.com/@", name: "Hashnode" },
  { id: "medium", icon: "brand:medium", url: "https://medium.com/@", name: "Medium" },
  { id: "substack", icon: "brand:substack", url: "https://substack.com/@", name: "Substack" },
  { id: "stackoverflow", icon: "brand:stackoverflow", url: "https://stackoverflow.com/users/", name: "Stack Overflow" },
  { id: "dribbble", icon: "brand:dribbble", url: "https://dribbble.com/", name: "Dribbble" },
  { id: "behance", icon: "brand:behance", url: "https://behance.net/", name: "Behance" },
  { id: "artstation", icon: "brand:artstation", url: "https://artstation.com/", name: "ArtStation" },
  { id: "itchio", icon: "brand:itchdotio", url: "https://itch.io/profile/", name: "itch.io" },
  { id: "steam", icon: "brand:steam", url: "https://steamcommunity.com/id/", name: "Steam" },
  { id: "linktree", icon: "brand:linktree", url: "https://linktr.ee/", name: "Linktree" },
  { id: "patreon", icon: "brand:patreon", url: "https://patreon.com/", name: "Patreon" },
  { id: "kofi", icon: "brand:kofi", url: "https://ko-fi.com/", name: "Ko-fi" },
  { id: "buymeacoffee", icon: "brand:buymeacoffee", url: "https://buymeacoffee.com/", name: "Buy Me a Coffee" },
  { id: "githubsponsors", icon: "brand:githubsponsors", url: "https://github.com/sponsors/", name: "GitHub Sponsors" },
  { id: "custom", icon: "link", url: "https://" },
];

function platformName(p: Platform, t: Dict) {
  return p.name ?? (t.platforms as Record<string, string>)[p.id] ?? p.id;
}

function brandStyle(name: string) {
  if (!name.startsWith("brand:")) return undefined;
  const c = store.brand[name.slice(6)]?.c;
  return c ? { color: `#${c.replace(/^#/, "")}` } : undefined;
}

// Recent platforms
const RECENT_KEY = "ep-recent-platforms";

function getRecents(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function addRecent(id: string) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...getRecents().filter((x) => x !== id)].slice(0, 8)));
  } catch {
    // storage unavailable
  }
}

// Turn "@handle" or a bare handle into a full profile link for the given icon
export function expandSocialUrl(icon: string, raw: string) {
  const v = raw.trim();
  if (!v) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return v;
  const handle = v.replace(/^@+/, "");
  const p = PLATFORMS.find((x) => x.icon === icon);
  if (p && p.id !== "custom" && p.id !== "website") return p.url + handle;
  return handle.includes(".") ? `https://${handle}` : v;
}

// Focus trap for dialogs
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

export function useFocusTrap() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const prev = document.activeElement as HTMLElement | null;
    const list = () => Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetWidth > 0 || el.offsetHeight > 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = list();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    node.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() => (node.querySelector<HTMLElement>("input, button, a[href]"))?.focus());
    return () => {
      cancelAnimationFrame(raf);
      node.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, []);
  return ref;
}

export function PlatformPicker({ t, onPick, onClose }: { t: Dict; onPick: (p: Platform & { name: string }) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [ready, setReady] = useState(false);
  const trap = useFocusTrap();
  useEffect(() => {
    loadAllIcons().then(() => setReady(true));
  }, []);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return PLATFORMS.filter((p) => !s || platformName(p, t).toLowerCase().includes(s) || p.id.includes(s) || p.url.includes(s));
  }, [q, t]);
  const recents = useMemo(() => {
    if (q.trim()) return [];
    return getRecents().map((id) => PLATFORMS.find((p) => p.id === id)).filter((p): p is Platform => !!p);
  }, [q]);
  const pick = (p: Platform) => {
    addRecent(p.id);
    onPick({ ...p, name: platformName(p, t) });
  };
  const cell = (p: Platform) => (
    <motion.button
      key={p.id}
      type="button"
      className="platform-cell"
      onClick={() => pick(p)}
      whileTap={{ scale: 0.94 }}
      whileHover={{ y: -3 }}
      transition={bouncy}
    >
      <span className="platform-icon" style={brandStyle(p.icon)}>
        <Glyph name={hasIcon(p.icon) ? p.icon : "link"} size={24} />
      </span>
      <span className="platform-name">{platformName(p, t)}</span>
    </motion.button>
  );
  return (
    <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        ref={trap}
        role="dialog"
        aria-modal="true"
        aria-label={t.searchPlatform}
        className="dialog picker"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={spring}
      >
        <div className="picker-head">
          <label className="search">
            <Glyph name="search" size={20} />
            <input autoFocus value={q} placeholder={t.searchPlatform} onChange={(e) => setQ(e.target.value)} />
          </label>
          <IconButton icon="close" title={t.close} onClick={onClose} />
        </div>
        {recents.length > 0 && (
          <>
            <p className="picker-sub">
              <Glyph name="history" size={16} />
              {t.recent}
            </p>
            <div className="platform-grid recents">{recents.map(cell)}</div>
            <p className="picker-sub">{t.allPlatforms}</p>
          </>
        )}
        <div className="platform-grid">
          {ready && !list.length && <div className="picker-empty">{t.noIcons}</div>}
          {list.map(cell)}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Lists
let keySeq = 0;

function useKeys(n: number) {
  const ref = useRef<string[]>([]);
  while (ref.current.length < n) ref.current.push(`k${keySeq++}`);
  ref.current.length = n;
  return ref;
}

export function ItemList({
  items, onChange, t, max = 8, prefer, fresh, onAdd, expand,
}: { items: Item[]; onChange: (v: Item[]) => void; t: Dict; max?: number; prefer?: "symbols" | "brands"; fresh: Item; onAdd?: () => void; expand?: (icon: string, value: string) => string }) {
  const keys = useKeys(items.length);
  const byKey = new Map(keys.current.map((k, i) => [k, items[i]]));
  const [picking, setPicking] = useState(false);
  const reorder = (next: string[]) => {
    keys.current = next;
    onChange(next.map((k) => byKey.get(k)!));
  };
  return (
    <div className="item-list">
      <Reorder.Group axis="y" values={keys.current} onReorder={reorder} as="div" className="rows">
        <AnimatePresence initial={false}>
          {keys.current.map((k, i) => (
            <Row key={k} id={k} item={items[i]} t={t} prefer={prefer} expand={expand}
              onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))}
              onRemove={() => { keys.current = keys.current.filter((x) => x !== k); onChange(items.filter((_, j) => j !== i)); }}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {items.length < max && (
        <Button kind="tonal" icon="add" onClick={onAdd ?? (() => setPicking(true))}>
          {t.add}
        </Button>
      )}
      <AnimatePresence>
        {picking && (
          <IconPicker t={t} prefer={prefer ?? "symbols"} onClose={() => setPicking(false)} onPick={(icon) => { setPicking(false); onChange([...items, { icon, label: fresh.label }]); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ id, item, onChange, onRemove, t, prefer, expand }: { id: string; item: Item; onChange: (v: Item) => void; onRemove: () => void; t: Dict; prefer?: "symbols" | "brands"; expand?: (icon: string, value: string) => string }) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={id}
      as="div"
      className="row"
      dragListener={false}
      dragControls={controls}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={spring}
      whileDrag={{ scale: 1.03, zIndex: 5 }}
    >
      <span className="grip" onPointerDown={(e) => controls.start(e)} title={t.move}>
        <Glyph name="drag_indicator" size={20} />
      </span>
      <IconSelect value={item.icon} onChange={(icon) => onChange({ ...item, icon })} t={t} prefer={prefer} />
      <input
        className="row-input"
        value={item.label}
        onChange={(e) => onChange({ ...item, label: e.target.value })}
        onBlur={() => {
          if (!expand) return;
          const v = expand(item.icon, item.label);
          if (v !== item.label) onChange({ ...item, label: v });
        }}
      />
      <IconButton icon="close" title={t.remove} onClick={onRemove} />
    </Reorder.Item>
  );
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="sheet-section">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}
