import { useCallback, useEffect, useState } from "react";

import { FiBookmark, FiHeart } from "react-icons/fi";

import { cn } from "@/utils/cn";
import { createLanternSocket } from "@/lib/lanternSocket";

import { useCollectionPage } from "@/hooks/useCollectionPage";
import { interactionService } from "@/services/interaction.service";

import MemoryCard from "@/components/interaction/MemoryCard";
import SupportMessageCard from "@/components/interaction/SupportMessageCard";
import CollectionPagination from "@/components/interaction/CollectionPagination";
import { LanternStoryDialog } from "@/components/lantern-lake/LanternStoryDialog";

interface QuietRoomCollectionsProps {
  className?: string;
}

export default function QuietRoomCollections({
  className,
}: QuietRoomCollectionsProps) {
  const [revision, setRevision] = useState(0);

  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [removing, setRemoving] = useState<number | null>(null);

  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    setRevision((previous) => previous + 1);
  }, []);

  const memories = useCollectionPage(interactionService.getMemories, revision);

  const inbox = useCollectionPage(interactionService.getReceived, revision);

  const selectedStory =
    memories.items.find((memory) => memory.storyId === selectedId)?.story ??
    null;

  useEffect(() => {
    const socket = createLanternSocket();

    function handleLanternChanged() {
      setSelectedId(null);
      refresh();
    }

    socket.on("connect", refresh);
    socket.on("support:received", refresh);
    socket.on("lantern:released", refresh);

    socket.on("lantern:changed", handleLanternChanged);

    socket.connect();

    const interval = window.setInterval(refresh, 20_000);

    return () => {
      window.clearInterval(interval);

      socket.off("connect", refresh);
      socket.off("support:received", refresh);
      socket.off("lantern:released", refresh);

      socket.off("lantern:changed", handleLanternChanged);

      socket.disconnect();
    };
  }, [refresh]);

  async function remove(storyId: number) {
    if (removing !== null) return;

    setRemoving(storyId);
    setError("");

    try {
      await interactionService.removeMemory(storyId);

      setSelectedId(null);
      refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to remove memory.",
      );
    } finally {
      setRemoving(null);
    }
  }

  const panelClass = cn(
    "min-w-0 space-y-4 rounded-2xl p-5",
    "border border-white/10 bg-slate-900/60",
  );

  return (
    <section
      id="quiet-room-collections"
      className={cn("grid scroll-mt-8 gap-5", "lg:grid-cols-2", className)}
    >
      <div className={panelClass}>
        <header>
          <h2 className="flex items-center gap-2 text-lg font-medium text-violet-100">
            <FiBookmark />
            Personal Memories
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            A collection of lanterns you wanted to keep.
          </p>
        </header>

        {memories.error || error ? (
          <p role="alert" className="text-xs text-rose-300">
            {memories.error || error}
          </p>
        ) : null}

        {memories.loading ? (
          <p role="status" className="text-sm text-slate-400">
            Loading memories...
          </p>
        ) : (
          <>
            {!memories.error && memories.items.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">
                No memories on this page yet.
              </p>
            )}

            {memories.items.map((memory) => (
              <MemoryCard
                key={memory.id}
                memory={memory}
                disabled={removing !== null}
                onOpen={(story) => setSelectedId(story.id)}
                onRemove={(id) => void remove(id)}
              />
            ))}
          </>
        )}

        <CollectionPagination
          page={memories.currentPage}
          hasNext={memories.hasNext}
          hasPrevious={memories.hasPrevious}
          onNext={memories.next}
          onPrevious={() => {
            setSelectedId(null);
            memories.previous();
          }}
        />
      </div>

      <div className={panelClass}>
        <header>
          <h2 className="flex items-center gap-2 text-lg font-medium text-amber-100">
            <FiHeart />
            Warmth Received
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Gentle messages from anonymous travelers.
          </p>
        </header>

        {inbox.error && (
          <p role="alert" className="text-xs text-rose-300">
            {inbox.error}
          </p>
        )}

        {inbox.loading ? (
          <p role="status" className="text-sm text-slate-400">
            Loading messages...
          </p>
        ) : (
          <>
            {!inbox.error && inbox.items.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">
                No supportive messages on this page yet.
              </p>
            )}

            {inbox.items.map((support) => (
              <SupportMessageCard key={support.id} support={support} />
            ))}
          </>
        )}

        <CollectionPagination
          page={inbox.currentPage}
          hasNext={inbox.hasNext}
          hasPrevious={inbox.hasPrevious}
          onNext={inbox.next}
          onPrevious={inbox.previous}
        />
      </div>

      {selectedStory && (
        <LanternStoryDialog
          key={selectedStory.id}
          story={selectedStory}
          onClose={() => setSelectedId(null)}
          onReported={() => {
            setSelectedId(null);
            refresh();
          }}
          onInteractionChanged={refresh}
        />
      )}
    </section>
  );
}
