import EmotionPreview from "../features/matrix/EmotionPreview";

export default function MatrixLabPage() {
  return (
    <section className="space-y-8">
      <div>
        <h1 className="font-pixel text-5xl text-warm-light">
          Matrix Laboratory
        </h1>

        <p className="mt-3 text-starlight/60">
          Emotional visualization powered by linear algebra.
        </p>
      </div>

      <EmotionPreview />
    </section>
  );
}
