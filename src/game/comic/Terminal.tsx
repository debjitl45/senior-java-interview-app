import React from 'react';

export interface TermLine {
  text: string;
  tone?: 'cmd' | 'ok' | 'err' | 'dim' | 'claude';
}

const TONE: Record<NonNullable<TermLine['tone']>, string> = {
  cmd: 'text-[#f3ead2]',
  ok: 'text-[#8fd694]',
  err: 'text-[#ff8f87]',
  dim: 'text-[#8b93a1]',
  claude: 'text-[#e39b77]',
};

/** One line of terminal output; long lines wrap under their own text. */
export const TermText: React.FC<{ line: TermLine; children?: React.ReactNode }> = ({ line, children }) => {
  const prompt = line.tone === 'cmd' ? line.text.match(/^[$>] /)?.[0] : undefined;
  return (
    <div className={`term-line ${line.tone ? TONE[line.tone] : 'text-[#c9cfda]'}`}>
      {prompt && <span className="text-[#8fd694]">{prompt}</span>}
      {(prompt ? line.text.slice(prompt.length) : line.text) || ' '}
      {children}
    </div>
  );
};

/** A dark terminal window. The panel or page around it decides its size. */
export const TermWindow: React.FC<{ title: string; className?: string; children: React.ReactNode }> = ({ title, className = '', children }) => (
  <div className={`term-window ${className}`}>
    <div className="flex items-center gap-1.5 border-b border-white/[0.07] bg-[#191c22] px-3 py-2">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      <span className="ml-2 truncate font-mono text-[10.5px] text-[#8b93a1]">{title}</span>
    </div>
    <div className="px-3 py-2.5">{children}</div>
  </div>
);
