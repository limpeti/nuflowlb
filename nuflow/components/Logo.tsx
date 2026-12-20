/** NUFLOW logó: a "NU" akcentszínű, döntött dobozban (az akcent a Tweaks-szel / tokennel változik), a "FLOW" sima. */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <>
      <span
        className="mr-[.06em] inline-block -rotate-2 px-[.1em]"
        style={inverted ? { background: "var(--ink)", color: "var(--accent)" } : { background: "var(--accent)", color: "var(--ink)" }}
      >
        Nu
      </span>
      Flow
    </>
  );
}
