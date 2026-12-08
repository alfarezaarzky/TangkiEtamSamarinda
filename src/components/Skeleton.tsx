export function StationListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="station-grid" aria-busy="true" aria-live="polite">
      <span className="sr-only">Memuat daftar SPBU…</span>
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--text" />
          <div className="skeleton skeleton--text-short" />
          <div className="skeleton skeleton--row" />
          <div className="skeleton skeleton--row" />
          <div className="skeleton skeleton--row" />
          <div className="skeleton skeleton--row" />
          <div className="skeleton skeleton--row" />
        </div>
      ))}
    </div>
  )
}

export function PageLoading({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="state-block" role="status" aria-live="polite">
      <p className="state-block__title">{label}</p>
    </div>
  )
}
