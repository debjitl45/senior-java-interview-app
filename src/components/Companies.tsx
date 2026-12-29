import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, ListFilter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_KINDS, COMPANY_PREP, KIND_ACCENT, companyPlanIds, companyQuestionIds, getCompanyPrep, type CompanyPrep } from '../data/companies';
import { CATEGORIES, getCategoryById, getQuestionById, type Question } from '../data/questions';
import { byDifficulty } from '../data/sequence';
import { AnanyaCard } from './ananya/AnanyaCard';
import { BriefAnswer } from './BriefAnswer';
import { DifficultyTag, Progress, Prose, SectionHeader, Tappable, celebrate } from './ui';

const NOTE = 'Based on what candidates commonly report online. Rounds differ by team, level and year. This app isn’t connected with any of these companies.';

const useProgress = () => {
  const { isCompleted } = useApp();
  return (c: CompanyPrep) => {
    const ids = [...companyPlanIds(c.id)];
    return { done: ids.filter(isCompleted).length, total: ids.length };
  };
};

/** One company, as a card: what its rounds lean on and how far you are. */
export const CompanyCard: React.FC<{ company: CompanyPrep; onOpen: () => void; className?: string }> = ({ company: c, onOpen, className = '' }) => {
  const { done, total } = useProgress()(c);
  return (
    <Tappable data-accent={KIND_ACCENT[c.kind]} onClick={onOpen} className={`card card-hover flex flex-col p-4 text-left ${className}`}>
      <span className="flex w-full items-start justify-between gap-2">
        <span className="font-display text-[19px] leading-tight font-bold text-white">{c.name}</span>
        <span className="mt-0.5 shrink-0 text-[11px] font-bold text-[var(--a)] tabular">
          {done}/{total}
        </span>
      </span>
      <span className="mt-1.5 mb-3 block flex-1 text-[12px] leading-relaxed text-[var(--muted)]">{c.leans}</span>
      <Progress value={total ? done / total : 0} height={4} />
    </Tappable>
  );
};

/** A question in a plan: its title, and everything else one tap away. */
const Row: React.FC<{ q: Question; n?: number }> = ({ q, n }) => {
  const { isCompleted, isSaved, toggleCompleteQuestion, toggleSaveQuestion } = useApp();
  const [open, setOpen] = useState(false);
  const cat = getCategoryById(q.categoryId);
  const done = isCompleted(q.id);
  const saved = isSaved(q.id);
  return (
    <li data-accent={cat?.accent} className="card overflow-hidden">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 p-3.5 text-left">
        <span className={`font-display grid h-6 w-6 shrink-0 place-items-center text-[14px] font-bold tabular ${done ? 'text-emerald-300' : 'text-[var(--a)]'}`}>
          {done ? <Check className="h-4 w-4" aria-label="Mastered" /> : (n ?? cat?.emoji)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] leading-snug font-semibold text-white">{q.title}</span>
          {n !== undefined && <span className="mt-0.5 block text-[11px] text-[var(--dim)]">{cat?.shortName}</span>}
        </span>
        {saved && <Bookmark className="h-3.5 w-3.5 shrink-0 fill-amber-300 text-amber-300" aria-label="Bookmarked" />}
        <DifficultyTag difficulty={q.difficulty} compact />
        <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--dim)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-white/[0.07] p-4">
          <p className="border-l-2 border-white/10 pl-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
            <Prose>{q.scenario}</Prose>
          </p>
          <p className="text-[14.5px] leading-relaxed font-semibold text-white">
            <Prose>{q.question}</Prose>
          </p>
          <BriefAnswer question={q} deepDive />
          <div className="flex flex-wrap gap-2">
            <Tappable
              onClick={() => {
                if (toggleCompleteQuestion(q.id)) celebrate('small');
              }}
              aria-pressed={done}
              className={`flex items-center gap-1.5 border px-3 py-2 text-[12px] font-bold ${done ? 'border-emerald-400/40 bg-emerald-400/12 text-emerald-300' : 'border-white/10 bg-white/[0.04] text-[var(--muted)] hover:text-white'}`}
            >
              <Check className="h-4 w-4" /> {done ? 'Mastered' : 'Mark mastered'}
            </Tappable>
            <Tappable
              onClick={() => toggleSaveQuestion(q.id)}
              aria-pressed={saved}
              className={`flex items-center gap-1.5 border px-3 py-2 text-[12px] font-bold ${saved ? 'border-amber-400/40 bg-amber-400/12 text-amber-300' : 'border-white/10 bg-white/[0.04] text-[var(--muted)] hover:text-white'}`}
            >
              <Bookmark className={`h-4 w-4 ${saved ? 'fill-amber-300' : ''}`} /> {saved ? 'Bookmarked' : 'Bookmark'}
            </Tappable>
          </div>
        </div>
      )}
    </li>
  );
};

interface Group {
  cat: (typeof CATEGORIES)[number];
  questions: Question[];
}

/** Sorts questions into their domains, the biggest first, gentlest question on top. */
const byDomain = (ids: string[]): Group[] => {
  const questions = ids.map((id) => getQuestionById(id)!);
  return CATEGORIES.map((cat) => ({ cat, questions: questions.filter((q) => q.categoryId === cat.id).sort(byDifficulty) }))
    .filter((g) => g.questions.length)
    .sort((a, b) => b.questions.length - a.questions.length);
};

/** Domains that fold open, one at a time. */
const Groups: React.FC<{ groups: Group[] }> = ({ groups }) => {
  const { isCompleted } = useApp();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      {groups.map(({ cat, questions }) => {
        const open = openGroup === cat.id;
        return (
          <div key={cat.id} data-accent={cat.accent}>
            <button onClick={() => setOpenGroup(open ? null : cat.id)} aria-expanded={open} className="card card-hover flex w-full items-center gap-3 p-3.5 text-left">
              <span aria-hidden>{cat.emoji}</span>
              <span className="min-w-0 flex-1 text-[14px] font-semibold text-white">{cat.name}</span>
              <span className="text-[12px] font-bold text-[var(--a)] tabular">
                {questions.filter((q) => isCompleted(q.id)).length}/{questions.length}
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--dim)] transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
              <ul className="mt-2 space-y-2 border-l-2 border-[var(--a-line)] pl-3">
                {questions.map((q) => (
                  <Row key={q.id} q={q} />
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
};

interface Props {
  /** The company whose page is open, or null for the list. */
  company: string | null;
  onCompany: (id: string | null) => void;
  /** Shows a company’s questions in the library. */
  onLibrary: (id: string) => void;
  onAnanya: (id: string) => void;
  onSheets: () => void;
}

const Plan: React.FC<Props & { company: string }> = ({ company, onCompany, onLibrary, onAnanya, onSheets }) => {
  const c = getCompanyPrep(company)!;

  const first = useMemo(() => c.first.map((id) => getQuestionById(id)!), [c]);
  const [rest, extra] = useMemo(() => {
    const plan = companyPlanIds(c.id);
    return [byDomain([...plan].filter((id) => !c.first.includes(id))), byDomain([...companyQuestionIds(c.id)].filter((id) => !plan.has(id)))];
  }, [c]);
  const { done, total } = useProgress()(c);

  return (
    <div data-accent={KIND_ACCENT[c.kind]} className="space-y-7">
      <header>
        <button onClick={() => onCompany(null)} className="-ml-1 flex items-center gap-1.5 p-1 text-[12.5px] font-bold text-[var(--muted)] hover:text-white">
          <ArrowLeft className="h-4 w-4" /> All companies
        </button>
        <h2 className="mt-2 text-3xl font-bold text-white md:text-4xl">{c.name}</h2>
        <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-[var(--muted)]">{c.leans}.</p>
        <div className="mt-4 max-w-md">
          <div className="mb-1.5 flex justify-between text-[12px] font-semibold text-[var(--muted)] tabular">
            <span>Your plan</span>
            <span>
              {done} of {total} mastered
            </span>
          </div>
          <Progress value={total ? done / total : 0} height={6} />
        </div>
      </header>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="card p-4 md:p-5">
          <h3 className="ui-section-title font-display text-sm font-bold text-white">How the rounds usually go</h3>
          <ol className="mt-3 space-y-2">
            {c.loop.map((r, i) => (
              <li key={r} className="flex gap-3 text-[13px] leading-relaxed text-white/85">
                <span className="font-display w-4 shrink-0 font-bold text-[var(--a)] tabular">{i + 1}</span>
                {r}
              </li>
            ))}
          </ol>
        </div>
        <div className="card flex flex-col p-4 md:p-5">
          <h3 className="ui-section-title font-display text-sm font-bold text-white">What is different here</h3>
          <p className="mt-3 text-[13px] leading-relaxed text-white/85">{c.tip}</p>
          <h3 className="ui-section-title font-display mt-5 text-sm font-bold text-white">DSA to practise</h3>
          <p className="mt-2 flex-1 text-[13px] leading-relaxed text-white/85">{c.dsa}.</p>
          <button onClick={onSheets} className="mt-3 flex items-center gap-1.5 self-start text-[12.5px] font-bold text-[var(--a)] hover:text-white">
            Open the DSA sheets <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      <AnanyaCard company={c.name.length > 20 ? 'Services' : c.name} onOpen={() => onAnanya(c.id)} />

      <section>
        <SectionHeader title="Do these first" hint="Closest to what candidates report being asked" />
        <ol className="space-y-2">
          {first.map((q, i) => (
            <Row key={q.id} q={q} n={i + 1} />
          ))}
        </ol>
      </section>

      <section>
        <SectionHeader
          title="Then the rest of the plan"
          hint="By what the rounds lean on"
          action={
            <Tappable onClick={() => onLibrary(c.id)} className="flex shrink-0 items-center gap-1.5 text-[12px] font-bold text-[var(--muted)] hover:text-white">
              <ListFilter className="h-3.5 w-3.5" /> Open in library
            </Tappable>
          }
        />
        <Groups groups={rest} />
      </section>

      <section>
        <SectionHeader title="If you have more time" hint="On topic, but the plan comes first" />
        <Groups groups={extra} />
      </section>

      <p className="max-w-2xl text-[11.5px] leading-relaxed text-[var(--dim)]">{NOTE}</p>
    </div>
  );
};

/** Prep by company: the list, and a study plan for each. */
export const Companies: React.FC<Props> = (props) => {
  const { company, onCompany } = props;
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.closest('main')?.scrollTo({ top: 0 });
  }, [company]);

  return (
    <div ref={root} key={company ?? 'all'} className="fade-in mx-auto max-w-5xl p-4 pb-10 md:p-7">
      {company && getCompanyPrep(company) ? (
        <Plan key={company} {...props} company={company} />
      ) : (
        <div className="space-y-7">
          <header>
            <div className="eyebrow">Training · By company</div>
            <h2 className="mt-1 text-3xl font-bold text-white md:text-4xl">Who are you interviewing with?</h2>
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[var(--muted)] md:text-sm">
              Each company gets its usual rounds, the questions to do first and a mock with Ananya. {NOTE}
            </p>
          </header>
          {COMPANY_KINDS.map((kind) => (
            <section key={kind}>
              <SectionHeader title={kind} />
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {COMPANY_PREP.filter((c) => c.kind === kind).map((c) => (
                  <CompanyCard key={c.id} company={c} onOpen={() => onCompany(c.id)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
