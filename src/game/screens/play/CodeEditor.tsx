import React, { useState } from 'react';

/** Just enough Java highlighting for ten-line snippets, in the colours every editor ships with. */
const TOKEN =
  /(\/\*\*?.*?\*\/|\/\/.*$)|("(?:[^"\\]|\\.)*")|(@\w+)|\b(public|private|protected|static|final|class|void|boolean|int|double|long|return|if|else|for|while|try|catch|new|throws|null|true|false|synchronized|this)\b|\b(\d[\d_.]*)\b|\b([A-Z]\w*)\b|\b([a-z]\w*)(?=\()/g;
const COLORS = ['#6a9955', '#ce9178', '#dcdcaa', '#569cd6', '#b5cea8', '#4ec9b0', '#dcdcaa'];

const highlight = (text: string): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    out.push(
      <span key={m.index} style={{ color: COLORS[m.slice(1).findIndex((g) => g !== undefined)] }}>
        {m[0]}
      </span>,
    );
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
};

const Line: React.FC<{ text: string }> = ({ text }) => {
  const indent = text.length - text.trimStart().length;
  return (
    <span className="ops-ct">
      {indent > 0 && <span className="ind" style={{ width: `${indent}ch` }} />}
      <span className="txt">{text.trim() ? highlight(text.trimStart()) : ' '}</span>
    </span>
  );
};

export interface CodeEditorProps {
  file: string;
  /** Shown in the breadcrumb, e.g. the package. */
  path?: string;
  project: string;
  branch?: string;
  code: string[];
  /** Other files in the explorer (wide screens only). */
  files?: string[];
  /** Tapping lines looks for this one. Without it the editor is read-only. */
  bug?: number;
  /** Called once, with the number of wrong taps before it. */
  onFound?: (misses: number) => void;
  onMiss?: (line: number) => void;
  /** Lines to mark as changed. */
  changed?: number[];
  /** Line to underline in red. */
  flagged?: number;
  /** Bottom-left status text. */
  status?: string;
  /** A panel docked at the bottom, such as the terminal. */
  children?: React.ReactNode;
}

/** An editor window: tabs, explorer, gutter, status bar. Tap a line to accuse it. */
export const CodeEditor: React.FC<CodeEditorProps> = ({ file, path, project, branch = 'main', code, files, bug, onFound, onMiss, changed = [], flagged, status, children }) => {
  const [wrong, setWrong] = useState<number[]>([]);
  const [hit, setHit] = useState(false);
  const live = bug !== undefined && !hit;

  const tap = (i: number) => {
    if (!live || wrong.includes(i)) return;
    if (i === bug) {
      setHit(true);
      onFound?.(wrong.length);
    } else {
      setWrong([...wrong, i]);
      onMiss?.(i);
    }
  };

  const problems = !changed.length && (flagged !== undefined || hit) ? 1 : 0;
  return (
    <div className="vsc">
      <div className="vsc-title">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="min-w-0 flex-1 truncate text-center">
          {file} — {project}
        </span>
      </div>
      <div className="flex">
        {files && (
          <aside className="vsc-explorer hidden md:block" aria-hidden>
            <div className="px-3 py-2 text-[10.5px] tracking-wider text-[#9d9d9d] uppercase">Explorer</div>
            <div className="px-3 pb-1 text-[11px] font-bold text-[#cccccc] uppercase">⌄ {project}</div>
            {files.map((f) => (
              <div key={f} className={`truncate py-[3px] pr-2 pl-6 text-[12px] ${f === file ? 'bg-[#37373d] text-white' : 'text-[#bdbdbd]'}`}>
                {f}
              </div>
            ))}
          </aside>
        )}
        <div className="min-w-0 flex-1">
          <div className="vsc-tabs">
            <span className="vsc-tab">
              <span className="font-bold text-[#cc6d2e]">J</span> <span className="truncate">{file}</span>
              <span className="text-[#9d9d9d]">{changed.length ? '●' : '×'}</span>
            </span>
          </div>
          {path && <div className="truncate px-3 py-1 text-[11px] text-[#9d9d9d]">{path.split('.').join(' › ')} › {file}</div>}
          <div className="ops-code pb-3">
            {code.map((text, i) => {
              const state = hit && i === bug ? 'found' : wrong.includes(i) ? 'cleared' : changed.includes(i) ? 'changed' : flagged === i ? 'flagged' : undefined;
              const inner = (
                <>
                  <span className="ln">{i + 1}</span>
                  <Line text={text} />
                </>
              );
              return live && text.trim() ? (
                <button key={i} className="vsc-line" data-state={state} onClick={() => tap(i)} disabled={wrong.includes(i)} aria-label={`Line ${i + 1}: ${text.trim()}`}>
                  {inner}
                </button>
              ) : (
                <div key={i} className="vsc-line" data-state={state}>
                  {inner}
                </div>
              );
            })}
          </div>
          {children}
        </div>
      </div>
      <div className="vsc-status">
        <span className="min-w-0 truncate">⎇ {branch}</span>
        <span className="shrink-0">✕ {problems} ⚠ 0</span>
        <span className="ml-auto shrink-0">{status ?? 'Java'}</span>
      </div>
    </div>
  );
};
