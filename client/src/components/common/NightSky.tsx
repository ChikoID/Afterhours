export default function NightSky() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-linear-to-b from-midnight via-panel to-midnight" />
      <div className="night-stars absolute inset-0 motion-reduce:animate-none" />
      <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-lavender/10 blur-3xl" />
    </div>
  );
}
