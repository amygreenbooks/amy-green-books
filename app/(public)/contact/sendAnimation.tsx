import { CSSProperties, useCallback, useEffect, useRef } from "react";

import cn from "classnames";

import ContactSuccess from "./contactSuccess";
import styles from "./sendAnimation.module.css";

import contactStyles from "./contact.module.css";

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Tallest folded letter, in pixels, that the 20rem envelope can hide */
const MAX_FOLDED_HEIGHT = 300;

export type LetterSnapshot = { node: HTMLElement; height: number };

/** Copies the letter as it looks right now, including what was typed in it. */
export const snapshotLetter = (letter: HTMLElement): LetterSnapshot => {
  const node = letter.cloneNode(true) as HTMLElement;
  node.style.margin = "0";
  return { node, height: letter.offsetHeight };
};

/** One half of the letter. Each half shows a different slice of the copy. */
function Panel({ letter, className }: { letter: Node; className: string }) {
  const ref = useCallback(
    (element: HTMLDivElement | null) => {
      element?.replaceChildren(letter.cloneNode(true));
    },
    [letter],
  );

  return (
    <div className={cn(styles.panel, className)}>
      <div className={styles.front}>
        <div ref={ref} className={styles.slice} />
      </div>
      <div className={styles.back} />
    </div>
  );
}

/**
 * Folds the letter in half, slides it into the envelope, then closes and
 * seals it. The last frame matches the static envelope that replaces it.
 */
export default function SendAnimation({
  letter: { node, height },
  onDone,
}: {
  letter: LetterSnapshot;
  onDone: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);

  // On small screens the top of the letter is scrolled away by the time you
  // reach the submit button, so bring the whole scene into view
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const { scrollMarginTop } = getComputedStyle(stage);
    if (stage.getBoundingClientRect().top < parseFloat(scrollMarginTop)) {
      stage.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div
      ref={stageRef}
      className={cn("mw6 center mt4 mb3", styles.stage)}
      style={
        {
          "--letter-height": `${height}px`,
          "--letter-scale": Math.min(0.9, MAX_FOLDED_HEIGHT / (height / 2)),
        } as CSSProperties
      }
      // The stage's own animation is the last step: shrinking to envelope size
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onDone();
      }}
    >
      <div className={styles.letter} inert>
        <Panel letter={node} className={styles.top} />
        <Panel letter={node} className={styles.bottom} />
      </div>
      <div className={cn("paper-1 br1", styles.inside)} />
      <div className={styles.flap}>
        <div className={cn(contactStyles.envelope, styles.flapFront)} />
        <div className={styles.flapBack} />
      </div>
      <div className={cn("br1", contactStyles.envelope, styles.pocket)} />
      <div className={cn("pa3", styles.success)}>
        <ContactSuccess />
      </div>
    </div>
  );
}
