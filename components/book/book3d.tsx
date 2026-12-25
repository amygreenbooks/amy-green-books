"use client";

import { useEffect, useRef, useState } from "react";

import cn from "classnames";

import styles from "./book3d.module.css";
import BookCover from "./bookCover";
import type { BookScene } from "./bookScene";

/**
 * A book that can be turned to see its spine and back. The CSS book is rendered
 * first and stays if WebGL or the wrap image is unavailable.
 */
const Book3d = ({
  title,
  image,
  spineImage,
  wrapImage,
  style,
}: {
  title: string;
  image: string;
  spineImage?: string;
  /** Back, spine and front in one image, cropped to the trim marks */
  wrapImage: string;
  style?: React.CSSProperties;
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BookScene | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [showingBack, setShowingBack] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return undefined;

    let cancelled = false;
    let scene: BookScene | null = null;
    let observer: ResizeObserver | null = null;

    const teardown = () => {
      cancelled = true;
      observer?.disconnect();
      scene?.dispose();
      scene = null;
      sceneRef.current = null;
      pointer.current = null;
      setReady(false);
      setShowingBack(false);
    };

    (async () => {
      try {
        const { createBookScene } = await import("./bookScene");
        if (cancelled) return;
        const created = await createBookScene(canvas, wrapImage, {
          onFacingChange: setShowingBack,
          onContextLost: teardown,
        });
        if (cancelled) {
          created.dispose();
          return;
        }
        scene = created;
        sceneRef.current = created;
        // Also fires once straight away, which draws the first frame
        observer = new ResizeObserver(() => {
          created.resize(
            canvas.clientWidth,
            canvas.clientHeight,
            stage.clientHeight,
          );
          setReady(true);
        });
        observer.observe(stage);
      } catch (error) {
        console.warn("Falling back to the CSS book", error);
      }
    })();

    return teardown;
  }, [wrapImage]);

  const endDrag = (e: React.PointerEvent) => {
    if (pointer.current?.id !== e.pointerId) return;
    pointer.current = null;
    sceneRef.current?.release();
  };

  return (
    <div className={cn(styles.book, { [styles.ready]: ready })} style={style}>
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerDown={(e) => {
          if (!ready || pointer.current || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          sceneRef.current?.grab();
        }}
        onPointerMove={(e) => {
          const last = pointer.current;
          if (last?.id !== e.pointerId) return;
          sceneRef.current?.drag(e.clientX - last.x, e.clientY - last.y);
          pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
      >
        <BookCover
          className={styles.fallback}
          title={title}
          image={image}
          spineImage={spineImage}
        />
        <div ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      </div>
      <button
        type="button"
        className={styles.flip}
        disabled={!ready}
        onClick={() =>
          sceneRef.current?.flip(
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          )
        }
      >
        {showingBack ? "See the front" : "See the back"}
      </button>
    </div>
  );
};

export default Book3d;
