import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { dictationSupported } from '../../hooks/useDictation';
import MicButton from './MicButton';
import TutorialBody from './TutorialBody';
import { barButton } from './buttons';
import type { HelpTab, StudyHelp } from './useStudyHelp';
import type { ChatAnswered } from '../../types';

interface Props {
  help: StudyHelp;
  questionId: string;
  answered: boolean;
  /** What the learner answered, for the tutor; null before the answer. */
  given: ChatAnswered | null;
  /** The session allows dictation: the chat field gets a microphone where the browser can listen. */
  dictate?: boolean;
}

const TABS: HelpTab[] = ['tutorial', 'chat'];
/** A question plus the marked words quoted before it stays inside what the server takes. */
const QUESTION_MAX = 1900;

/**
 * Help on the question in one place, with two tabs: the tutorial and a chat
 * with the tutor. A sheet from the bottom on a phone and a dialog on a
 * mid-size screen; on a wide one a panel docked on the right, where the
 * question stays visible and can be answered with the panel open.
 */
export default function HelpPanel({ help, questionId, answered, given, dictate }: Props) {
  const { t } = useTranslation('app');
  const { tab, docked, closePanel } = help;
  const open = tab !== null;

  // Docked, the page and the study bar make room for the panel (index.css).
  useEffect(() => {
    if (!open || !docked) return;
    document.documentElement.dataset.helpDocked = '';
    return () => { delete document.documentElement.dataset.helpDocked; };
  }, [open, docked]);

  useEffect(() => {
    if (!open) return;
    // Beside the question, Escape closes the panel only from inside it: elsewhere it belongs to a menu or a selection.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (docked && !(e.target as HTMLElement)?.closest?.('[data-help-panel]')) return;
      closePanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, docked, closePanel]);

  if (!open) return null;
  const term = help.tutorialTerm;
  const eyebrow = tab === 'chat' ? t('tutor.chat.eyebrow') : term === null ? t('tutor.help.explainEyebrow') : t('tutor.help.tutorialFor');
  const title = tab === 'chat' ? t('tutor.chat.title') : term ?? t('tutor.help.explainTitle');

  const inner = (
    <>
      <div className="shrink-0 px-4 pt-4 pb-3 space-y-3 md:px-5 md:pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-text-muted">{eyebrow}</div>
            <h3 className="text-lg font-medium leading-snug">{title}</h3>
          </div>
          <button type="button" onClick={closePanel} aria-label={t('tutor.help.close')} className="p-1 text-text-muted hover:text-text-primary"><X size={20} /></button>
        </div>
        <div role="tablist" aria-label={t('tutor.chat.tabs')} className="flex rounded-lg border border-border overflow-hidden text-sm">
          {TABS.map(k => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => help.setTab(k)}
              className={`flex-1 py-1.5 transition-colors ${tab === k ? 'bg-bg-surface font-semibold text-text-primary' : 'text-text-muted hover:text-text-primary'}`}
            >
              {t(k === 'chat' ? 'tutor.chat.tabChat' : 'tutor.chat.tabTutorial')}
            </button>
          ))}
        </div>
      </div>
      {tab === 'tutorial' ? (
        <div role="tabpanel" className="flex-1 min-h-0 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:px-5">
          {term !== null && (
            <button type="button" onClick={() => help.openTutorial(null)} className="mb-3 text-sm font-medium text-accent-blue hover:underline">
              {t('tutor.chat.wholeQuestion')}
            </button>
          )}
          <TutorialBody key={term ?? ''} questionId={questionId} term={term} answered={answered} onClose={docked ? undefined : closePanel} />
        </div>
      ) : (
        <ChatTab help={help} answered={answered} given={given} dictate={dictate} />
      )}
    </>
  );

  if (docked) {
    return (
      <aside data-help-panel aria-label={title} className="fixed top-0 right-0 bottom-0 z-40 w-[26rem] flex flex-col bg-bg-primary border-l border-border">
        {inner}
      </aside>
    );
  }
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center bg-black/40" onClick={closePanel}>
      <div
        data-help-panel
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={e => e.stopPropagation()}
        className="w-full h-[86dvh] flex flex-col bg-bg-primary rounded-t-2xl md:rounded-xl md:border md:border-border md:w-[40rem] md:h-[min(86dvh,46rem)]"
      >
        {inner}
      </div>
    </div>
  );
}

/** The chat: the thread, then the field pinned at the bottom. Nothing is stored; it ends with the card. */
function ChatTab({ help, answered, given, dictate }: Pick<Props, 'help' | 'answered' | 'given' | 'dictate'>) {
  const { t } = useTranslation('app');
  const { thread, draft, setDraft, quote, clearQuote, busy, error, send, focus } = help.chat;
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const mic = !!dictate && dictationSupported();

  // Keep the newest message in view.
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [thread.length, busy]);

  // The field takes the cursor when the learner opens the chat, not when a docked panel carries over to the next card.
  useEffect(() => {
    if (focus > 0) input.current?.focus();
  }, [focus]);

  // The cursor stays in the field through a send. Beside the question, keys typed with the cursor anywhere
  // else are the card's shortcuts (pick an option, rate), so nothing here may be disabled while it has focus.
  const submit = () => {
    input.current?.focus();
    void send(given);
  };
  const idle = !busy && draft.trim() !== '';

  const who = 'text-[10px] uppercase tracking-wider text-text-muted';
  const block = 'px-4 py-3 border-t border-border space-y-1.5 md:mx-5 md:px-0';
  return (
    <>
      <div role="tabpanel" className="flex-1 min-h-0 overflow-y-auto md:space-y-2" aria-live="polite">
        {thread.map((m, i) => (
          <div key={i} className={m.role === 'user' ? `${block} bg-accent-blue/10 md:px-4 md:rounded-lg md:border-0` : block}>
            <div className={who}>{m.role === 'user' ? t('tutor.you') : t('tutor.tutor')}</div>
            <p className="whitespace-pre-wrap">{m.text}</p>
          </div>
        ))}
        {busy && (
          <div className={block} aria-busy="true">
            <div className={who}>{t('tutor.tutor')}</div>
            <div className="h-4 w-9/12 rounded bg-bg-surface animate-pulse" />
            <div className="h-4 w-6/12 rounded bg-bg-surface animate-pulse" />
            <p className="text-sm text-text-muted">{t('tutor.chat.writing')}</p>
          </div>
        )}
        <div ref={end} />
      </div>
      <div className="shrink-0 border-t border-border px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] space-y-2 md:px-5 md:pb-4">
        {error && <p className="text-sm text-danger">{error}</p>}
        {quote && (
          <div className="flex items-center gap-1.5 text-sm">
            <span className="min-w-0 truncate px-2 py-0.5 rounded bg-accent-blue/15">“{quote}”</span>
            <button type="button" onClick={clearQuote} aria-label={t('tutor.chat.removeQuote')} className="p-1 text-text-muted hover:text-text-primary"><X size={14} /></button>
          </div>
        )}
        <div className="flex gap-2 items-stretch">
          {mic && <MicButton value={draft} onText={setDraft} disabled={busy} />}
          <input
            ref={input}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }}
            maxLength={QUESTION_MAX}
            placeholder={t('tutor.chat.placeholder')}
            aria-label={t('tutor.chat.placeholder')}
            className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-bg-secondary border border-border text-text-primary focus:outline-none focus:border-accent-blue"
          />
          <button type="button" onClick={submit} aria-disabled={!idle} className={`${barButton} flex-none px-4 ${idle ? '' : 'opacity-50'}`}>{t('tutor.ask')}</button>
        </div>
        {!answered && <p className="text-xs text-text-muted">{t(help.used === 'tutorial' ? 'tutor.help.cappedHard' : 'tutor.chat.cappedGood')}</p>}
      </div>
    </>
  );
}
