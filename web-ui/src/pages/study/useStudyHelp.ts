import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { tutorService } from '../../api/tutor';
import { tutorErrorKey } from '../../utils/tutor';
import { useIsWide } from '../../hooks/useIsWide';
import type { ChatAnswered, ChatMessage, FeedbackLabel, HelpUsed, QuestionTerm, TutorRewrite } from '../../types';

/** A definition of marked words, shown under the part of the question they came from. */
export interface Lookup {
  term: string;
  region: string;
  status: 'loading' | 'done' | 'saved' | 'error';
  definition?: string;
  error?: string;
}

/** Whether the docked help panel is open. The session keeps it, so the panel stays from card to card. */
export interface HelpDock { open: boolean; onChange: (open: boolean) => void }

/** What the session hands a question card for help and feedback. */
export interface HelpProps {
  /** The card's full folder path and the session's count, shown in the card menu. */
  menuInfo?: { path: string; progress: string };
  /** Set when this question was just rewritten from feedback; `used` is the help opened on the question it replaced. */
  rewrite?: { labels: FeedbackLabel[]; used: HelpUsed; onUndo: () => void; busy?: boolean };
  /** The tutor rewrote the question: the session shows the new one in its place. */
  onRewritten: (rewrite: TutorRewrite, labels: FeedbackLabel[], used: HelpUsed) => void;
  dock?: HelpDock;
}

export type HelpTab = 'tutorial' | 'chat';

const rank: Record<HelpUsed, number> = { none: 0, term: 1, chat: 1, tutorial: 2 };

/** A model fault is named; anything else reads as the tutor failing too, since nothing was being saved. */
export function helpErrorKey(err: unknown): string {
  const key = tutorErrorKey(err);
  return key === 'tutor.saveFailed' ? 'tutor.modelError' : key;
}

/**
 * Help on one stored question: definitions of marked words, the help panel
 * with the tutorial and the chat, the feedback sheet, and how much help was
 * opened before answering (it caps the suggested rating). The chat lives here,
 * so it survives a switch to the tutorial and back, and ends with the card.
 */
export function useStudyHelp(questionId: string, answered: boolean, { usedBefore = 'none', dock }: { usedBefore?: HelpUsed; dock?: HelpDock } = {}) {
  const { t } = useTranslation('app');
  const wide = useIsWide();
  const onDock = dock?.onChange;
  // A rewrite of the same question keeps what was opened on the old one.
  const [used, setUsed] = useState<HelpUsed>(usedBefore);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [savedTerms, setSavedTerms] = useState<QuestionTerm[]>([]);
  // A panel left open on the last card is open on this one, on the empty chat: that costs nothing and caps nothing.
  const [tab, setTabState] = useState<HelpTab | null>(() => (dock?.open && wide ? 'chat' : null));
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  // undefined until a tutorial is asked for: opening the tab writes one, so it must be the learner's doing.
  const [tutorialTerm, setTutorialTerm] = useState<string | null | undefined>(undefined);
  const [thread, setThread] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [quote, setQuote] = useState<string | null>(null);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [focus, setFocus] = useState(0);

  const note = useCallback((help: HelpUsed) => {
    if (!answered) setUsed(u => (rank[help] > rank[u] ? help : u));
  }, [answered]);

  const define = useCallback(async (term: string, region: string) => {
    note('term');
    setLookup({ term, region, status: 'loading' });
    try {
      const { data } = await tutorService.define(questionId, term);
      setLookup(l => (l?.term === term ? { term, region, status: 'done', definition: data.definition } : l));
    } catch (err) {
      setLookup(l => (l?.term === term ? { term, region, status: 'error', error: t(helpErrorKey(err)) } : l));
    }
  }, [questionId, note, t]);

  const save = useCallback(async () => {
    if (!lookup?.definition || lookup.status !== 'done') return;
    const { term, definition } = lookup;
    try {
      await tutorService.saveTerm(questionId, term, definition);
      setSavedTerms(s => [...s.filter(x => x.term.toLowerCase() !== term.toLowerCase()), { term, definition }]);
      setLookup(l => (l?.term === term ? { ...l, status: 'saved' } : l));
    } catch (err) {
      setLookup(l => (l?.term === term ? { ...l, error: t(tutorErrorKey(err)) } : l));
    }
  }, [lookup, questionId, t]);

  const show = useCallback((next: HelpTab) => {
    setTabState(next);
    if (wide) onDock?.(true);
  }, [wide, onDock]);

  const openTutorial = useCallback((term: string | null) => {
    note('tutorial');
    setTutorialTerm(term);
    show('tutorial');
  }, [note, show]);

  const openChat = useCallback((marked?: string) => {
    if (marked) setQuote(marked);
    setFocus(n => n + 1);
    show('chat');
  }, [show]);

  const setTab = useCallback((next: HelpTab) => {
    if (next === 'tutorial') {
      note('tutorial');
      setTutorialTerm(term => (term === undefined ? null : term));
    }
    show(next);
  }, [note, show]);

  const closePanel = useCallback(() => {
    if (wide) onDock?.(false);
    setTabState(null);
  }, [wide, onDock]);

  /** Sends what is in the field. `given` is what the learner answered, null before the answer. */
  const send = useCallback(async (given: ChatAnswered | null) => {
    const question = draft.trim();
    if (!question || chatBusy) return;
    const before = thread;
    const marked = quote;
    const next: ChatMessage[] = [...before, { role: 'user', text: marked ? `“${marked}”\n${question}` : question }];
    note('chat');
    setThread(next);
    setDraft('');
    setQuote(null);
    setChatBusy(true);
    setChatError(null);
    try {
      const { data } = await tutorService.chat(questionId, next, given);
      setThread([...next, { role: 'assistant', text: data.text }]);
    } catch (err) {
      // The question goes back into the field: nothing typed is lost and the thread still alternates.
      setThread(before);
      setDraft(question);
      setQuote(marked);
      setChatError(t(helpErrorKey(err)));
    } finally {
      setChatBusy(false);
    }
  }, [draft, chatBusy, thread, quote, note, questionId, t]);

  return {
    used,
    /** A stored term was tapped open. */
    noteLookup: useCallback(() => note('term'), [note]),
    lookup,
    define,
    save,
    closeLookup: useCallback(() => setLookup(null), []),
    savedTerms,
    /** The open tab of the help panel, null while it is closed. */
    tab,
    /** Wide screen: the help panel sits beside the question instead of over it. */
    docked: wide,
    /** Something covers the question, so its keys and its rating wait. */
    blocking: feedbackOpen || (tab !== null && !wide),
    /** The term the tutorial is about; null for the whole question. */
    tutorialTerm: tutorialTerm ?? null,
    openTutorial,
    /** Opens the chat, with marked words quoted into the next message. */
    openChat,
    setTab,
    closePanel,
    feedbackOpen,
    openFeedback: useCallback(() => setFeedbackOpen(true), []),
    closeFeedback: useCallback(() => setFeedbackOpen(false), []),
    chat: {
      thread,
      draft,
      setDraft,
      quote,
      clearQuote: useCallback(() => setQuote(null), []),
      busy: chatBusy,
      error: chatError,
      send,
      /** Counts up each time the learner opens the chat, so the field takes the cursor then and only then. */
      focus,
    },
  };
}

export type StudyHelp = ReturnType<typeof useStudyHelp>;
