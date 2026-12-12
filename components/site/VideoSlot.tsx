export default function VideoSlot({ title }: { title: string }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-white/25 bg-white/5 px-4 py-8 text-center" aria-label="Video placeholder">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Placeholder</p>
      <p className="mt-2 text-base font-semibold">Video placeholder</p>
      <p className="mt-1 text-sm text-white/70">A short video about {title} will go here. Nothing plays yet.</p>
    </div>
  );
}
