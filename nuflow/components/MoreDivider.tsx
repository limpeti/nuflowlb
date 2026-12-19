/** A hero és a hírrács közötti "MÉG TÖBB" matrica a vonal elején. */
export function MoreDivider() {
  return (
    <div className="mb-6 flex items-center gap-4">
      <h2 className="head m-0 flex-none -rotate-2 bg-accent px-4 pb-1 pt-1.5 text-[26px] text-ink">Még több</h2>
      <span className="h-[3px] flex-1 bg-text" />
    </div>
  );
}
