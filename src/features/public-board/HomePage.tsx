import { Link } from 'react-router-dom'
import { StatusPill } from '../../components/StatusPill'
import { MAX_PLAN, usePlan } from '../../hooks/usePlan'
import { useNow } from '../../hooks/useNow'
import type { Station } from '../../lib/backend/types'
import { isStationStale } from '../../lib/time'
import { useStations } from './useStations'
import { BoardPage } from './BoardPage'

function best(s: Station) {
  const st = s.fuel_stocks.map((f) => f.status)
  return st.includes('tersedia')
    ? 'tersedia'
    : st.includes('terbatas')
      ? 'terbatas'
      : st.includes('kosong')
        ? 'kosong'
        : 'unknown'
}

/** Gulir halus ke papan BBM dari tombol CTA di hero. */
function scrollToBoard() {
  document.getElementById('papan-bbm')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function PlanStrip() {
  const plan = usePlan()
  const { data } = useStations()
  const picked = plan.ids
    .map((id) => data?.find((s) => s.id === id))
    .filter((s): s is Station => Boolean(s))
  if (picked.length === 0) return null
  return (
    <section className="plan" aria-label="Rencana perjalanan">
      <div className="plan__head">
        <h2>Rencana perjalanan</h2>
        <span>
          {picked.length} / {MAX_PLAN} SPBU
        </span>
        <button type="button" onClick={plan.clear}>
          Kosongkan
        </button>
      </div>
      <ol className="plan__list">
        {picked.map((s, i) => (
          <li key={s.id}>
            <span className="plan__n">{String(i + 1).padStart(2, '0')}</span>
            <Link to={`/spbu/${s.id}`}>{s.name}</Link>
            <StatusPill status={best(s)} />
            <a
              href={
                s.latitude != null && s.longitude != null
                  ? `https://www.openstreetmap.org/directions?to=${s.latitude}%2C${s.longitude}`
                  : `https://www.openstreetmap.org/search?query=${encodeURIComponent(s.name)}`
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              Rute
            </a>
            <button
              type="button"
              aria-label={`Hapus ${s.name} dari rencana`}
              onClick={() => plan.remove(s.id)}
            >
              Hapus
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Gambar utama seksi: visual SPBU Pertamina, didampingi teks agar tidak
 *  mendominasi keseluruhan halaman. */
function FeaturedStrip() {
  return (
    <section className="featured-strip" aria-labelledby="featured-title">
      <figure className="featured-strip__fig">
        <picture>
          <source
            media="(max-width: 640px)"
            srcSet="/img/pertamina-utama-640.webp"
            type="image/webp"
          />
          <source srcSet="/img/pertamina-utama-1000.webp" type="image/webp" />
          <img
            src="/img/pertamina-utama-640.webp"
            alt="SPBU Pertamina yang dipantau"
            loading="lazy"
            decoding="async"
          />
        </picture>
      </figure>
      <div className="featured-strip__body">
        <h2 id="featured-title" className="featured-strip__title">
          Jaringan SPBU Pertamina yang kami pantau
        </h2>
        <p className="featured-strip__text">
          Limau Ulu hingga Sungai Kunjang — status BBM di tiap SPBU diperbarui
          oleh petugas yang bertugas di lokasi. Cek papan sebelum berangkat,
          bukan setelah menunggu di antrean.
        </p>
      </div>
    </section>
  )
}

/**
 * Halaman depan: hero tipografis (foto jalan Samarinda sebagai latar atas)
 * dengan angka kota hari ini, gambar utama jaringan Pertamina, rencana
 * perjalanan bila ada, lalu papan daftar lengkap.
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
          <picture>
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
          <p className="hero__eyebrow">Samarinda · Kalimantan Timur</p>
          <h1 id="hero-title" className="hero__title">
            Isi hari ini, <em>bukan</em> menebak.
          </h1>
          <p className="hero__lede">
            Status lima jenis BBM di SPBU Pertamina se-Samarinda,{' '}
            <strong>diisi langsung oleh petugas</strong> di lapangan — bukan
            salinan grup WhatsApp. Cek dulu, baru berangkat.
          </p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary" onClick={scrollToBoard}>
              Lihat papan BBM
            </button>
            <Link className="btn btn--ghost" to="/petugas">
              Masuk sebagai petugas
            </Link>
          </div>
          <dl className="stat-strip">
            <div className="stat stat--accent">
              <dt className="stat__label">SPBU dengan stok tersedia</dt>
              <dd className="stat__value">{available}</dd>
            </div>
            <div className="stat">
              <dt className="stat__label">Data segar di bawah 3 jam</dt>
              <dd className="stat__value">{fresh}</dd>
            </div>
            <div className="stat">
              <dt className="stat__label">SPBU terpantau</dt>
              <dd className="stat__value">{stations.length}</dd>
            </div>
          </dl>
        </div>
      </section>

      <FeaturedStrip />
      <PlanStrip />
      <BoardPage />
    </>
  )
}
