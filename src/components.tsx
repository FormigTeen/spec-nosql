import { useSyncExternalStore, type ReactNode } from 'react';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function subscribeToMotionPreference(update: () => void) {
  reducedMotion.addEventListener('change', update);
  return () => reducedMotion.removeEventListener('change', update);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeToMotionPreference, () => reducedMotion.matches);
}

export function SlideFrame({ section, title, intro, children }: {
  section: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main className="slide-frame">
      <div className="slide-inner">
        <div className="slide-heading">
          <p className="eyebrow">{section}</p>
          <h1>{title}</h1>
          <p className="slide-intro">{intro}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `reveal ${className}` : 'reveal'}>{children}</div>;
}

export function ChoiceBar<T extends string>({
  label, value, choices, onChange,
}: {
  label: string;
  value: T;
  choices: ReadonlyArray<{ id: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="choice-bar" role="group" aria-label={label}>
      {choices.map((choice) => (
        <button
          type="button"
          key={choice.id}
          aria-pressed={choice.id === value}
          onClick={() => onChange(choice.id)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
