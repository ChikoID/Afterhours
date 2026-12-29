import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useRef, useState, type FormEvent } from "react";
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

const fieldClass = "ui-field";

export function SquareComposer({
  topics,
  defaultTopicId,
  onPublished,
  className,
}: SquareComposerProps) {
  const { t: tr, label: localize } = useTranslation();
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

setTitle("");
      setContent("");
      setPerspective(null);

      onPublished(Number(topicId));
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? feedbackKey(error)
          : "Unable to publish your thought.";

      if (
        error instanceof ApiRequestError &&
        (error.status === 0 || error.status >= 500)
      ) {
        setError(`${message}\nCheck the Discussion Board before trying again.`);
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
        "ui-panel space-y-6",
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
          <h2 className="section-title">Open Mic</h2>

          <p className="section-description">
            {tr("Share a thought under the midnight sky.")}
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div className="space-y-2">
          <label
            htmlFor="square-post-topic"
            className="text-sm font-medium text-slate-200"
          >
            {tr("Topic")}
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
            <option value="">{tr("Choose a discussion topic")}</option>

            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>

          {topics.length === 0 && (
            <p className="text-xs text-slate-400">
              {tr("No discussion topics are available.")}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="square-post-title"
              className="text-sm font-medium text-slate-200"
            >
              {tr("Title")}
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
            placeholder={tr("What is on your mind?")}
            className={fieldClass}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="square-post-content"
              className="text-sm font-medium text-slate-200"
            >
              {tr("Your perspective")}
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
            placeholder={tr("Everyone sees life differently. Tell us how you see it...")}
            className={cn(fieldClass, "min-h-40 resize-y")}
          />
        </div>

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
                {tr("Share your perspective")}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {tr("Optionally include your perspective with this post. These values will be visible anonymously and may later be used to find related discussions.")}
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
              {tr("Anonymous contribution")}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {tr("Your username and avatar will not appear on your post. Avoid including personal information and respect other perspectives.")}
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-rose-200">
            {localize(error)}
          </p>
        )}

        <button
          type="submit"
          disabled={!canPublish}
          className={cn(
            "ui-button ui-button-primary",
            !canPublish && "cursor-not-allowed opacity-50",
          )}
        >
          {publishing ? (
            <>
              <FiLoader
                aria-hidden="true"
                className="motion-safe:animate-spin"
              />
              {tr("Publishing...")}
            </>
          ) : (
            <>
              <FiSend aria-hidden="true" />
              {tr("Share anonymously")}
            </>
          )}
        </button>
      </form>
    </section>
  );
}
