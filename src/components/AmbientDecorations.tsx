export function AmbientDecorations() {
  return (
    <div className="ambient-decorations" aria-hidden="true">
      <span
        className="ambient-decorations__ring"
        data-parallax-speed="0.035"
      />
      <span
        className="ambient-decorations__square"
        data-parallax-speed="-0.025"
      />
      <span
        className="ambient-decorations__line"
        data-parallax-speed="0.02"
      />
      <span
        className="ambient-decorations__grid-line ambient-decorations__grid-line--vertical"
        data-parallax-speed="-0.018"
      />
      <span
        className="ambient-decorations__grid-line ambient-decorations__grid-line--horizontal"
        data-parallax-speed="0.018"
      />
    </div>
  )
}
