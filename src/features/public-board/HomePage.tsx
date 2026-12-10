import { InfoSwiper } from '../../components/InfoSwiper'
import { StreetMap } from '../../components/StreetMap'
import { useNow } from '../../hooks/useNow'
import { PUBLIC_INFO_SLIDES } from '../../lib/infoSlides'
import { isStationStale } from '../../lib/time'
import { useStations } from './useStations'
import { BoardPage } from './BoardPage'
import { PlanPanel } from './PlanPanel'
import { StationSwiper } from './StationSwiper'

/** Gulir halus ke papan BBM dari tombol CTA di hero. */
function scrollToBoard() {
  document.getElementById('papan-bbm')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** Gulir halus ke peta sebaran SPBU di beranda. */
function scrollToMap() {
  document.getElementById('peta-spbu')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/**
 * Halaman depan: hero tipografis (foto jalan Samarinda sebagai latar atas)
 * dengan angka kota hari ini, peta sebaran SPBU, info singkat, kartu SPBU
 * pilihan, rencana perjalanan, lalu papan daftar lengkap.
 */
export function HomePage() {
  const { data } = useStations()
  const now = useNow(60_000)
  const stations = data ?? []
  const fresh = stations.filter((s) => !isStationStale(s, now)).length
  const available = stations.filter((s) =>
    s.fuel_stocks.some((f) => f.status === 'tersedia'),
  ).length

  return (
    <>
      <section className="hero hero--photo" aria-labelledby="hero-title">
        <div className="hero__bg" aria-hidden="true">
          <picture className="hero__bg-img hero__bg-img--day">
            <source
              media="(max-width: 960px)"
              srcSet="/img/hero-samarinda-960.webp"
              type="image/webp"
            />
            <source srcSet="/img/hero-samarinda-1440.webp" type="image/webp" />
            <img src="/img/hero-samarinda-960.webp" alt="" />
          </picture>
          <picture className="hero__bg-img hero__bg-img--night">
            <source
              media="(max-width: 960px)"
              srcSet="/img/hero-samarinda-night-960.webp"
              type="image/webp"
            />
            <source srcSet="/img/hero-samarinda-night-1440.webp" type="image/webp" />
            <img
              src="/img/hero-samarinda-night-960.webp"
              alt=""
              loading="eager"
              onError={(e) => {
                const img = e.currentTarget
                img.onerror = null
                img.src = '/img/hero-samarinda-960.webp'
                const picture = img.parentElement
                picture?.querySelectorAll('source').forEach((s) => s.remove())
                img.style.filter = 'brightness(0.38) saturate(0.55) hue-rotate(185deg) contrast(1.1)'
              }}
            />
          </picture>
          <div className="hero__glow" />
        </div>
        <div className="hero__inner">
          <h2 className="hero__place">
            Tangki Etam <span>Pemantau BBM SPBU Samarinda</span>
          </h2>
          <p className="hero__eyebrow">Samarinda · Kalimantan Timur</p>
          <h1 id="hero-title" className="hero__title">
            Isi hari ini, <em>bukan</em> menebak.
          </h1>
          <p className="hero__lede">
            Status lima jenis BBM di SPBU se-Samarinda,{' '}
            <strong>diisi petugas di lapangan</strong>. Cek dulu, baru berangkat.
          </p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary" onClick={scrollToBoard}>
              Lihat papan BBM
            </button>
            <button type="button" className="btn btn--ghost hero__btn-ghost" onClick={scrollToMap}>
              Lihat peta SPBU
            </button>
          </div>
          <dl className="stat-strip">
            <div className="stat stat--accent">
              <dt className="stat__label">SPBU dengan stok tersedia</dt>
              <dd className="stat__value">{available}</dd>
            </div>
            <div className="stat">
              <dt className="stat__label">Pembaruan di bawah 3 jam</dt>
              <dd className="stat__value">{fresh}</dd>
            </div>
            <div className="stat">
              <dt className="stat__label">SPBU terpantau</dt>
              <dd className="stat__value">{stations.length}</dd>
            </div>
          </dl>
        </div>
      </section>

      {stations.length > 0 && (
        <div id="peta-spbu" className="home-map">
          <StreetMap stations={stations} fuelFilter="all" userCoords={null} />
        </div>
      )}

      <InfoSwiper
        slides={PUBLIC_INFO_SLIDES}
        label="Info singkat seputar BBM dan SPBU"
        className="home-swiper"
      />
      <StationSwiper stations={stations} now={now} />
      <PlanPanel />
      <BoardPage />
    </>
  )
}
