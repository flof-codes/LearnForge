import { useSyncExternalStore } from 'react';

// Same boundary as Tailwind's `xl` (80rem): from here the study view has room for the help panel beside the card.
const QUERY = '(width >= 80rem)';

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

/** True from the `xl` breakpoint up, where help docks beside the question instead of covering it. */
export function useIsWide(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
