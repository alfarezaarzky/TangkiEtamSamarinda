import { Fragment, useMemo, useState } from 'react'
import { EmptyState } from '../../components/EmptyState'
import { OfflineNotice } from '../../components/OfflineNotice'
import { StreetMap } from '../../components/StreetMap'
import { SearchInput } from '../../components/SearchInput'
import { StationListSkeleton } from '../../components/Skeleton'
import { StationCard } from '../../components/StationCard'
import {
  ListIcon,
  MapIcon,
  NavigationIcon,
  StarIcon,
} from '../../components/icons'
import { useFavorites } from '../../hooks/useFavorites'
import { useGeolocation } from '../../hooks/useGeolocation'
import { useNow } from '../../hooks/useNow'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { FUEL_TYPES, type FuelType } from '../../lib/constants'
import { getStationDistanceKm } from '../../lib/geo'
import {
  filterStations,
  sortStations,
  type SortOrder,
} from './filterStations'
import { useStations } from './useStations'

type ViewMode = 'list' | 'map'

interface BoardPageProps {
  viewMode?: ViewMode
  onViewModeChange?: (view: ViewMode) => void
}

export function BoardPage({
  viewMode: controlledViewMode,
  onViewModeChange,
}: BoardPageProps) {
  const now = useNow()
  const online = useOnlineStatus()
  const { data, isPending, isError, refetch, isFetching } = useStations()
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites()
  const {
    coords: userCoords,
    status: gpsStatus,
    errorMessage: gpsError,
    requestLocation,
    clearLocation,
  } = useGeolocation()

  const [query, setQuery] = useState('')
  const [district, setDistrict] = useState<string>('all')
  const [fuelFilter, setFuelFilter] = useState<'all' | FuelType>('all')
  const [includeLimited, setIncludeLimited] = useState(false)
  const [only24Hours, setOnly24Hours] = useState(false)
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [sortOrder, setSortOrder] = useState<SortOrder>('name')
  const [localViewMode, setLocalViewMode] = useState<ViewMode>('list')
  const viewMode = controlledViewMode ?? localViewMode
  const setViewMode = onViewModeChange ?? setLocalViewMode

  const stations = useMemo(() => data ?? [], [data])

  const districts = useMemo(() => {
    const unique = new Set<string>()
    for (const station of stations) {
      if (station.district) unique.add(station.district)
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'id'))
  }, [stations])

  const filtered = useMemo(() => {
    const result = filterStations(stations, {
      query,
      district,
      fuelFilter,
      includeLimited,
      only24Hours,
      onlyFavorites,
      favoriteIds,
      now,
    })
    return sortStations(result, sortOrder, userCoords)
  }, [
    stations,
    query,
    district,
    fuelFilter,
    includeLimited,
    only24Hours,
    onlyFavorites,
    favoriteIds,
    now,
    sortOrder,
    userCoords,
  ])

  const hasActiveFilters =
    Boolean(query) ||
    district !== 'all' ||
    fuelFilter !== 'all' ||
    only24Hours ||
    onlyFavorites

  function resetAllFilters() {
    setQuery('')
    setDistrict('all')
    setFuelFilter('all')
    setIncludeLimited(false)
    setOnly24Hours(false)
    setOnlyFavorites(false)
  }

  function handleToggleGps() {
    if (gpsStatus === 'active') {
      clearLocation()
      if (sortOrder === 'nearest') setSortOrder('name')
    } else {
      requestLocation()
      setSortOrder('nearest')
    }
  }

  return (
    <section id="papan-bbm" aria-labelledby="board-title">
      {!online && <OfflineNotice />}

      <header className="board-masthead">
        <h2 id="board-title" className="board-masthead__title">
          Ketersediaan BBM
          <span className="board-masthead__count">{filtered.length} SPBU</span>
        </h2>

        <div className="view-toggle" role="group" aria-label="Pilih tampilan">
          <button
            type="button"
            className={
              viewMode === 'list'
                ? 'view-toggle__btn view-toggle__btn--active'
                : 'view-toggle__btn'
            }
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
          >
            <ListIcon width={16} height={16} />
            Daftar
          </button>
          <button
            type="button"
            className={
              viewMode === 'map'
                ? 'view-toggle__btn view-toggle__btn--active'
                : 'view-toggle__btn'
            }
            aria-pressed={viewMode === 'map'}
            onClick={() => setViewMode('map')}
          >
            <MapIcon width={16} height={16} />
            Peta
          </button>
        </div>
      </header>

      <section
        className="board-section"
        aria-labelledby="board-filter-title"
      >
        <div className="board-section__head">
          <div className="board-section__heading">
            <p className="board-section__eyebrow">Cari &amp; filter</p>
            <h3 id="board-filter-title" className="board-section__title">
              Temukan SPBU yang Anda butuhkan
            </h3>
            <p className="board-section__hint">
              Cari menurut kecamatan, jenis BBM, atau jam buka.
            </p>
          </div>
        </div>

        <div className="board-toolbar">
        <div className="board-toolbar__row">
          <div className="board-toolbar__search">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Cari SPBU atau jalan…"
            />
          </div>

          <select
            aria-label="Kecamatan"
            className="select-compact"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
          >
            <option value="all">Semua kecamatan</option>
            {districts.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Urutkan"
            className="select-compact"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value as SortOrder)}
          >
            <option value="name">Nama</option>
            <option value="newest">Terbaru</option>
            <option value="most_available">Stok terlengkap</option>
            <option value="nearest" disabled={!userCoords}>
              Terdekat
            </option>
          </select>
        </div>

        <div className="fuel-filter" role="group" aria-label="Filter jenis BBM">
          <button
            type="button"
            className={
              fuelFilter === 'all' ? 'fuel-chip fuel-chip--active' : 'fuel-chip'
            }
            aria-pressed={fuelFilter === 'all'}
            onClick={() => setFuelFilter('all')}
          >
            Semua BBM
          </button>
          {FUEL_TYPES.map((fuel) => (
            <button
              key={fuel.key}
              type="button"
              className={
                fuelFilter === fuel.key
                  ? 'fuel-chip fuel-chip--active'
                  : 'fuel-chip'
              }
              aria-pressed={fuelFilter === fuel.key}
              onClick={() => setFuelFilter(fuel.key)}
            >
              <span
                className={`fuel-dot fuel-dot--${fuel.key}`}
                aria-hidden="true"
              />
              {fuel.label}
            </button>
          ))}
        </div>

        <div className="board-toolbar__chips">
          <button
            type="button"
            className={
              gpsStatus === 'active' ? 'filter-chip filter-chip--active' : 'filter-chip'
            }
            onClick={handleToggleGps}
            aria-pressed={gpsStatus === 'active'}
          >
            <NavigationIcon width={14} height={14} />
            {gpsStatus === 'loading'
              ? 'Mencari…'
              : gpsStatus === 'active'
                ? 'GPS aktif'
                : 'Terdekat'}
          </button>

          <button
            type="button"
            className={only24Hours ? 'filter-chip filter-chip--active' : 'filter-chip'}
            onClick={() => setOnly24Hours((prev) => !prev)}
            aria-pressed={only24Hours}
          >
            24 Jam
          </button>

          <button
            type="button"
            className={onlyFavorites ? 'filter-chip filter-chip--active' : 'filter-chip'}
            onClick={() => setOnlyFavorites((prev) => !prev)}
            aria-pressed={onlyFavorites}
          >
            <StarIcon width={14} height={14} filled={onlyFavorites} />
            Favorit
          </button>

          {fuelFilter !== 'all' && (
            <label className="toggle">
              <input
                type="checkbox"
                checked={includeLimited}
                onChange={(event) => setIncludeLimited(event.target.checked)}
              />
              Termasuk terbatas
            </label>
          )}

          {hasActiveFilters && (
            <button type="button" className="filter-chip" onClick={resetAllFilters}>
              Reset
            </button>
          )}
        </div>

        {gpsError && (
          <p className="field__error" role="status">
            {gpsError}
          </p>
        )}
      </div>
      </section>

      <section className="board-section" aria-labelledby="board-list-title">
        <div className="board-section__head">
          <div className="board-section__heading">
            <p className="board-section__eyebrow">Daftar SPBU</p>
            <h3 id="board-list-title" className="board-section__title">
              Status BBM terbaru di Samarinda
            </h3>
            <p className="board-section__hint">
              Diperbarui petugas. Data lebih dari 3 jam ditandai perlu verifikasi.
            </p>
          </div>
          <span className="board-section__meta">
            {filtered.length} dari {stations.length} SPBU
          </span>
        </div>

        <p className="sr-only" aria-live="polite">
          {isPending
            ? 'Memuat daftar SPBU…'
            : `${filtered.length} dari ${stations.length} SPBU${
                isFetching ? ', menyegarkan…' : ''
              }`}
        </p>

        <div className="mt-4">
          {isPending ? (
            <StationListSkeleton />
          ) : isError && stations.length === 0 ? (
            <EmptyState
              title="Gagal memuat data SPBU"
              text="Periksa koneksi Anda lalu coba lagi."
              action={
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => void refetch()}
                >
                  Coba lagi
                </button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title={stations.length === 0 ? 'Belum ada SPBU terdaftar' : 'Tidak ditemukan'}
              text={
                stations.length === 0
                  ? 'SPBU yang terdaftar akan muncul di sini.'
                  : 'Coba kata kunci lain atau ubah filter.'
              }
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={resetAllFilters}
                  >
                    Atur ulang filter
                  </button>
                ) : undefined
              }
            />
          ) : viewMode === 'map' ? (
            <StreetMap stations={filtered} fuelFilter={fuelFilter} userCoords={userCoords} />
          ) : (
            <div className="station-grid">
              {filtered.map((station, index) => (
                <Fragment key={station.id}>
                  {index > 0 && (
                    <div className="station-divider" aria-hidden="true">
                      <span className="station-divider__dot" />
                    </div>
                  )}
                  <StationCard
                    station={station}
                    now={now}
                    index={index}
                    distanceKm={getStationDistanceKm(station, userCoords)}
                    isFavorite={isFavorite(station.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                </Fragment>
              ))}
            </div>
          )}
        </div>
      </section>
    </section>
  )
}
