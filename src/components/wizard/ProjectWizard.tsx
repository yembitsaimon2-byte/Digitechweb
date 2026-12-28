'use client';

import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Clapperboard,
  Code,
  CornerDownLeft,
  LayoutTemplate,
  MessageCircle,
  PenTool,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
  Smartphone,
  Store,
  Utensils,
  Wallet,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { track } from '@vercel/analytics';
import { getLenis } from '@/hooks/useLenis';
import Flag from './Flags';
import styles from './ProjectWizard.module.css';
import {
  ACTIVITIES,
  COUNTRIES,
  NEEDS,
  TIMINGS,
  budgetOptions,
  currencyFor,
  detectLocale,
  emailError,
  formatPhone,
  fullPhone,
  getCountry,
  normalizePhoneDigits,
  phoneError,
  whatsappMessage,
  whatsappUrl,
  type BudgetId,
  type ChoiceOption,
  type CountryCode,
  type CurrencyCode,
  type IconName,
} from './wizardData';

/* ============================================================
   Types & constantes
   ============================================================ */

const ICONS: Record<IconName, LucideIcon> = {
  'layout-template': LayoutTemplate,
  'shopping-bag': ShoppingBag,
  code: Code,
  smartphone: Smartphone,
  'pen-tool': PenTool,
  clapperboard: Clapperboard,
  'circle-help': CircleHelp,
  utensils: Utensils,
  shirt: Shirt,
  'calendar-days': CalendarDays,
  store: Store,
  briefcase: Briefcase,
  plus: Plus,
  zap: Zap,
  calendar: Calendar,
  search: Search,
  wallet: Wallet,
  'message-circle': MessageCircle,
};

const STORAGE_KEY = 'dw_project_wizard_v1';
const TOTAL = 5;
const LETTERS = 'ABCDEFG';
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const AUTO_ADVANCE_MS = 380;

type Answers = {
  need?: string;
  activity?: string;
  activityOther?: string;
  timing?: string;
  budget?: BudgetId;
};

type Contact = {
  firstName: string;
  country: CountryCode;
  countryChosen: boolean;
  phone: string; // chiffres du numéro national
  email: string;
  showEmail: boolean;
};

type SendStatus = 'idle' | 'sending' | 'error';

const QUESTIONS: Record<number, string> = {
  1: 'Qu’est-ce qu’il te faut ?',
  2: 'C’est pour quelle activité ?',
  3: 'C’est pour quand ?',
  4: 'Ton budget ?',
  5: 'Comment on te contacte ?',
};

/** Positions du halo par étape (accueil → final). */
const HALO: Array<[string, string]> = [
  ['18vw', '-22vh'],
  ['-22vw', '-18vh'],
  ['24vw', '6vh'],
  ['-18vw', '16vh'],
  ['20vw', '-10vh'],
  ['-14vw', '-4vh'],
  ['0vw', '-14vh'],
];

function vibrate() {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(8);
  } catch {
    /* ignore */
  }
}

function safeTrack(name: string, props?: Record<string, string | number>) {
  try {
    track(name, props);
  } catch {
    /* analytics indisponible */
  }
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/* ============================================================
   Hook : hauteur réelle du viewport (clavier mobile)
   ============================================================ */
function useVisualViewport(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const el = ref.current;
    if (!vv || !el) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--pw-vh', `${vv.height}px`);
        el.style.setProperty('--pw-top', `${vv.offsetTop}px`);
      });
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [ref]);
}

/* ============================================================
   Titre révélé ligne par ligne (masque)
   ============================================================ */
function RevealTitle({
  text,
  id,
  large,
  titleRef,
  delay = 0.05,
}: {
  text: string;
  id: string;
  large?: boolean;
  titleRef?: React.Ref<HTMLHeadingElement>;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const words = useMemo(() => text.split(' '), [text]);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [lines, setLines] = useState<number[] | null>(null);

  useLayoutEffect(() => {
    const tops = wordRefs.current.slice(0, words.length).map((el) => (el ? el.offsetTop : 0));
    const uniq = Array.from(new Set(tops)).sort((a, b) => a - b);
    setLines(tops.map((t) => uniq.indexOf(t)));
  }, [words]);

  return (
    <h1 ref={titleRef} id={id} tabIndex={-1} className={`${styles.question} ${large ? styles.questionLarge : ''}`}>
      <span className={styles.srOnly}>{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={`${w}-${i}`}>
            <span
              className={styles.mask}
              ref={(el) => {
                wordRefs.current[i] = el;
              }}
            >
              <motion.span
                className={styles.word}
                initial={reduce ? { opacity: 0 } : { y: '110%' }}
                animate={lines ? (reduce ? { opacity: 1 } : { y: '0%' }) : undefined}
                transition={
                  reduce
                    ? { duration: 0.3, delay }
                    : { duration: 0.75, ease: EASE_OUT, delay: delay + (lines?.[i] ?? 0) * 0.09 }
                }
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </h1>
  );
}

/* ============================================================
   Carte d'option
   ============================================================ */
function OptionCard({
  option,
  index,
  selected,
  picking,
  dimmed,
  onPick,
  baseDelay,
}: {
  option: ChoiceOption;
  index: number;
  selected: boolean;
  picking: boolean;
  dimmed: boolean;
  onPick: () => void;
  baseDelay: number;
}) {
  const reduce = useReducedMotion();
  const Icon = ICONS[option.icon];
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.25 : 0.5, ease: EASE_OUT, delay: baseDelay + index * 0.04 }}
    >
      <motion.button
        type="button"
        role="radio"
        aria-checked={selected}
        data-option={option.id}
        className={`${styles.card} ${option.hint ? styles.cardHint : ''} ${selected ? styles.cardSelected : ''}`}
        onClick={onPick}
        animate={{ opacity: dimmed ? 0.35 : 1, scale: picking && !reduce ? 0.98 : 1 }}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32, opacity: { duration: 0.25 } }}
      >
        <motion.span
          className={styles.cardFill}
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: selected ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.38, ease: [0.65, 0, 0.35, 1] }}
        />
        <span className={styles.key} aria-hidden="true">
          {LETTERS[index]}
        </span>
        <span className={styles.icon} aria-hidden="true">
          <Icon size={20} strokeWidth={1.5} />
        </span>
        {option.hint ? (
          <span className={styles.text}>
            <span className={styles.label}>{option.label}</span>
            <span className={styles.cardHintText}>{option.hint}</span>
          </span>
        ) : (
          <span className={styles.label}>{option.label}</span>
        )}
        <span className={styles.check} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <motion.path
              d="M5 12.5l4.2 4.2L19 7"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.32, ease: 'easeOut', delay: selected && !reduce ? 0.1 : 0 }}
            />
          </svg>
        </span>
      </motion.button>
    </motion.div>
  );
}

function Options({
  options,
  selected,
  picking,
  onPick,
  labelledBy,
  baseDelay = 0.32,
}: {
  options: ChoiceOption[];
  selected?: string;
  picking: string | null;
  onPick: (id: string) => void;
  labelledBy: string;
  baseDelay?: number;
}) {
  return (
    <div className={styles.grid} role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((o, i) => (
        <OptionCard
          key={o.id}
          option={o}
          index={i}
          selected={selected === o.id}
          picking={picking === o.id}
          dimmed={picking !== null && picking !== o.id}
          onPick={() => onPick(o.id)}
          baseDelay={baseDelay}
        />
      ))}
    </div>
  );
}

/** Bloc qui apparaît en cascade (texte, boutons). */
function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.25 : 0.55, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

function WhatsAppGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.5 9.5 0 0 1-4.84-1.33l-.35-.21-3.6.94.96-3.5-.23-.36a9.46 9.46 0 0 1-1.45-5.05c0-5.24 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.72 2.79a9.43 9.43 0 0 1 2.78 6.72c0 5.24-4.27 9.5-9.5 9.5zm8.09-17.59A11.36 11.36 0 0 0 12.05.57C5.75.57.62 5.7.62 12c0 2.01.53 3.98 1.53 5.71L.53 23.43l5.86-1.54a11.4 11.4 0 0 0 5.65 1.44h.01c6.3 0 11.43-5.13 11.43-11.43 0-3.05-1.19-5.92-3.34-8.08z" />
    </svg>
  );
}

/* ============================================================
   Composant principal
   ============================================================ */

export interface ProjectWizardProps {
  mode: 'page' | 'overlay';
  /** Page d'où la personne a ouvert le parcours. */
  origin?: string;
  onClose?: () => void;
}

export default function ProjectWizard({ mode, origin, onClose }: ProjectWizardProps) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const otherRef = useRef<HTMLInputElement>(null);
  const lockRef = useRef(false);

  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [answers, setAnswers] = useState<Answers>({});
  const [contact, setContact] = useState<Contact>({
    firstName: '',
    country: 'MA',
    countryChosen: false,
    phone: '',
    email: '',
    showEmail: false,
  });
  const [detectedCurrency, setDetectedCurrency] = useState<CurrencyCode>('MAD');
  const [picking, setPicking] = useState<string | null>(null);
  const [touched, setTouched] = useState<{ firstName?: boolean; phone?: boolean; email?: boolean }>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<SendStatus>('idle');
  const [doneName, setDoneName] = useState('');
  const [sourcePage, setSourcePage] = useState(origin || '/contact');

  useVisualViewport(rootRef);

  /* ---------- Restauration + détection ---------- */
  useEffect(() => {
    const det = detectLocale();
    setDetectedCurrency(det.currency);
    let restored = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { step?: number; answers?: Answers; contact?: Partial<Contact> };
        if (saved.answers) setAnswers(saved.answers);
        if (saved.contact) {
          setContact((c) => ({ ...c, ...saved.contact }));
          restored = !!saved.contact.countryChosen;
        }
        if (saved.step && saved.step >= 1 && saved.step <= TOTAL) {
          setDir(1);
          setStep(saved.step);
        }
      }
    } catch {
      /* stockage indisponible */
    }
    if (!restored && det.country) {
      const c = det.country;
      setContact((prev) => (prev.countryChosen ? prev : { ...prev, country: c }));
    }
    if (!origin && typeof document !== 'undefined') {
      try {
        const ref = document.referrer ? new URL(document.referrer) : null;
        setSourcePage(ref && ref.origin === window.location.origin ? `${ref.pathname} → /contact` : '/contact (accès direct)');
      } catch {
        setSourcePage('/contact');
      }
    }
    setHydrated(true);
  }, [origin]);

  /* ---------- Sauvegarde ---------- */
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (step > TOTAL) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, answers, contact }));
    } catch {
      /* ignore */
    }
  }, [hydrated, step, answers, contact]);

  /* ---------- Verrouillage du scroll de la page ---------- */
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    getLenis()?.stop();
    return () => {
      html.style.overflow = prev;
      getLenis()?.start();
    };
  }, []);

  /* ---------- Analytics : étape atteinte ---------- */
  useEffect(() => {
    if (!hydrated || step < 1 || step > TOTAL) return;
    safeTrack('wizard_step', { step, mode });
  }, [hydrated, step, mode]);

  /* ---------- Dérivés ---------- */
  const country = getCountry(contact.country);
  const currency = contact.countryChosen ? currencyFor(contact.country, detectedCurrency) : detectedCurrency;
  const budgets = useMemo(() => budgetOptions(currency), [currency]);

  const need = NEEDS.find((o) => o.id === answers.need);
  const activity = ACTIVITIES.find((o) => o.id === answers.activity);
  const timing = TIMINGS.find((o) => o.id === answers.timing);
  const budget = budgets.find((o) => o.id === answers.budget);
  const activityText =
    answers.activity === 'autre' ? (answers.activityOther || '').trim() || 'Autre' : activity?.label || '';
  const activityPhrase =
    answers.activity === 'autre' ? (answers.activityOther || '').trim() || 'autre' : activity?.phrase || '';

  const recapMessage = whatsappMessage({
    firstName: doneName || contact.firstName,
    need,
    activityPhrase,
    timing,
    budget,
  });

  const firstNameErr = contact.firstName.trim() ? null : 'Indique ton prénom, pour qu’on sache comment t’appeler.';
  const phoneErr = phoneError(contact.phone, country);
  const emailErr = contact.showEmail ? emailError(contact.email) : null;
  const showFirstNameErr = (touched.firstName || submitted) && firstNameErr;
  const showPhoneErr = (touched.phone || submitted) && phoneErr;
  const showEmailErr = (touched.email || submitted) && emailErr;

  /* ---------- Navigation ---------- */
  const goTo = useCallback(
    (next: number) => {
      setDir(next > step ? 1 : -1);
      setStep(next);
    },
    [step]
  );

  const back = useCallback(() => {
    if (lockRef.current || step <= 0 || step > TOTAL) return;
    setStatus((s) => (s === 'sending' ? s : 'idle'));
    goTo(step - 1);
  }, [goTo, step]);

  const close = useCallback(() => {
    if (onClose) onClose();
  }, [onClose]);

  const pick = useCallback(
    (field: 'need' | 'activity' | 'timing' | 'budget', id: string) => {
      if (lockRef.current) return;
      vibrate();
      setAnswers((a) => ({ ...a, [field]: id }));
      if (field === 'activity' && id === 'autre') {
        window.setTimeout(() => otherRef.current?.focus({ preventScroll: true }), 260);
        return;
      }
      lockRef.current = true;
      setPicking(id);
      window.setTimeout(() => {
        lockRef.current = false;
        setPicking(null);
        setDir(1);
        setStep((s) => Math.min(s + 1, TOTAL));
      }, reduce ? 200 : AUTO_ADVANCE_MS);
    },
    [reduce]
  );

  const currentChoice = (): { field: 'need' | 'activity' | 'timing' | 'budget'; options: ChoiceOption[] } | null => {
    if (step === 1) return { field: 'need', options: NEEDS };
    if (step === 2) return { field: 'activity', options: ACTIVITIES };
    if (step === 3) return { field: 'timing', options: TIMINGS };
    if (step === 4) return { field: 'budget', options: budgets };
    return null;
  };

  const canContinueOther = (answers.activityOther || '').trim().length >= 2;

  const continueFromCurrent = () => {
    if (step === 0) return goTo(1);
    const choice = currentChoice();
    if (!choice) return;
    const value = answers[choice.field];
    if (!value) return;
    if (choice.field === 'activity' && value === 'autre' && !canContinueOther) {
      otherRef.current?.focus();
      return;
    }
    goTo(step + 1);
  };

  /* ---------- Clavier ---------- */
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (mode === 'overlay') {
        e.preventDefault();
        close();
      }
      return;
    }
    if (e.key === 'Tab') {
      // Piège de focus dans le parcours
      const root = rootRef.current;
      if (!root) return;
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el.tagName === 'SELECT');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !root.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !root.contains(active))) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (isTypingTarget(e.target)) return;
    if (status === 'sending') return;

    if (e.key === 'Backspace') {
      if (step >= 1 && step <= TOTAL) {
        e.preventDefault();
        back();
      }
      return;
    }
    if (e.key === 'Enter') {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'BUTTON' || t.tagName === 'A')) return; // action native
      if (step <= 4) {
        e.preventDefault();
        continueFromCurrent();
      }
      return;
    }
    const choice = currentChoice();
    if (choice && e.key.length === 1) {
      const idx = LETTERS.indexOf(e.key.toUpperCase());
      if (idx >= 0 && idx < choice.options.length) {
        e.preventDefault();
        pick(choice.field, choice.options[idx].id);
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyHandlerRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ---------- Focus à chaque étape ---------- */
  const focusStep = useCallback(() => {
    if (step === TOTAL) {
      firstNameRef.current?.focus({ preventScroll: true });
    } else {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

  /* ---------- Envoi ---------- */
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (status === 'sending') return;
    setSubmitted(true);
    if (firstNameErr) return firstNameRef.current?.focus();
    if (phoneErr) return phoneRef.current?.focus();
    if (emailErr) return emailRef.current?.focus();

    const form = e?.currentTarget as HTMLFormElement | undefined;
    const gotcha = (form?.elements.namedItem('company') as HTMLInputElement | null)?.value || '';

    setStatus('sending');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          source: 'wizard',
          need: need?.label || '',
          activity: activityText,
          timing: timing?.label || '',
          budget: budget?.label || '',
          currency,
          firstName: contact.firstName.trim(),
          phone: fullPhone(contact.phone, country),
          country: country.name,
          email: contact.showEmail ? contact.email.trim() : '',
          origin: sourcePage,
          submittedAt: new Date().toISOString(),
          _gotcha: gotcha,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) throw new Error(data?.error || `HTTP ${res.status}`);
      safeTrack('wizard_submit', { need: need?.id || '', mode });
      setDoneName(contact.firstName.trim());
      setStatus('idle');
      setDir(1);
      setStep(TOTAL + 1);
    } catch {
      setStatus('error');
      safeTrack('wizard_submit_error', { mode });
    } finally {
      window.clearTimeout(timer);
    }
  };

  /* ---------- Variants de transition ---------- */
  const stepVariants: Variants = reduce
    ? {
        enter: { opacity: 0 },
        center: { opacity: 1, transition: { duration: 0.25 } },
        exit: { opacity: 0, transition: { duration: 0.2 } },
      }
    : {
        enter: (d: number) => ({ opacity: 0, y: d > 0 ? 24 : -24, filter: 'blur(4px)' }),
        center: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { type: 'spring', stiffness: 260, damping: 30, mass: 1, filter: { duration: 0.35 }, opacity: { duration: 0.35 } },
        },
        exit: (d: number) => ({
          opacity: 0,
          y: d > 0 ? -24 : 24,
          filter: 'blur(4px)',
          transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
        }),
      };

  const progress = step === 0 ? 0 : Math.min(step, TOTAL) / TOTAL;
  const isQuestion = step >= 1 && step <= TOTAL;
  const halo = HALO[Math.min(step, HALO.length - 1)];
  const titleId = `pw-title-${step}`;
  const liveText =
    step === 0
      ? 'Nouveau projet. Parlons de ton projet.'
      : isQuestion
        ? `Étape ${step} sur ${TOTAL}. ${QUESTIONS[step]}`
        : `Merci ${doneName} ! Ta demande est bien arrivée.`;

  /* ============================================================
     Rendu des étapes
     ============================================================ */
  const renderStep = () => {
    if (step === 0) {
      return (
        <>
          <Rise delay={0}>
            <span className={styles.eyebrow}>Nouveau projet</span>
          </Rise>
          <RevealTitle text="Parlons de ton projet." id={titleId} large titleRef={titleRef} delay={0.08} />
          <Rise delay={0.38}>
            <p className={styles.lead}>5 questions, 30 secondes. On te répond sur WhatsApp en moins de 24&nbsp;h.</p>
          </Rise>
          <Rise delay={0.5} className={styles.actions}>
            <button type="button" className={`${styles.primary} ${styles.block}`} onClick={() => goTo(1)}>
              Commencer
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className={styles.hint} aria-hidden="true">
              ou appuie sur
              <kbd>
                Entrée <CornerDownLeft size={12} strokeWidth={2} />
              </kbd>
            </span>
          </Rise>
        </>
      );
    }

    if (step >= 1 && step <= 4) {
      const choice = currentChoice()!;
      return (
        <>
          <RevealTitle text={QUESTIONS[step]} id={titleId} titleRef={titleRef} />
          <Options
            options={choice.options}
            selected={answers[choice.field]}
            picking={picking}
            onPick={(id) => pick(choice.field, id)}
            labelledBy={titleId}
          />
          {step === 2 && (
            <AnimatePresence initial={false}>
              {answers.activity === 'autre' && (
                <motion.div
                  key="other"
                  className={styles.reveal}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                >
                  <form
                    className={styles.form}
                    style={{ marginTop: 20 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (canContinueOther) goTo(3);
                    }}
                  >
                    <div className={styles.field}>
                      <label htmlFor="pw-other" className={styles.fieldLabel}>
                        Ton activité, en quelques mots
                      </label>
                      <input
                        ref={otherRef}
                        id="pw-other"
                        className={styles.input}
                        type="text"
                        maxLength={80}
                        autoComplete="off"
                        enterKeyHint="next"
                        placeholder="Ex. cabinet dentaire, ONG, salle de sport"
                        value={answers.activityOther || ''}
                        onChange={(e) => setAnswers((a) => ({ ...a, activityOther: e.target.value }))}
                      />
                    </div>
                    <div>
                      <button type="submit" className={`${styles.primary} ${styles.block}`} disabled={!canContinueOther}>
                        Continuer
                        <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </>
      );
    }

    if (step === TOTAL) {
      return (
        <>
          <RevealTitle text={QUESTIONS[5]} id={titleId} titleRef={titleRef} />
          <form className={styles.form} onSubmit={submit} noValidate aria-labelledby={titleId}>
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor="pw-company">Ne pas remplir</label>
              <input id="pw-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <Rise delay={0.3} className={styles.field}>
              <label htmlFor="pw-firstname" className={styles.fieldLabel}>
                Ton prénom
              </label>
              <input
                ref={firstNameRef}
                id="pw-firstname"
                name="firstName"
                className={`${styles.input} ${showFirstNameErr ? styles.inputInvalid : ''}`}
                type="text"
                autoComplete="given-name"
                autoCapitalize="words"
                enterKeyHint="next"
                maxLength={40}
                value={contact.firstName}
                aria-invalid={!!showFirstNameErr}
                aria-describedby={showFirstNameErr ? 'pw-firstname-err' : undefined}
                onChange={(e) => setContact((c) => ({ ...c, firstName: e.target.value }))}
                onBlur={() => contact.firstName && setTouched((t) => ({ ...t, firstName: true }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    phoneRef.current?.focus();
                  }
                }}
              />
              {showFirstNameErr && (
                <p id="pw-firstname-err" className={styles.fieldError}>
                  {firstNameErr}
                </p>
              )}
            </Rise>

            <Rise delay={0.36} className={styles.field}>
              <label htmlFor="pw-phone" className={styles.fieldLabel}>
                Ton numéro WhatsApp
              </label>
              <div className={styles.phoneRow}>
                <div className={styles.dial}>
                  <Flag code={contact.country} />
                  <span aria-hidden="true">{country.code === 'OTHER' ? 'Autre' : `+${country.dial}`}</span>
                  <ChevronDown size={16} strokeWidth={1.5} className={styles.dialChevron} aria-hidden="true" />
                  <select
                    aria-label="Indicatif du pays"
                    value={contact.country}
                    onChange={(e) => {
                      const next = getCountry(e.target.value as CountryCode);
                      setContact((c) => ({
                        ...c,
                        country: next.code,
                        countryChosen: true,
                        phone: normalizePhoneDigits(c.phone, next),
                      }));
                      window.setTimeout(() => phoneRef.current?.focus({ preventScroll: true }), 0);
                    }}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code === 'OTHER' ? 'Autre pays' : `${c.name} (+${c.dial})`}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  ref={phoneRef}
                  id="pw-phone"
                  name="phone"
                  className={`${styles.input} ${showPhoneErr ? styles.inputInvalid : ''}`}
                  type="tel"
                  inputMode="tel"
                  autoComplete={country.code === 'OTHER' ? 'tel' : 'tel-national'}
                  enterKeyHint={contact.showEmail ? 'next' : 'send'}
                  placeholder={country.placeholder}
                  value={country.code === 'OTHER' && contact.phone ? `+${formatPhone(contact.phone, country)}` : formatPhone(contact.phone, country)}
                  aria-invalid={!!showPhoneErr}
                  aria-describedby={showPhoneErr ? 'pw-phone-err' : undefined}
                  onChange={(e) => setContact((c) => ({ ...c, phone: normalizePhoneDigits(e.target.value, country) }))}
                  onBlur={() => contact.phone && setTouched((t) => ({ ...t, phone: true }))}
                />
              </div>
              {showPhoneErr && (
                <p id="pw-phone-err" className={styles.fieldError}>
                  {phoneErr}
                </p>
              )}
            </Rise>

            <Rise delay={0.42}>
              <AnimatePresence initial={false} mode="wait">
                {contact.showEmail ? (
                  <motion.div
                    key="email"
                    className={`${styles.field} ${styles.reveal}`}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={reduce ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                    onAnimationComplete={() => emailRef.current?.focus({ preventScroll: true })}
                  >
                    <label htmlFor="pw-email" className={styles.fieldLabel}>
                      Ton e-mail (facultatif)
                    </label>
                    <input
                      ref={emailRef}
                      id="pw-email"
                      name="email"
                      className={`${styles.input} ${showEmailErr ? styles.inputInvalid : ''}`}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      enterKeyHint="send"
                      maxLength={150}
                      value={contact.email}
                      aria-invalid={!!showEmailErr}
                      aria-describedby={showEmailErr ? 'pw-email-err' : undefined}
                      onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                      onBlur={() => contact.email && setTouched((t) => ({ ...t, email: true }))}
                    />
                    {showEmailErr && (
                      <p id="pw-email-err" className={styles.fieldError}>
                        {emailErr}
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <motion.div key="email-link" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                    <button
                      type="button"
                      className={styles.textLink}
                      onClick={() => setContact((c) => ({ ...c, showEmail: true }))}
                    >
                      + Ajouter mon e-mail (facultatif)
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </Rise>

            {status === 'error' && (
              <motion.div
                role="alert"
                className={styles.errorBox}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              >
                <p>L’envoi n’a pas abouti, mais rien n’est perdu.</p>
                <p className={styles.errorMuted}>
                  Ta demande est déjà rédigée : envoie-la directement sur WhatsApp, on te répond très vite.
                </p>
                <a className={styles.waBtn} href={whatsappUrl(recapMessage)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppGlyph />
                  Envoyer sur WhatsApp
                </a>
              </motion.div>
            )}

            <Rise delay={0.48}>
              <button
                type="submit"
                className={`${styles.primary} ${styles.block}`}
                aria-busy={status === 'sending'}
                disabled={status === 'sending'}
              >
                {status === 'sending' ? (
                  <>
                    <span className={styles.spinner} aria-hidden="true" />
                    Envoi en cours…
                  </>
                ) : status === 'error' ? (
                  'Réessayer l’envoi'
                ) : (
                  <>
                    Envoyer ma demande
                    <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                  </>
                )}
              </button>
              <p className={styles.trust} style={{ marginTop: 12 }}>
                Aucun spam. Tes infos restent entre nous.
              </p>
            </Rise>
          </form>
        </>
      );
    }

    /* ---------- Écran final ---------- */
    return (
      <>
        <DoneMark />
        <RevealTitle text={`Merci ${doneName || ''} !`.replace('  ', ' ')} id={titleId} titleRef={titleRef} delay={0.35} />
        <Rise delay={0.6}>
          <p className={styles.lead}>Ta demande est bien arrivée. On te répond sur WhatsApp en moins de 24&nbsp;h.</p>
        </Rise>
        <Rise delay={0.72}>
          <dl className={styles.recap}>
            {[
              ['Besoin', need?.label],
              ['Activité', activityText],
              ['Délai', timing?.label],
              ['Budget', budget?.label],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div className={styles.recapRow} key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
        </Rise>
        <Rise delay={0.84} className={styles.actions}>
          <a className={`${styles.primary} ${styles.block}`} href={whatsappUrl(recapMessage)} target="_blank" rel="noopener noreferrer">
            <WhatsAppGlyph />
            Ouvrir WhatsApp maintenant
          </a>
          {mode === 'overlay' ? (
            <button type="button" className={styles.textLink} onClick={close}>
              Retour au site
            </button>
          ) : (
            <Link href="/" className={styles.textLink}>
              Retour au site
            </Link>
          )}
        </Rise>
      </>
    );
  };

  const closeButton =
    mode === 'overlay' ? (
      <button type="button" className={`${styles.iconBtn} ${styles.right}`} onClick={close} aria-label="Fermer">
        <X size={20} strokeWidth={1.5} />
      </button>
    ) : (
      <Link href="/" className={`${styles.iconBtn} ${styles.right}`} aria-label="Retour au site">
        <X size={20} strokeWidth={1.5} />
      </Link>
    );

  return (
    <motion.div
      ref={rootRef}
      className={styles.root}
      role={mode === 'overlay' ? 'dialog' : undefined}
      aria-modal={mode === 'overlay' ? true : undefined}
      aria-label="Démarrer un projet avec Digitech Web"
      data-lenis-prevent
      data-project-wizard
      initial={mode === 'overlay' ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
    >
      <div className={styles.haloClip} aria-hidden="true">
        <motion.div
          className={styles.halo}
          initial={false}
          animate={reduce ? { x: 0, y: 0 } : { x: halo[0], y: halo[1] }}
          transition={{ duration: 2.4, ease: [0.45, 0, 0.25, 1] }}
        />
      </div>

      <header className={styles.header}>
        <button
          type="button"
          className={`${styles.iconBtn} ${isQuestion ? '' : styles.hidden}`}
          onClick={back}
          aria-label="Question précédente"
          tabIndex={isQuestion ? 0 : -1}
          aria-hidden={!isQuestion}
        >
          <ArrowLeft size={20} strokeWidth={1.5} />
        </button>

        {step === 0 ? (
          <span className={styles.brand}>Digitech Web</span>
        ) : (
          <div className={styles.progressWrap}>
            <div
              className={styles.track}
              role="progressbar"
              aria-label="Progression"
              aria-valuemin={0}
              aria-valuemax={TOTAL}
              aria-valuenow={Math.min(step, TOTAL)}
            >
              <motion.div
                className={styles.fill}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: progress }}
                transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 120, damping: 20 }}
              >
                {!reduce && (
                  <motion.span
                    key={step}
                    className={styles.shine}
                    initial={{ left: '-45%', opacity: 0 }}
                    animate={{ left: '110%', opacity: [0, 1, 0] }}
                    transition={{ duration: 0.9, ease: 'easeInOut', delay: 0.15 }}
                  />
                )}
              </motion.div>
            </div>
            <span className={styles.counter} aria-hidden="true">
              {isQuestion ? `${step} / ${TOTAL}` : `${TOTAL} / ${TOTAL}`}
            </span>
          </div>
        )}

        {closeButton}
      </header>

      <div className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {hydrated ? liveText : ''}
      </div>

      <div className={styles.stage}>
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section
            key={step}
            className={styles.step}
            custom={dir}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            onAnimationComplete={(def) => {
              if (def === 'center') focusStep();
            }}
          >
            <div className={`${styles.content} ${step === 1 ? styles.contentWide : ''}`}>{renderStep()}</div>
          </motion.section>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ============================================================
   Coche finale + particules
   ============================================================ */
function DoneMark() {
  const reduce = useReducedMotion();
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + (i % 2 ? 0.18 : -0.12);
        const dist = 46 + ((i * 37) % 30);
        return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, s: 0.6 + ((i * 13) % 5) / 10 };
      }),
    []
  );
  return (
    <div className={styles.doneMark} aria-hidden="true">
      <svg viewBox="0 0 72 72" width="72" height="72" fill="none">
        <motion.circle
          cx="36"
          cy="36"
          r="34"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          style={{ rotate: -90, transformOrigin: '50% 50%' }}
        />
        <motion.path
          d="M23 37.5l8.5 8.5L50 27.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 0 : 1 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: reduce ? 0 : 0.35 }}
        />
      </svg>
      {!reduce &&
        particles.map((p, i) => (
          <motion.span
            key={i}
            className={styles.particle}
            initial={{ x: 0, y: 0, opacity: 0, scale: p.s }}
            animate={{ x: p.x, y: p.y, opacity: [0, 0.9, 0], scale: p.s * 0.6 }}
            transition={{ duration: 1, ease: [0.2, 0.7, 0.3, 1], delay: 0.55 + (i % 4) * 0.03 }}
          />
        ))}
    </div>
  );
}
