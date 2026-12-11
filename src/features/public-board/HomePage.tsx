import { useState } from 'react'
import { FuelPriceKpi } from '../../components/FuelPriceKpi'
import { InfoSwiper } from '../../components/InfoSwiper'
import { IntroSplash } from '../../components/IntroSplash'
import { useNow } from '../../hooks/useNow'
import { PUBLIC_INFO_SLIDES } from '../../lib/infoSlides'
import { isStationStale } from '../../lib/time'
import { useStations } from './useStations'
import { BoardPage } from './BoardPage'
import { PlanPanel } from './PlanPanel'

/** Gulir halus ke papan BBM dari tombol CTA di hero. */
function scrollToBoard() {
  document.getElementById('papan-bbm')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/**
 * Halaman depan: hero tipografis (foto jalan Samarinda sebagai latar atas)
 * dengan angka kota hari ini, rencana perjalanan, papan daftar lengkap,
 * lalu swiper informasi tepat di atas footer.
 */
export function HomePage() {
  const [boardViewMode, setBoardViewMode] = useState<'list' | 'map'>('list')
  const { data, isPending } = useStations()
  const now = useNow(60_000)
  const stations = data ?? []
  const fresh = stations.filter((s) => !isStationStale(s, now)).length
  const available = stations.filter((s) =>
    s.fuel_stocks.some((f) => f.status === 'tersedia'),
  ).length

  function showBoardMap() {
    setBoardViewMode('map')
    document.getElementById('papan-bbm')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <IntroSplash ready={!isPending} />
      <section className="hero hero--photo" aria-labelledby="hero-title">
        <div className="hero__bg" aria-hidden="true">
          <picture
            className="hero__bg-img"
            data-parallax-speed="0.06"
            data-parallax-max="40"
          >
            <source
              media="(max-width: 960px)"
              srcSet="/img/hero-samarinda-960.webp"
              type="image/webp"
            />
            <source srcSet="/img/hero-samarinda-1440.webp" type="image/webp" />
            <img src="/img/hero-samarinda-960.webp" alt="" />
          </picture>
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
            <button type="button" className="btn btn--ghost hero__btn-ghost" onClick={showBoardMap}>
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

      <PlanPanel />
      <BoardPage
        viewMode={boardViewMode}
        onViewModeChange={setBoardViewMode}
      />
      {data && <FuelPriceKpi stations={data} />}
      <InfoSwiper
        slides={PUBLIC_INFO_SLIDES}
        label="Info singkat seputar BBM dan SPBU"
        className="home-swiper"
        interactive={false}
      />
    </>
  )
}
