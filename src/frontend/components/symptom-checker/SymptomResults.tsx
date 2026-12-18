import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle, BadgeCheck, ChevronDown, ClipboardCopy, Flame, HeartPulse, MapPin,
  PhoneCall, RotateCcw, ShieldAlert, Sparkles, Stethoscope, Info,
} from 'lucide-react';
import { DISCLAIMER, SECONDARY_QUESTIONS, tierById } from '../../../mock-data/symptomCheckerTriage';
import { symptomById } from '../../../mock-data/symptomCheckerSymptoms';
import type { Assessment, SelectedSymptom } from '../../utils/symptomTriage';
import { useToast } from '../ui/Toast';

interface SymptomResultsProps {
  assessment: Assessment;
  selected: SelectedSymptom[];
  secondary: string[];
  model: 'male' | 'female' | 'child';
  onRestart: () => void;
  onEdit: () => void;
  onNavigate: (route: string) => void;
}

const modelLabel: Record<string, string> = { male: 'Man', female: 'Woman', child: 'Child' };

export function SymptomResults({ assessment, selected, secondary, model, onRestart, onEdit, onNavigate }: SymptomResultsProps) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'advice' | 'watch' | 'help'>('advice');
  const [openGuide, setOpenGuide] = useState<string | null>(assessment.firstAid[0]?.id ?? null);
  const { tier } = assessment;

  const copySummary = async () => {
    const lines = [
      'SAHAAY symptom check summary',
      `Person: ${modelLabel[model]}`,
      `Symptoms: ${selected.map((s) => `${symptomById(s.id)?.label} (${s.durationDays} day(s), severity ${s.severity}/10)`).join('; ')}`,
      `Triage: ${tier.label}`,
      `Likely: ${assessment.conditions.map((c) => `${c.name} ${c.score}%`).join(', ') || 'not enough information'}`,
      `First aid: ${assessment.firstAid.map((f) => f.title).join('; ') || 'none required'}`,
      DISCLAIMER,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Summary copied — paste it in a message to your doctor');
    } catch {
      showToast('Could not access the clipboard on this device');
    }
  };

  return (
    <div className="space-y-5">
      {/* ---- Urgency banner ---- */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl border p-5 ${tier.bg} ${tier.border}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tier.bar} text-white`}>
            {tier.level >= 90 ? <ShieldAlert size={24} /> : tier.level >= 65 ? <AlertTriangle size={24} /> : <BadgeCheck size={24} />}
          </div>
          <div className="flex-1">
            <p className={`text-[11px] font-bold uppercase tracking-[0.14em] ${tier.text}`}>
              Urgency level · {tier.timeframe}
            </p>
            <h2 className={`mt-1 font-display text-xl font-bold ${tier.text}`}>{tier.label}</h2>
            <p className="mt-1.5 text-sm text-ink-700 dark:text-slate-200">{tier.action}</p>

            {/* urgency ladder */}
            <div className="mt-3 flex gap-1">
              {[10, 65, 90, 95, 100].map((lvl) => (
                <span key={lvl} className={`h-1.5 flex-1 rounded-full ${tier.level >= lvl ? tier.bar : 'bg-black/10'}`} />
              ))}
            </div>

            {assessment.reasons.length > 0 && (
              <ul className="mt-3 space-y-1">
                {assessment.reasons.map((r) => (
                  <li key={r} className="flex gap-2 text-xs text-ink-600 dark:text-slate-300">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${tier.bar}`} />{r}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {tier.level >= 90 && (
            <a href="tel:108" className="sahaay-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
              <PhoneCall size={16} /> Call 108 / 112 now
            </a>
          )}
          <button onClick={() => onNavigate('/patient/appointments')} className="sahaay-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
            <Stethoscope size={16} /> Book a consultation
          </button>
          <button onClick={() => onNavigate('/patient/facilities')}
            className="flex items-center gap-2 rounded-xl border border-sahaay-deep/15 bg-white/80 px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-white">
            <MapPin size={16} /> Find nearest facility
          </button>
          <button onClick={copySummary}
            className="flex items-center gap-2 rounded-xl border border-sahaay-deep/15 bg-white/80 px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-white">
            <ClipboardCopy size={16} /> Copy summary
          </button>
        </div>
      </motion.div>
      {/* ---- AI narrative + what was reported ---- */}
      <div className="grid gap-5 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="lg:col-span-2 glass-card-elevated p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900 dark:text-slate-100">
            <Sparkles size={16} className="text-vital-nerve" /> AI assessment
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-slate-300">{assessment.summary}</p>
          {assessment.redFlags.length > 0 && (
            <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50/70 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Warning signs you confirmed</p>
              <ul className="mt-1.5 space-y-1">
                {assessment.redFlags.map((f) => (
                  <li key={f.id} className="flex gap-2 text-xs text-rose-800">
                    <AlertTriangle size={12} className="mt-0.5 shrink-0" />{f.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
          <h3 className="text-sm font-bold text-ink-900 dark:text-slate-100">What you reported</h3>
          <ul className="mt-3 space-y-2">
            {selected.map((s) => {
              const symptom = symptomById(s.id);
              if (!symptom) return null;
              return (
                <li key={s.id} className="rounded-xl border border-sahaay-deep/10 bg-white/60 dark:bg-slate-800/50 p-2.5">
                  <p className="text-xs font-semibold text-ink-800 dark:text-slate-200">{symptom.label}</p>
                  <p className="text-[11px] text-ink-400">
                    {s.durationDays === 0 ? 'Started today' : `${s.durationDays} day${s.durationDays > 1 ? 's' : ''}`} · severity {s.severity}/10
                    {s.flags.length > 0 && ` · ${s.flags.length} warning sign${s.flags.length > 1 ? 's' : ''}`}
                  </p>
                </li>
              );
            })}
          </ul>
          {secondary.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SECONDARY_QUESTIONS.filter((q) => secondary.includes(q.id)).map((q) => (
                <span key={q.id} className="rounded-full bg-vital-sun/12 px-2.5 py-1 text-[11px] font-semibold text-vital-sun-ink">
                  {q.label}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center gap-2">
            <button onClick={onEdit} className="text-xs font-semibold text-sahaay-deep hover:underline">Edit symptoms</button>
            <button onClick={onRestart} className="ml-auto flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-700">
              <RotateCcw size={12} /> Start over
            </button>
          </div>
        </motion.div>
      </div>

      {/* ---- First aid ---- */}
      {assessment.firstAid.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-2xl border border-rose-200/70 bg-white/70 dark:bg-slate-800/50 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900 dark:text-slate-100">
            <HeartPulse size={16} className="text-vital-pulse" /> Do this now — first aid
          </h3>
          <p className="mt-1 text-xs text-ink-500">Follow these steps while you arrange care. They match the warning signs you confirmed.</p>
          <div className="mt-3 space-y-2">
            {assessment.firstAid.map((guide) => {
              const open = openGuide === guide.id;
              return (
                <div key={guide.id} className="overflow-hidden rounded-xl border border-sahaay-deep/10">
                  <button
                    onClick={() => setOpenGuide(open ? null : guide.id)}
                    className="flex w-full items-center justify-between gap-3 bg-white/70 dark:bg-slate-800/60 px-3.5 py-2.5 text-left"
                  >
                    <span className="flex items-center gap-2 text-xs font-bold text-ink-800 dark:text-slate-200">
                      <Flame size={13} className="text-vital-pulse" />{guide.title}
                    </span>
                    <ChevronDown size={14} className={`shrink-0 text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <ol className="space-y-2 border-t border-sahaay-deep/8 bg-white/40 dark:bg-slate-900/40 px-4 py-3">
                      {guide.steps.map((step, i) => (
                        <li key={step} className="flex gap-2.5 text-xs text-ink-600 dark:text-slate-300">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sahaay-deep/10 text-[10px] font-bold text-sahaay-deep">{i + 1}</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
      {/* ---- Likely conditions ---- */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card-elevated p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900 dark:text-slate-100">
            <Stethoscope size={16} className="text-sahaay-deep" /> Possible conditions from all your symptoms
          </h3>
          {assessment.specialist && (
            <span className="rounded-full bg-sahaay-deep/8 px-3 py-1 text-[11px] font-semibold text-sahaay-deep">
              Suggested specialist: {assessment.specialist}
            </span>
          )}
        </div>

        {assessment.conditions.length === 0 ? (
          <p className="mt-3 text-sm text-ink-500">Not enough information to suggest a pattern yet — add one more symptom or answer the questions in the details step.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {assessment.conditions.map((c, i) => (
              <div key={c.name}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-semibold text-ink-800 dark:text-slate-200">
                    {i === 0 && <span className="mr-1.5 rounded bg-sahaay-deep/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sahaay-deep">best fit</span>}
                    {c.name}
                    <span className="ml-2 font-mono text-[10px] text-ink-400">ICD-10 {c.icd10}</span>
                  </p>
                  <span className="shrink-0 text-xs font-bold text-ink-600 dark:text-slate-300">{c.score}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${c.score}%` }} transition={{ duration: 0.6, delay: 0.05 * i }}
                    className="h-full rounded-full bg-sahaay-deep" />
                </div>
                <p className="mt-1 text-[11px] text-ink-400">
                  Matched on: {c.factors.join(', ')} · usually seen by {c.specialist}
                </p>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 flex gap-2 rounded-xl bg-sahaay-surface px-3 py-2 text-[11px] text-ink-500">
          <Info size={13} className="mt-0.5 shrink-0" />
          These percentages show how much of your reported picture each condition explains — they are not a probability of having the disease.
        </p>
      </motion.div>

      {/* ---- Care advice tabs ---- */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card-elevated p-5">
        <div className="flex flex-wrap gap-1.5">
          {([
            ['advice', `Home care (${assessment.homeCare.length})`],
            ['watch', `Watch for (${assessment.watchFor.length})`],
            ['help', 'When to get help'],
          ] as const).map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === id ? 'bg-sahaay-deep text-white' : 'bg-white/60 text-ink-600 hover:bg-white border border-sahaay-deep/10'
              }`}>{label}</button>
          ))}
        </div>

        {tab === 'advice' && (
          <ul className="mt-4 space-y-2">
            {assessment.homeCare.map((line) => (
              <li key={line} className="flex gap-2.5 text-sm text-ink-600 dark:text-slate-300">
                <BadgeCheck size={15} className="mt-0.5 shrink-0 text-sahaay-500" />{line}
              </li>
            ))}
            {assessment.homeCare.length === 0 && <li className="text-sm text-ink-500">No specific home care for this selection.</li>}
          </ul>
        )}

        {tab === 'watch' && (
          <div className="mt-4 space-y-2">
            <p className="text-xs text-ink-500">If any of these appear, escalate straight away — they outrank everything above.</p>
            {assessment.watchFor.map((f) => (
              <div key={f.id} className="flex items-start gap-2.5 rounded-xl border border-sahaay-deep/10 bg-white/60 dark:bg-slate-800/50 p-3">
                <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-500" />
                <div>
                  <p className="text-xs font-semibold text-ink-800 dark:text-slate-200">{f.text}</p>
                  <p className="text-[11px] text-ink-400">Then: {tierById(f.tier).label}</p>
                </div>
              </div>
            ))}
            {assessment.watchFor.length === 0 && <p className="text-sm text-ink-500">No higher-level warning signs left unchecked for these symptoms.</p>}
          </div>
        )}

        {tab === 'help' && (
          <div className="mt-4 space-y-2 text-sm text-ink-600 dark:text-slate-300">
            <p className="font-semibold text-ink-800 dark:text-slate-200">{tier.label}</p>
            <p>{tier.action}</p>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li>• Emergency ambulance: <strong>108</strong> · National emergency: <strong>112</strong></li>
              <li>• Mental health support (free, 24×7): <strong>Tele-MANAS 14416</strong></li>
              <li>• Health helpline: <strong>104</strong> · ASHA / ANM in your village</li>
              <li>• Re-run this check whenever a new symptom appears, and keep this summary to show the doctor.</li>
            </ul>
          </div>
        )}
      </motion.div>

      <p className="flex gap-2 rounded-xl bg-amber-50/70 border border-amber-200/70 px-3.5 py-2.5 text-[11px] text-amber-800">
        <Info size={13} className="mt-0.5 shrink-0" />{DISCLAIMER}
      </p>
    </div>
  );
}

