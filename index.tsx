import { useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { FiChevronLeft, FiChevronRight, FiMaximize, FiMinimize } from 'react-icons/fi';
import { Deck, DeckContext, Slide } from 'spectacle';
import { lessons, sections } from './src/lessons';
import './src/styles.css';

const app = document.getElementById('app')!;
const compactViewport = window.matchMedia('(max-aspect-ratio: 1/1)');
const instantTransition = { from: {}, enter: {}, leave: {} };

function subscribeToViewport(update: () => void) {
  compactViewport.addEventListener('change', update);
  return () => compactViewport.removeEventListener('change', update);
}

function SlideNavigation() {
  const { activeView, skipTo } = useContext(DeckContext);
  const index = activeView.slideIndex;
  const lesson = lessons[index] ?? lessons[0];
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  function goTo(slideIndex: number) {
    skipTo({ slideIndex, stepIndex: 0 });
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Some embedded browsers deny fullscreen requests.
    }
  }

  const number = index + 1;
  const count = lessons.length;
  const position = String(number).padStart(2, '0');

  return (
    <>
      <header className="deck-header">
        <button className="wordmark" type="button" onClick={() => goTo(0)} aria-label="Spec NoSQL, voltar à capa">
          <span className="wordmark-icon" aria-hidden="true"><i /><i /><i /></span>
          <span>spec<span className="wordmark-divider">/</span><strong>nosql</strong></span>
        </button>
        <nav className="section-nav" aria-label="Temas da apresentação">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              aria-current={lesson.section === section.id ? 'true' : undefined}
              onClick={() => goTo(lessons.findIndex((item) => item.section === section.id))}
            >
              {section.label}
            </button>
          ))}
        </nav>
        <div className="compact-nav">
          <select aria-label="Ir para um slide" value={index} onChange={(event) => goTo(Number(event.target.value))}>
            {lessons.map((item, slideIndex) => (
              <option value={slideIndex} key={item.id}>{slideIndex + 1}. {item.title}</option>
            ))}
          </select>
        </div>
      </header>

      <footer className="deck-footer">
        <div className="slide-position" role="status" aria-live="polite" aria-atomic="true">
          <span className="sr-only">Slide {number} de {count}. {lesson.title}</span>
          <span aria-hidden="true"><strong>{position}</strong> <span className="counter-divider">/</span> {count}</span>
          <span className="progress-track" aria-hidden="true">
            <span style={{ width: `${(number / count) * 100}%` }} />
          </span>
        </div>
        <div className="deck-actions">
          {document.fullscreenEnabled && (
            <button
              type="button"
              className="icon-button fullscreen"
              aria-label={fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              title={fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              onClick={() => void toggleFullscreen()}
            >
              {fullscreen ? <FiMinimize aria-hidden="true" /> : <FiMaximize aria-hidden="true" />}
            </button>
          )}
          <button type="button" className="icon-button" aria-label="Slide anterior" disabled={index === 0} onClick={() => goTo(index - 1)}>
            <FiChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="icon-button next-slide" aria-label="Próximo slide" title="Próximo slide" disabled={number === count} onClick={() => goTo(index + 1)}>
            <FiChevronRight aria-hidden="true" />
          </button>
        </div>
      </footer>
    </>
  );
}

function Presentation() {
  const compact = useSyncExternalStore(subscribeToViewport, () => compactViewport.matches);

  return (
    <Deck
      className={compact ? 'nosql-deck is-compact' : 'nosql-deck'}
      theme={{
        size: compact ? { width: 420, height: 770 } : { width: 1366, height: 768 },
        backdropStyle: { position: 'fixed', inset: 0, background: '#080d16' },
      }}
      transition={instantTransition}
      template={<SlideNavigation />}
    >
      {lessons.map(({ id, render: Content }) => (
        <Slide id={id} key={id} className="nosql-slide" backgroundColor="#0d1522" textColor="#eef3f9" padding="0px">
          <Content />
        </Slide>
      ))}
    </Deck>
  );
}

const url = new URL(window.location.href);
if (Number(url.searchParams.get('slideIndex')) >= lessons.length) {
  url.searchParams.set('slideIndex', String(lessons.length - 1));
  url.searchParams.set('stepIndex', '0');
  window.history.replaceState(window.history.state, '', url);
}

createRoot(app).render(<Presentation />);
