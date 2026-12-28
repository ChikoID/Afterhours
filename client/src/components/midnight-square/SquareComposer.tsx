import { useRef, useState } from "react";

import type { FormEvent } from "react";

import { FiMic, FiSend, FiShield, FiLoader } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { ApiRequestError } from "@/services/api";

import { squareService } from "@/services/square.service";

import type { SquareTopic } from "@/types/square";

import {
  isPerspectiveVector,
  type PerspectiveVector,
} from "@afterhours/matrix";

import { PerspectiveVectorEditor } from "@/components/midnight-square/PerspectiveVectorEditor";

interface SquareComposerProps {
  topics: SquareTopic[];

  defaultTopicId?: number | null;

  onPublished: (topicId: number) => void;

  className?: string;
}

const fieldClass = cn(
  "w-full rounded-xl border border-white/10",
  "bg-slate-950/60 px-4 py-3",
  "text-sm text-slate-100",
  "placeholder:text-slate-500",
  "focus:border-violet-300/40",
  "focus:outline-none focus:ring-2",
  "focus:ring-violet-300/15",
  "disabled:opacity-50",
);

export function SquareComposer({
  topics,
  defaultTopicId,
  onPublished,
  className,
}: SquareComposerProps) {
  const [topicId, setTopicId] = useState(
    defaultTopicId ? String(defaultTopicId) : "",
  );

  const [title, setTitle] = useState("");

  const [content, setContent] = useState("");
  const [perspective, setPerspective] = useState<PerspectiveVector | null>(
    null,
  );

  const [publishing, setPublishing] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const submitting = useRef(false);

  const validTopic = topics.some((topic) => topic.id === Number(topicId));

  const canPublish =
    validTopic &&
    title.trim().length >= 3 &&
    title.trim().length <= 120 &&
    content.trim().length >= 10 &&
    content.trim().length <= 2000 &&
    (perspective === null || isPerspectiveVector(perspective)) &&
    !publishing;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canPublish || submitting.current) return;

    submitting.current = true;

    setPublishing(true);
    setError(null);

    try {
      await squareService.createPost({
        topicId: Number(topicId),

        title: title.trim(),

        content: content.trim(),

        perspective,
      });

      // Reset hanya setelah API berhasil.
      setTitle("");
      setContent("");
      setPerspective(null);

      onPublished(Number(topicId));
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to publish your thought.";

      if (
        error instanceof ApiRequestError &&
        (error.status === 0 || error.status >= 500)
      ) {
        setError(`${message}. Check the Discussion Board before trying again.`);
      } else {
        setError(message);
      }
    } finally {
      submitting.current = false;
      setPublishing(false);
    }
  }

  return (
    <section
      className={cn(
        "space-y-6 rounded-3xl",
        "border border-amber-300/15",
        "bg-slate-900/60 p-5 sm:p-7",
        className,
      )}
    >
      <header className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0",
            "items-center justify-center",
            "rounded-2xl border border-amber-300/20",
            "bg-amber-300/10 text-amber-200",
          )}
        >
          <FiMic aria-hidden="true" className="size-7" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-amber-100">Open Mic</h2>

          <p className="mt-1 text-sm text-slate-400">
            Share a thought under the midnight sky.
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Topic selection */}
        <div className="space-y-2">
          <label
            htmlFor="square-post-topic"
            className="text-sm font-medium text-slate-200"
          >
            Topic
          </label>

          <select
            id="square-post-topic"
            required
            value={topicId}
            disabled={publishing}
            onChange={(event) => {
              setTopicId(event.target.value);
            }}
            className={fieldClass}
          >
            <option value="">Choose a discussion topic</option>

            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>

          {topics.length === 0 && (
            <p className="text-xs text-slate-400">
              No discussion topics are available.
            </p>
          )}
        </div>

        {/* Title */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="square-post-title"
              className="text-sm font-medium text-slate-200"
            >
              Title
            </label>

            <span className="text-xs text-slate-500">{title.length}/120</span>
          </div>

          <input
            id="square-post-title"
            type="text"
            required
            minLength={3}
            maxLength={120}
            disabled={publishing}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
            }}
            placeholder="What is on your mind?"
            className={fieldClass}
          />
        </div>

        {/* Content */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="square-post-content"
              className="text-sm font-medium text-slate-200"
            >
              Your perspective
            </label>

            <span className="text-xs text-slate-500">
              {content.length}/2000
            </span>
          </div>

          <textarea
            id="square-post-content"
            required
            rows={7}
            minLength={10}
            maxLength={2000}
            disabled={publishing}
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
            }}
            placeholder="Everyone sees life differently. Tell us how you see it..."
            className={cn(fieldClass, "min-h-40 resize-y")}
          />
        </div>

        {/* Optional perspective vector */}
        <div className="space-y-4">
          <label
            className={cn(
              "flex cursor-pointer items-start gap-3",
              "rounded-xl border border-violet-300/15",
              "bg-violet-300/5 p-4",
            )}
          >
            <input
              type="checkbox"
              checked={perspective !== null}
              disabled={publishing}
              onChange={(event) => {
                setPerspective(
                  event.target.checked ? [0.5, 0.5, 0.5, 0.5] : null,
                );
              }}
              className="mt-1 accent-violet-300"
            />

            <div>
              <p className="text-sm font-medium text-violet-200">
                Share a perspective vector
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Optionally include your perspective with this post. These values
                will be visible anonymously and may later be used to find
                related discussions.
              </p>
            </div>
          </label>

          {perspective !== null && (
            <PerspectiveVectorEditor
              value={perspective}
              onChange={setPerspective}
              disabled={publishing}
            />
          )}
        </div>

        {/* Anonymous notice */}
        <div
          className={cn(
            "flex items-start gap-3",
            "rounded-xl border border-emerald-300/15",
            "bg-emerald-300/5 p-4",
          )}
        >
          <FiShield
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 text-emerald-200"
          />

          <div>
            <p className="text-sm font-medium text-emerald-200">
              Anonymous contribution
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Your username and avatar will not appear on your post. Avoid
              including personal information and respect other perspectives.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-rose-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canPublish}
          className={cn(
            "flex w-full items-center justify-center",
            "gap-2 rounded-xl px-5 py-3",
            "text-sm font-medium transition-colors",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-amber-200",

            canPublish
              ? "bg-amber-200/15 text-amber-100 hover:bg-amber-200/25"
              : "cursor-not-allowed bg-white/5 text-slate-500",
          )}
        >
          {publishing ? (
            <>
              <FiLoader
                aria-hidden="true"
                className="motion-safe:animate-spin"
              />
              Publishing...
            </>
          ) : (
            <>
              <FiSend aria-hidden="true" />
              Share anonymously
            </>
          )}
        </button>
      </form>
    </section>
  );
}
