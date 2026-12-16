import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Expand,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  QrCode,
  Share2,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Datos                                                               */
/* ------------------------------------------------------------------ */

const ADDRESS_LINES = [
  'Blvd. Miguel de Cervantes Saavedra No. 466',
  'Colonia Irrigación, C.P. 11500',
  'Ciudad de México',
];
const ADDRESS_QUERY = 'Blvd. Miguel de Cervantes Saavedra 466, Irrigación, 11500 Ciudad de México';

const PHONE = { display: '(55) 5557 0107', href: 'tel:+525555570107', note: 'Conmutador a 5 líneas' };
const WHATSAPP = {
  display: '55 3559 5010',
  href: 'https://wa.me/525535595010?text=' + encodeURIComponent('Hola, quisiera información sobre un trámite notarial.'),
};
const MAIN_EMAIL = 'contacto@notaria36cdmx.com';
const QR = { svg: '/qr/qr-enlaces.svg', png: '/qr/qr-enlaces.png', label: 'not36v2.vercel.app/enlaces' };

const DIRECTORY = [
  { initials: 'JFCP', name: 'Jorge F. Caraza Pinto', role: 'Notario', email: 'jcaraza@notaria36cdmx.com' },
  { initials: 'LENL', name: 'Luis E. Neda', email: 'lneda@notaria36cdmx.com' },
  { initials: 'MSE', name: 'María Sánchez', email: 'msanchez@notaria36cdmx.com' },
  { initials: 'AAG', name: 'Arturo Aguilar', email: 'aaguilar@notaria36cdmx.com' },
  { initials: 'ALA', name: 'Ángela López', email: 'alopez@notaria36cdmx.com' },
  { initials: 'IC', name: 'Isaac', email: 'isaac@notaria36cdmx.com' },
  { initials: 'A', name: 'Alicia', email: 'alicia@notaria36cdmx.com' },
  { initials: 'N', name: 'Nancy', email: 'nancy@notaria36cdmx.com' },
];

type PanelId = 'directorio' | 'ubicacion' | 'telefonos';

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

const buildVCard = (siteUrl: string) =>
  [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:;Notaría 36 Ciudad de México;;;',
    'FN:Notaría 36 Ciudad de México',
    'ORG:Notaría 36 Ciudad de México',
    'TITLE:Notario Jorge Fernando Caraza Pinto',
    'TEL;TYPE=WORK,VOICE:+525555570107',
    'TEL;TYPE=CELL:+525535595010',
    `EMAIL;TYPE=WORK:${MAIN_EMAIL}`,
    'ADR;TYPE=WORK:;;Blvd. Miguel de Cervantes Saavedra No. 466;Ciudad de México;CDMX;11500;México',
    `URL:${siteUrl}`,
    'END:VCARD',
  ].join('\r\n');

/* ------------------------------------------------------------------ */
/* Componentes                                                         */
/* ------------------------------------------------------------------ */

const shine =
  'pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-0 transition-transform duration-1000 ease-out group-hover:translate-x-[420%]';

const Badge: React.FC<{ icon: React.ElementType; active?: boolean }> = ({ icon: Icon, active }) => (
  <span
    className={`grid h-12 w-12 flex-shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-black/30 transition-colors duration-300 ${
      active ? 'bg-gradient-to-br from-accent-400 to-accent-600' : 'bg-gradient-to-br from-accent-500 to-accent-700'
    }`}
  >
    <Icon className="h-5 w-5" strokeWidth={1.8} />
  </span>
);

const RowText: React.FC<{ numeral: string; title: string; subtitle: string }> = ({ numeral, title, subtitle }) => (
  <span className="min-w-0 flex-1">
    <span className="flex items-baseline gap-2">
      <span className="font-heading text-xs font-semibold tracking-widest text-accent-300">{numeral}</span>
      <span className="font-heading text-[17px] font-semibold text-white">{title}</span>
    </span>
    <span className="mt-0.5 block truncate text-sm text-primary-300">{subtitle}</span>
  </span>
);

const cardBase =
  'group relative w-full overflow-hidden rounded-2xl bg-white/[0.06] ring-1 backdrop-blur-md transition-all duration-300';

/** Botón que navega (Sitio web, Aviso de privacidad) */
const LinkCard: React.FC<{ to: string; numeral: string; title: string; subtitle: string; icon: React.ElementType }> = ({
  to,
  numeral,
  title,
  subtitle,
  icon,
}) => (
  <Link
    to={to}
    className={`${cardBase} flex items-center gap-4 p-3.5 pr-5 ring-white/10 hover:-translate-y-0.5 hover:bg-white/[0.1] hover:ring-accent-400/40 hover:shadow-xl hover:shadow-black/30 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-300`}
  >
    <span className={shine} />
    <Badge icon={icon} />
    <RowText numeral={numeral} title={title} subtitle={subtitle} />
    <ArrowUpRight className="h-5 w-5 flex-shrink-0 text-primary-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-300" />
  </Link>
);

/** Botón que despliega un panel (Directorio, Ubicación, Teléfonos) */
const AccordionCard: React.FC<{
  id: PanelId;
  open: boolean;
  onToggle: (id: PanelId) => void;
  numeral: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  children: React.ReactNode;
}> = ({ id, open, onToggle, numeral, title, subtitle, icon, children }) => (
  <div
    className={`${cardBase} ${
      open ? 'bg-white/[0.09] ring-accent-400/40 shadow-2xl shadow-black/40' : 'ring-white/10 hover:bg-white/[0.1] hover:ring-accent-400/40'
    }`}
  >
    <button
      type="button"
      onClick={() => onToggle(id)}
      aria-expanded={open}
      aria-controls={`panel-${id}`}
      className="relative flex w-full items-center gap-4 p-3.5 pr-5 text-left transition-transform duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-300 rounded-2xl"
    >
      <span className={shine} />
      <Badge icon={icon} active={open} />
      <RowText numeral={numeral} title={title} subtitle={subtitle} />
      <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }} className="flex-shrink-0">
        <ChevronDown className={`h-5 w-5 transition-colors ${open ? 'text-accent-300' : 'text-primary-300'}`} />
      </motion.span>
    </button>

    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={`panel-${id}`}
          key="panel"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ height: { duration: 0.35, ease: [0.4, 0, 0.2, 1] }, opacity: { duration: 0.25 } }}
          className="overflow-hidden"
        >
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } } }}
            className="border-t border-white/10 px-3.5 pb-4 pt-3"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

const LinksPage: React.FC = () => {
  const [open, setOpen] = useState<PanelId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const qrDialog = useRef<HTMLDialogElement>(null);

  // Cerrar al tocar fuera del diálogo en navegadores sin soporte de closedby
  useEffect(() => {
    const dialog = qrDialog.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const down = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const up = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', down);
    dialog.addEventListener('pointerup', up);
    return () => {
      dialog.removeEventListener('pointerdown', down);
      dialog.removeEventListener('pointerup', up);
    };
  }, []);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Notaría 36 CDMX · Contacto';
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const toggle = (id: PanelId) => setOpen((cur) => (cur === id ? null : id));

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(email);
      setToast('Correo copiado');
      setTimeout(() => setCopied((c) => (c === email ? null : c)), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const saveContact = () => {
    const blob = new Blob([buildVCard(window.location.origin)], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Notaria-36-CDMX.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast('Contacto descargado');
  };

  const share = async () => {
    const data = { title: 'Notaría 36 CDMX', text: 'Contacto de la Notaría 36 de la Ciudad de México', url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setToast('Enlace copiado');
    } catch {
      /* el usuario canceló */
    }
  };

  const fadeUp = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay: 0.25 + i * 0.08, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div className="relative min-h-screen overflow-hidden bg-primary-950 text-white">
      {/* Fondo animado */}
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <motion.div
          className="absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-accent-600/30 blur-3xl"
          animate={reduce ? undefined : { x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#b8945a]/20 blur-3xl"
          animate={reduce ? undefined : { x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(10,12,18,0.7)_100%)]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <main className="relative mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-10 pt-14 sm:pt-20">
        {/* Encabezado */}
        <header className="flex flex-col items-center text-center">
          <motion.img
            src="/kit-notaria36-logo/logo-notaria36-reversa.svg"
            alt="Notaría 36 Ciudad de México"
            className="w-56 select-none drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)] sm:w-64"
            initial={reduce ? undefined : { opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.div
            className="mt-6 h-px bg-gradient-to-r from-transparent via-accent-400 to-transparent"
            initial={reduce ? { width: 160 } : { width: 0 }}
            animate={{ width: 160 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
          <motion.p
            {...fadeUp(0)}
            className="mt-5 text-[11px] font-semibold uppercase tracking-[0.28em] text-accent-300"
          >
            Notaría Pública · Ciudad de México
          </motion.p>
          <motion.p {...fadeUp(1)} className="mt-2 text-sm text-primary-200">
            Notario Jorge Fernando Caraza Pinto
          </motion.p>
        </header>

        {/* Botones */}
        <nav className="mt-10 flex flex-col gap-3.5" aria-label="Opciones de contacto">
          <motion.div {...fadeUp(2)}>
            <AccordionCard
              id="directorio"
              open={open === 'directorio'}
              onToggle={toggle}
              numeral="I"
              title="Directorio"
              subtitle="Correos electrónicos del equipo"
              icon={Mail}
            >
              <ul className="space-y-1.5">
                {DIRECTORY.map((p) => (
                  <motion.li key={p.email} variants={item} className="flex items-center gap-1">
                    <a
                      href={`mailto:${p.email}`}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/[0.07]"
                    >
                      <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-cream-100 text-[11px] font-bold tracking-wide text-primary-900 ring-2 ring-accent-500/40">
                        {p.initials}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-white">
                          {p.name}
                          {p.role && <span className="ml-1.5 text-xs font-normal text-accent-300">· {p.role}</span>}
                        </span>
                        <span className="block truncate text-xs text-primary-300">{p.email}</span>
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => copyEmail(p.email)}
                      aria-label={`Copiar correo de ${p.name}`}
                      className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg text-primary-300 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {copied === p.email ? <Check className="h-4 w-4 text-accent-300" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </AccordionCard>
          </motion.div>

          <motion.div {...fadeUp(3)}>
            <LinkCard to="/" numeral="II" title="Sitio web" subtitle="Conozca la notaría y sus servicios" icon={Globe} />
          </motion.div>

          <motion.div {...fadeUp(4)}>
            <AccordionCard
              id="ubicacion"
              open={open === 'ubicacion'}
              onToggle={toggle}
              numeral="III"
              title="Ubicación"
              subtitle="Blvd. Miguel de Cervantes Saavedra 466"
              icon={MapPin}
            >
              <motion.address variants={item} className="not-italic text-sm leading-relaxed text-primary-100">
                {ADDRESS_LINES.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </motion.address>
              <motion.div variants={item} className="mt-3 overflow-hidden rounded-xl ring-1 ring-white/10">
                <iframe
                  title="Mapa de ubicación de la Notaría 36"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS_QUERY)}&z=16&output=embed`}
                  className="h-48 w-full grayscale-[30%]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </motion.div>
              <motion.div variants={item} className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_QUERY)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-primary-900 transition hover:bg-cream-100 active:scale-[0.97]"
                >
                  <MapPin className="h-4 w-4" /> Google Maps
                </a>
                <a
                  href={`https://waze.com/ul?q=${encodeURIComponent(ADDRESS_QUERY)}&navigate=yes`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15 active:scale-[0.97]"
                >
                  <Navigation className="h-4 w-4" /> Waze
                </a>
              </motion.div>
            </AccordionCard>
          </motion.div>

          <motion.div {...fadeUp(5)}>
            <AccordionCard
              id="telefonos"
              open={open === 'telefonos'}
              onToggle={toggle}
              numeral="IV"
              title="Teléfonos"
              subtitle="Conmutador y WhatsApp"
              icon={Phone}
            >
              <div className="space-y-2">
                <motion.a
                  variants={item}
                  href={PHONE.href}
                  className="flex items-center gap-3 rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10 transition hover:bg-white/[0.1] active:scale-[0.98]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-100 text-primary-900">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-base font-semibold tracking-wide text-white">{PHONE.display}</span>
                    <span className="block text-xs text-primary-300">{PHONE.note} · Toque para llamar</span>
                  </span>
                </motion.a>
                <motion.a
                  variants={item}
                  href={WHATSAPP.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl bg-[#25D366]/15 p-3 ring-1 ring-[#25D366]/40 transition hover:bg-[#25D366]/25 active:scale-[0.98]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#25D366] text-white">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-base font-semibold tracking-wide text-white">{WHATSAPP.display}</span>
                    <span className="block text-xs text-primary-200">WhatsApp · Envíenos un mensaje</span>
                  </span>
                </motion.a>
              </div>
            </AccordionCard>
          </motion.div>

          <motion.div {...fadeUp(6)}>
            <LinkCard
              to="/aviso-de-privacidad"
              numeral="V"
              title="Aviso de privacidad"
              subtitle="Protección de datos personales"
              icon={ShieldCheck}
            />
          </motion.div>
        </nav>

        {/* Código QR */}
        <motion.section {...fadeUp(7)} aria-label="Código QR" className="mt-8">
          <button
            type="button"
            onClick={() => qrDialog.current?.showModal()}
            className="group relative flex w-full items-center gap-5 overflow-hidden rounded-3xl bg-gradient-to-br from-cream-50 to-cream-200 p-4 pr-5 text-left text-primary-900 shadow-2xl shadow-black/40 ring-1 ring-white/40 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-300"
          >
            <span className="relative flex-shrink-0 rounded-2xl bg-white p-2 shadow-md ring-1 ring-primary-900/5">
              <img src={QR.svg} alt="" width={112} height={112} className="h-28 w-28" />
              {!reduce && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-2 top-2 h-0.5 rounded-full bg-accent-500/70 shadow-[0_0_12px_2px_rgba(102,135,97,0.55)] animate-[qrscan_3.2s_ease-in-out_infinite]"
                />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-700">
                <QrCode className="h-3.5 w-3.5" /> Código QR
              </span>
              <span className="mt-1.5 block font-heading text-lg font-semibold leading-snug">Comparta este contacto</span>
              <span className="mt-1 block text-sm leading-snug text-primary-600">Muéstrelo para que otra persona lo escanee.</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 transition-colors group-hover:text-accent-900">
                <Expand className="h-4 w-4" /> Ampliar
              </span>
            </span>
          </button>
        </motion.section>

        {/* Acciones */}
        <motion.div {...fadeUp(8)} className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={saveContact}
            className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-cream-50 px-3 py-3 text-sm font-semibold text-primary-900 shadow-lg shadow-black/30 transition hover:-translate-y-0.5 hover:bg-white active:scale-[0.97]"
          >
            <UserPlus className="h-4 w-4" /> Guardar contacto
          </button>
          <button
            type="button"
            onClick={share}
            className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white/10 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15 active:scale-[0.97]"
          >
            <Share2 className="h-4 w-4" /> Compartir
          </button>
        </motion.div>

        <motion.footer {...fadeUp(9)} className="mt-auto pt-12 text-center text-xs text-primary-400">
          © {new Date().getFullYear()} Notaría 36 CDMX · Todos los derechos reservados
        </motion.footer>
      </main>

      {/* Diálogo con el QR ampliado */}
      <dialog
        ref={qrDialog}
        {...{ closedby: 'any' }}
        aria-labelledby="qr-title"
        className="qr-dialog m-auto w-[min(92vw,24rem)] overflow-visible rounded-[2rem] bg-cream-50 p-0 text-primary-900 shadow-2xl shadow-black/50"
      >
        <div className="relative px-6 pb-6 pt-7 text-center">
          <form method="dialog" className="absolute right-3 top-3">
            <button
              type="submit"
              aria-label="Cerrar"
              className="grid h-10 w-10 place-items-center rounded-full text-primary-500 transition hover:bg-primary-900/5 hover:text-primary-900"
            >
              <X className="h-5 w-5" />
            </button>
          </form>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent-700">Notaría 36 · CDMX</p>
          <h1 id="qr-title" className="mt-1.5 font-heading text-2xl font-semibold">
            Escanee para contactarnos
          </h1>
          <div className="mx-auto mt-5 w-full max-w-[17rem] rounded-3xl bg-white p-4 shadow-lg ring-1 ring-primary-900/5">
            <img src={QR.svg} alt={`Código QR que abre ${QR.label}`} className="aspect-square w-full" />
          </div>
          <p className="mt-4 text-sm text-primary-500">{QR.label}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <a
              href={QR.png}
              download="QR-Notaria36-CDMX.png"
              className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-900 px-3 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-900/20 transition hover:bg-primary-800 active:scale-[0.97]"
            >
              <Download className="h-4 w-4" /> Descargar
            </a>
            <form method="dialog">
              <button
                type="submit"
                // atributo nativo: showModal() enfoca este botón al abrir
                ref={(el) => el?.setAttribute('autofocus', '')}
                className="w-full whitespace-nowrap rounded-full bg-white px-3 py-3 text-sm font-semibold text-primary-900 ring-1 ring-primary-900/15 transition hover:bg-cream-100 active:scale-[0.97]"
              >
                Listo
              </button>
            </form>
          </div>
        </div>
      </dialog>

      {/* Aviso flotante */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 16, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-50 flex items-center gap-2 rounded-full bg-cream-50 px-4 py-2.5 text-sm font-medium text-primary-900 shadow-2xl"
          >
            <Check className="h-4 w-4 text-accent-600" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LinksPage;
