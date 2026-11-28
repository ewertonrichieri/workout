"use client";

import { useEffect, useRef, useState } from "react";
import type { ExerciseMediaItem } from "@/lib/catalog/exercises/exercise-types";
import { translate } from "@/lib/i18n/translate";
import type { PlannedExerciseInfo } from "@/lib/training/plan-types";
import { SECONDARY_BUTTON_CLASS } from "@/components/readiness/readiness-styles";
import { ExerciseCover } from "./exercise-cover";
import { ExerciseMediaPlayer } from "./exercise-media-player";

/** Media fragment that makes the browser paint a frame right after the start (the first one is often black). */
const FIRST_FRAME_FRAGMENT = "#t=0.1";
const THUMBNAIL_CLASS = "size-18 rounded-lg bg-background object-cover";
const FOCUS_CLASS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong";

function PlayBadge() {
  return (
    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
      <span className="flex size-8 items-center justify-center rounded-full bg-black/60 text-white">
        <svg viewBox="0 0 24 24" className="size-4 fill-current"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </span>
  );
}

/** First frame of a video (not playing), or the GIF/thumbnail; the icon when it cannot load. */
function Thumbnail({ media }: { media: ExerciseMediaItem }) {
  const [hasFailed, setHasFailed] = useState(false);
  if (media.mediaType !== "video" || hasFailed) return <ExerciseCover media={hasFailed ? null : media} />;
  return (
    <video
      src={`${media.url}${FIRST_FRAME_FRAGMENT}`}
      aria-hidden="true"
      tabIndex={-1}
      muted
      playsInline
      preload="metadata"
      onError={() => setHasFailed(true)}
      className={`${THUMBNAIL_CLASS} pointer-events-none`}
    />
  );
}

/** Native modal: focus trap, Esc and the back gesture come from the browser. */
function DemoDialog({ exercise, onClose }: { exercise: PlannedExerciseInfo; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }, []);
  const label = translate("catalog.mediaLabel", { name: exercise.name });
  return (
    <dialog ref={dialogRef} aria-label={label} onClose={onClose} className="m-auto w-[min(100%-2rem,40rem)] rounded-2xl border border-border bg-surface p-4 text-foreground backdrop:bg-black/70">
      <div className="flex flex-col gap-3">
        <h2 className="font-semibold">{exercise.name}</h2>
        <ExerciseMediaPlayer media={exercise.media} exerciseName={exercise.name} autoPlay />
        <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>{translate("common.close")}</button>
      </div>
    </dialog>
  );
}

/** Card preview (spec 016): the small square shows the video and opens it in a modal when tapped. */
export function ExerciseMediaPreview({ exercise }: { exercise: PlannedExerciseInfo }) {
  const [isOpen, setIsOpen] = useState(false);
  const cover = exercise.coverMedia;
  if (!cover) return <ExerciseCover media={null} />;
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={translate("training.openDemo", { name: exercise.name })}
        className={`relative size-18 shrink-0 rounded-lg ${FOCUS_CLASS}`}
      >
        <Thumbnail media={cover} />
        <PlayBadge />
      </button>
      {isOpen && <DemoDialog exercise={exercise} onClose={() => setIsOpen(false)} />}
    </>
  );
}
