import React from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { COMPANY_PREP, KIND_ACCENT } from '../data/companies';
import { DSA_GROUPS, DSA_HABITS } from '../data/dsa';
import { SectionHeader, Tappable } from './ui';

/** Where to practise DSA: links to the well-known lists, and what each company leans on. */
export const DsaSheets: React.FC<{ onCompany: (id: string) => void; onTrees: () => void }> = ({ onCompany, onTrees }) => (
  <div className="fade-in mx-auto max-w-5xl space-y-8 p-4 pb-10 md:p-7" data-accent="green">
    <header>
      <div className="eyebrow">Training · DSA practice</div>
      <h2 className="mt-1 text-3xl font-bold text-white md:text-4xl">Pick one sheet and finish it</h2>
      <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[var(--muted)] md:text-sm">
        The best DSA lists are already online, so these links open them on their own sites. For the ideas behind trees, graphs and dynamic programming, use the{' '}
        <button onClick={onTrees} className="font-semibold text-[var(--a)] underline underline-offset-2 hover:text-white">
          questions in the library
        </button>
        .
      </p>
    </header>

    {DSA_GROUPS.map((g) => (
      <section key={g.title}>
        <SectionHeader title={g.title} hint={g.hint} />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {g.links.map((l) => (
            <a key={l.name} href={l.url} target="_blank" rel="noopener noreferrer" className="card card-hover group flex items-start gap-3 p-4">
              <span className="min-w-0 flex-1">
                <span className="font-display block text-[18px] leading-tight font-bold text-white">{l.name}</span>
                <span className="mt-0.5 block text-[11.5px] font-semibold text-[var(--a)]">
                  {l.by} · {l.size}
                </span>
                <span className="mt-1.5 block text-[12.5px] leading-relaxed text-[var(--muted)]">{l.use}</span>
              </span>
              <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-[var(--dim)] group-hover:text-[var(--a)]" aria-label="Opens the website" />
            </a>
          ))}
        </div>
      </section>
    ))}

    <section>
      <SectionHeader title="How to use a sheet" />
      <dl className="card divide-y divide-white/[0.07]">
        {DSA_HABITS.map(([title, body]) => (
          <div key={title} className="gap-4 p-4 sm:flex">
            <dt className="font-display w-32 shrink-0 text-[16px] font-bold text-white">{title}</dt>
            <dd className="mt-1 text-[13px] leading-relaxed text-[var(--muted)] sm:mt-0">{body}</dd>
          </div>
        ))}
      </dl>
    </section>

    <section>
      <SectionHeader title="What each company leans on" hint="As candidates report it. Tap for the full plan" />
      <ul className="card divide-y divide-white/[0.07]">
        {COMPANY_PREP.map((c) => (
          <li key={c.id} data-accent={KIND_ACCENT[c.kind]}>
            <Tappable onClick={() => onCompany(c.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03]">
              <span className="min-w-0 flex-1 sm:flex sm:gap-4">
                <span className="block shrink-0 text-[13.5px] font-bold text-white sm:w-44">{c.name}</span>
                <span className="block text-[12.5px] leading-relaxed text-[var(--muted)]">{c.dsa}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--a)]" />
            </Tappable>
          </li>
        ))}
      </ul>
    </section>
  </div>
);
