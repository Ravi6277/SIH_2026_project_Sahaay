import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, Info, RotateCcw, Search, Sparkles, Trash2, User, Users,
} from 'lucide-react';
import { BodyMap } from '../../components/symptom-checker/BodyMap';
import { SymptomResults } from '../../components/symptom-checker/SymptomResults';
import { useToast } from '../../components/ui/Toast';
import { BODY_MODELS, BODY_REGIONS, MODEL_VIEWS, expandShapes, regionById } from '../../../mock-data/symptomCheckerBody';
import { RED_FLAGS, SECONDARY_QUESTIONS, tierById, type BodyType, type RedFlag, type ViewSide } from '../../../mock-data/symptomCheckerTriage';
import {
  commonSymptoms, searchSymptoms, symptomById, symptomsForRegion, type Symptom,
} from '../../../mock-data/symptomCheckerSymptoms';
import { analyzeSymptoms, type SelectedSymptom } from '../../utils/symptomTriage';

interface SymptomCheckerProps {
  onNavigate?: (route: string) => void;
}

const DURATION_OPTIONS = [
  { days: 0, label: 'Today' },
  { days: 2, label: '1–3 days' },
  { days: 5, label: '4–7 days' },
  { days: 10, label: '1–2 weeks' },
  { days: 15, label: 'More than 2 weeks' },
];

const STEPS = ['Who', 'Where', 'Details', 'Result'];

const severityColor = (n: number) =>
  n >= 9 ? 'text-rose-600' : n >= 7 ? 'text-orange-600' : n >= 4 ? 'text-amber-600' : 'text-sahaay-deep';

const modelIcon: Record<BodyType, typeof User> = { male: User, female: User, child: Users };

/* Tiny silhouette preview for the model cards — same shapes as the big map. */
function MiniBody({ model }: { model: BodyType }) {
  const shapes = expandShapes(MODEL_VIEWS[model].front.silhouette);
  return (
    <svg viewBox="0 0 200 420" className="h-24 w-12" aria-hidden="true">
      {shapes.map((s, i) => {
        if (s.kind === 'rect') return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} className="fill-sahaay-deep/25 dark:fill-slate-300/30" />;
        if (s.kind === 'ellipse') return <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} className="fill-sahaay-deep/25 dark:fill-slate-300/30" />;
        return <polygon key={i} points={s.points} className="fill-sahaay-deep/25 dark:fill-slate-300/30" />;
      })}
    </svg>
  );
}

export function SymptomChecker({ onNavigate = () => {} }: SymptomCheckerProps) {
  const { showToast } = useToast();
  const [step, setStep] = useState(0);
  const [model, setModel] = useState<BodyType>('male');
  const [side, setSide] = useState<ViewSide>('front');
  const [activeRegions, setActiveRegions] = useState<string[]>([]);
  const [picked, setPicked] = useState<SelectedSymptom[]>([]);
  const [secondary, setSecondary] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const selectedSymptoms = picked.map((p) => symptomById(p.id)).filter((s): s is Symptom => Boolean(s));
  const assessment = useMemo(() => analyzeSymptoms({ model, symptoms: picked, secondary }), [model, picked, secondary]);

  /* ---- selection helpers ---- */
  const toggleRegion = (id: string) =>
    setActiveRegions((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));

  const toggleSymptom = (symptom: Symptom) =>
    setPicked((prev) => prev.some((p) => p.id === symptom.id)
      ? prev.filter((p) => p.id !== symptom.id)
      : [...prev, { id: symptom.id, durationDays: 0, severity: 5, flags: [] }]);

  const toggleFlag = (symptomId: string, flagId: string) =>
    setPicked((prev) => prev.map((p) => p.id === symptomId
      ? { ...p, flags: p.flags.includes(flagId) ? p.flags.filter((f) => f !== flagId) : [...p.flags, flagId] }
      : p));

  const patch = (id: string, next: Partial<SelectedSymptom>) =>
    setPicked((prev) => prev.map((p) => (p.id === id ? { ...p, ...next } : p)));

  const reset = () => {
    setStep(0); setActiveRegions([]); setPicked([]); setSecondary([]); setQuery(''); setShowAll(false);
  };

  const goToResults = () => {
    setStep(3);
    if (assessment.tier.level >= 90) showToast(`${assessment.tier.short}: ${assessment.tier.timeframe}`);
  };

  /* ---- the catalogue shown in step 2 ---- */
  const list: Symptom[] = useMemo(() => {
    const unique = (arr: Symptom[]) => {
      const seen = new Set<string>();
      return arr.filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
    };
    if (query.trim()) return searchSymptoms(query, model);
    if (activeRegions.length) return unique(activeRegions.flatMap((r) => symptomsForRegion(r, model)));
    if (showAll) return unique(BODY_REGIONS.flatMap((r) => symptomsForRegion(r.id, model)));
    return commonSymptoms(model);
  }, [query, model, activeRegions, showAll]);

  const universalFlags = useMemo(
    () => RED_FLAGS.filter((f) => f.firstAid.length > 0 && f.tier === 'call911' && !f.regions),
    [],
  );

  const canContinue = step !== 2 || picked.length > 0;
  const NavButtons = (
    <div className="flex items-center justify-between gap-3">
      <button
        onClick={() => setStep((s) => Math.max(0, s - 1))}
        disabled={step === 0}
        className="flex items-center gap-2 rounded-xl border border-sahaay-deep/15 bg-white/70 px-4 py-2 text-sm font-semibold text-ink-600 hover:bg-white disabled:opacity-40"
      >
        <ArrowLeft size={15} /> Back
      </button>
      {step < 2 ? (
        <button onClick={() => setStep((s) => s + 1)} className="sahaay-btn-primary flex items-center gap-2 px-5 py-2 text-sm">
          {step === 0 ? 'Choose body areas' : 'Add details'} <ArrowRight size={15} />
        </button>
      ) : (
        <button onClick={goToResults} disabled={!canContinue} className="sahaay-btn-primary flex items-center gap-2 px-5 py-2 text-sm disabled:opacity-50">
          <Sparkles size={15} /> See my result
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* ---------- shell header ---------- */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card-elevated p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-vital-nerve/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-vital-nerve-ink">
              <Sparkles size={11} /> AI assisted triage
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-slate-100">AI Symptom Checker</h1>
            <p className="mt-1 text-sm text-ink-500">
              Tap the body to find your symptom, then add as many symptoms as you have — the assessment reads them
              together and returns an urgency level, first aid and care advice.
            </p>
          </div>
          {picked.length > 0 && (
            <button onClick={reset} className="flex items-center gap-2 rounded-xl border border-sahaay-deep/15 bg-white/70 px-3.5 py-2 text-xs font-semibold text-ink-600 hover:bg-white">
              <RotateCcw size={13} /> Start over
            </button>
          )}
        </div>

        {/* stepper */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {STEPS.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <button
                key={label}
                onClick={() => { if (i < step || (i === 2 && picked.length > 0) || i === 3) setStep(i); }}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  active ? 'border-sahaay-deep bg-sahaay-deep text-white'
                    : done ? 'border-sahaay-deep/25 bg-sahaay-surface text-sahaay-deep'
                      : 'border-sahaay-deep/10 bg-white/60 text-ink-400'
                }`}
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${active || done ? 'bg-white/25' : 'bg-black/5'}`}>
                  {done ? <Check size={10} /> : i + 1}
                </span>
                {label}
                {i === 1 && picked.length > 0 && <span className="rounded-full bg-white/25 px-1.5">{picked.length}</span>}
              </button>
            );
          })}
        </div>
      </motion.div>
      <AnimatePresence mode="wait">
        {/* ---------- STEP 1 · who ---------- */}
        {step === 0 && (
          <motion.div key="who" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
            <div className="glass-card-elevated p-5 lg:p-6">
              <h2 className="text-sm font-bold text-ink-900 dark:text-slate-100">Who is this check for?</h2>
              <p className="mt-1 text-xs text-ink-500">
                The body map, the symptom list and the urgency rules all change with age and sex — a child with fever
                is triaged differently from an adult.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {BODY_MODELS.map((m) => {
                  const Icon = modelIcon[m.id];
                  const active = model === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => { setModel(m.id); setPicked([]); setActiveRegions([]); setSecondary([]); }}
                      aria-pressed={active}
                      className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-sahaay-deep bg-sahaay-surface shadow-sm ring-1 ring-sahaay-deep/20'
                          : 'border-sahaay-deep/12 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <MiniBody model={m.id} />
                      <div>
                        <span className={`flex items-center gap-1.5 text-sm font-bold ${active ? 'text-sahaay-deep' : 'text-ink-800 dark:text-slate-200'}`}>
                          <Icon size={14} /> {m.label}
                        </span>
                        <p className="mt-0.5 text-[11px] text-ink-400">{m.hint}</p>
                        {active && <p className="mt-1 text-[11px] font-semibold text-sahaay-deep">Selected</p>}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-sahaay-deep/10 bg-sahaay-surface p-3 text-[11px] text-ink-600">
                <span className="flex items-center gap-1.5 font-semibold"><Info size={12} /> If this looks like an emergency</span>
                <p className="mt-1">
                  Do not wait for this tool — call <strong>108</strong> (ambulance) or <strong>112</strong> straight away for
                  chest pain, difficulty breathing, unconsciousness, fits, severe bleeding or a very sick baby.
                </p>
              </div>
            </div>
            <div className="glass-card p-4">{NavButtons}</div>
          </motion.div>
        )}
        {/* ---------- STEP 2 · where & what ---------- */}
        {step === 1 && (
          <motion.div key="where" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-[minmax(300px,380px)_1fr]">
              {/* body map */}
              <div className="glass-card-elevated p-4 lg:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-ink-900 dark:text-slate-100">Where is the problem?</h2>
                  <span className="text-[11px] font-semibold text-ink-400">
                    {activeRegions.length ? `${activeRegions.length} area${activeRegions.length > 1 ? 's' : ''}` : 'tap the body'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-500">{BODY_MODELS.find((m) => m.id === model)?.label} · front and back views</p>
                <div className="mt-3">
                  <BodyMap
                    model={model}
                    side={side}
                    selectedRegions={activeRegions}
                    onSelectRegion={toggleRegion}
                    onToggleSide={() => setSide((s) => (s === 'front' ? 'back' : 'front'))}
                    onSelectSide={setSide}
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-sahaay-deep/8 pt-3">
                  <button
                    onClick={() => { setActiveRegions([]); setShowAll(false); }}
                    className="rounded-lg border border-sahaay-deep/12 px-2.5 py-1.5 text-[11px] font-semibold text-ink-500 hover:bg-white"
                  >
                    Clear areas
                  </button>
                  <button
                    onClick={() => setShowAll((v) => !v)}
                    className="rounded-lg border border-sahaay-deep/12 px-2.5 py-1.5 text-[11px] font-semibold text-ink-500 hover:bg-white"
                  >
                    {showAll ? 'Show common only' : 'Show every symptom'}
                  </button>
                </div>
              </div>

              {/* symptom list */}
              <div className="glass-card-elevated p-4 lg:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-ink-900 dark:text-slate-100">Pick your symptoms</h2>
                  <span className="rounded-full bg-sahaay-deep/8 px-2.5 py-1 text-[11px] font-semibold text-sahaay-deep">
                    {picked.length} selected
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-500">You can add more than one — tick everything you have right now.</p>

                <div className="relative mt-3">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search a symptom — headache, cough, burning urine…"
                    className="sahaay-input pl-9"
                  />
                </div>

                {activeRegions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeRegions.map((r) => (
                      <span key={r} className="flex items-center gap-1 rounded-full bg-sahaay-surface px-2.5 py-1 text-[11px] font-medium text-ink-600">
                        {regionById(r)?.caption}
                        <button onClick={() => toggleRegion(r)} aria-label={`Remove ${regionById(r)?.caption}`}>
                          <Trash2 size={11} className="text-ink-400 hover:text-rose-500" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                {/* symptom list */}
                <div className="mt-4 max-h-[430px] space-y-2 overflow-y-auto pr-1">
                  {list.map((s) => {
                    const isPicked = picked.some((p) => p.id === s.id);
                    const flagCount = s.flags.length;
                    return (
                      <button
                        key={s.id}
                        onClick={() => toggleSymptom(s)}
                        aria-pressed={isPicked}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                          isPicked ? 'border-sahaay-deep/40 bg-sahaay-surface' : 'border-sahaay-deep/10 bg-white/60 hover:bg-white'
                        }`}
                      >
                        <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          isPicked ? 'border-sahaay-deep bg-sahaay-deep text-white' : 'border-ink-300'
                        }`}>
                          {isPicked && <Check size={11} />}
                        </span>
                        <span className="flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-ink-800 dark:text-slate-200">{s.label}</span>
                            {s.common && <span className="rounded bg-vital-oxy/12 px-1.5 py-0.5 text-[9px] font-bold uppercase text-vital-oxy-ink">common</span>}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-ink-400">
                            {regionById(s.region)?.caption} · {s.audience === 'peds' ? 'children' : s.audience === 'adult' ? 'adults' : 'all ages'}
                          </span>
                        </span>
                        {flagCount > 0 && (
                          <span className="flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600"
                            title={`${flagCount} warning signs are checked for this symptom`}>
                            <AlertTriangle size={10} /> {flagCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {list.length === 0 && (
                    <div className="rounded-xl border border-dashed border-sahaay-deep/15 p-6 text-center">
                      <p className="text-sm font-semibold text-ink-600">No symptom matches “{query}”</p>
                      <p className="mt-1 text-xs text-ink-400">Try another word, or browse by body area instead.</p>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-[11px] text-ink-400">
                  Showing {list.length} symptom{list.length === 1 ? '' : 's'}
                  {activeRegions.length ? ` for ${activeRegions.map((r) => regionById(r)?.caption).join(', ')}` : ''}
                  {query.trim() ? ` matching “${query}”` : ''}
                </p>
              </div>
            </div>

            {/* selection tray */}
            {picked.length > 0 && (
              <div className="glass-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink-900 dark:text-slate-100">
                    Your symptom list ({picked.length})
                  </h3>
                  <button onClick={() => setPicked([])} className="text-[11px] font-semibold text-ink-400 hover:text-rose-500">
                    Clear all
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedSymptoms.map((s) => (
                    <span key={s.id} className="flex items-center gap-2 rounded-full border border-sahaay-deep/15 bg-white/70 px-3 py-1.5 text-xs font-semibold text-ink-700">
                      {s.label}
                      <button onClick={() => toggleSymptom(s)} aria-label={`Remove ${s.label}`}>
                        <Trash2 size={12} className="text-ink-400 hover:text-rose-500" />
                      </button>
                    </span>
                  ))}
                </div>
                <p className="mt-3 flex items-start gap-1.5 text-[11px] text-ink-400">
                  <Info size={12} className="mt-0.5 shrink-0" />
                  Urgency and the likely conditions are calculated from all of these together — two or three symptoms
                  often change the answer completely.
                </p>
              </div>
            )}
            <div className="glass-card p-4">{NavButtons}</div>
          </motion.div>
        )}
        {/* ---------- STEP 3 · details ---------- */}
        {step === 2 && (
          <motion.div key="details" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
            <div className="glass-card p-3.5 text-[11px] text-ink-500">
              Answer for each symptom — duration and severity change the triage level, and ticking a warning sign
              overrides everything else. Skip anything that does not apply.
            </div>

            {picked.map((p) => {
              const symptom = symptomById(p.id);
              if (!symptom) return null;
              const own = symptom.flags
                .map((id) => RED_FLAGS.find((f) => f.id === id))
                .filter((f): f is RedFlag => Boolean(f));
              const extras = universalFlags.filter((u) => !own.some((o) => o.id === u.id));
              const all = [...own, ...extras];
              return (
                <div key={p.id} className="glass-card-elevated p-4 lg:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-ink-900 dark:text-slate-100">{symptom.label}</h3>
                      <p className="text-[11px] text-ink-400">{regionById(symptom.region)?.caption}</p>
                    </div>
                    <button onClick={() => toggleSymptom(symptom)} className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-400 hover:text-rose-500">
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {/* duration */}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">How long?</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {DURATION_OPTIONS.map((opt) => (
                          <button
                            key={opt.days}
                            onClick={() => patch(p.id, { durationDays: opt.days })}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                              p.durationDays === opt.days
                                ? 'border-sahaay-deep bg-sahaay-deep text-white'
                                : 'border-sahaay-deep/12 bg-white/60 text-ink-600 hover:bg-white'
                            }`}
                          >{opt.label}</button>
                        ))}
                      </div>
                    </div>

                    {/* severity */}
                    <div>
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">How bad is it?</p>
                        <span className={`text-xs font-bold ${severityColor(p.severity)}`}>{p.severity}/10</span>
                      </div>
                      <input
                        type="range" min={1} max={10} step={1} value={p.severity}
                        onChange={(e) => patch(p.id, { severity: Number(e.target.value) })}
                        aria-label={`Severity for ${symptom.label}`}
                        className="mt-3 w-full accent-sahaay-deep"
                      />
                      <div className="flex justify-between text-[10px] text-ink-400">
                        <span>Mild</span><span>Uncomfortable</span><span>Worst ever</span>
                      </div>
                    </div>
                  </div>
                  {/* warning-sign checklist for this symptom */}
                  {all.length > 0 && (
                    <div className="mt-4 border-t border-sahaay-deep/8 pt-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">
                        Do any of these apply? (tick everything that is true)
                      </p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {all.map((f) => {
                          const on = p.flags.includes(f.id);
                          const t = tierById(f.tier);
                          return (
                            <button
                              key={f.id}
                              onClick={() => toggleFlag(p.id, f.id)}
                              aria-pressed={on}
                              className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                                on ? 'border-rose-300 bg-rose-50/70' : 'border-sahaay-deep/10 bg-white/60 hover:bg-white'
                              }`}
                            >
                              <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                on ? 'border-rose-500 bg-rose-500 text-white' : 'border-ink-300'
                              }`}>
                                {on && <Check size={11} />}
                              </span>
                              <span>
                                <span className="block text-[11px] font-medium text-ink-700 dark:text-slate-200">{f.text}</span>
                                <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${t.bg} ${t.text}`}>
                                  {t.short}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* personal situation — asked once for the whole assessment */}
            <div className="glass-card-elevated p-4 lg:p-5">
              <h3 className="text-sm font-bold text-ink-900 dark:text-slate-100">Anything else we should know?</h3>
              <p className="mt-1 text-xs text-ink-500">These change how the symptoms are read — tick any that apply.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SECONDARY_QUESTIONS
                  .filter((q) => (q.id === 'pregnant' ? model === 'female' : q.id === 'infant' ? model === 'child' : true))
                  .map((q) => {
                    const on = secondary.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        onClick={() => setSecondary((prev) => (prev.includes(q.id) ? prev.filter((x) => x !== q.id) : [...prev, q.id]))}
                        aria-pressed={on}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          on ? 'border-sahaay-deep bg-sahaay-surface text-sahaay-deep' : 'border-sahaay-deep/12 bg-white/60 text-ink-600 hover:bg-white'
                        }`}
                      >
                        <span className={`flex h-4 w-4 items-center justify-center rounded border ${on ? 'border-sahaay-deep bg-sahaay-deep text-white' : 'border-ink-300'}`}>
                          {on && <Check size={11} />}
                        </span>
                        {q.label}
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="glass-card p-4">{NavButtons}</div>
          </motion.div>
        )}

        {/* ---------- STEP 4 · result ---------- */}
        {step === 3 && (
          <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <SymptomResults
              assessment={assessment}
              selected={picked}
              secondary={secondary}
              model={model}
              onRestart={reset}
              onEdit={() => setStep(1)}
              onNavigate={onNavigate}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
