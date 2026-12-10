import { FUEL_TYPES, type FuelType } from '../lib/constants'
import type { Station } from '../lib/backend/types'

const pricesByFuel: Record<FuelType, number> = {
  pertalite: 10_000,
  pertamax: 16_300,
  pertamax_turbo: 20_000,
  solar: 6_800,
  dexlite: 24_200,
}

const labelsByFuel: Record<FuelType, string> = {
  pertalite: 'Pertalite',
  pertamax: 'Pertamax',
  pertamax_turbo: 'Pertamax Turbo',
  solar: 'Biosolar Subsidi',
  dexlite: 'Dexlite',
}

const sourceUrl =
  'https://kaltim.tribunnews.com/tribun-etam/1177385/harga-bbm-kaltim-dan-daerah-lainnya-hari-ini-kamis-10-desember-2026-cek-pertamax-hingga-pertalite'

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

interface FuelPriceKpiProps {
  stations: Pick<Station, 'fuel_stocks'>[]
}

export function FuelPriceKpi({ stations }: FuelPriceKpiProps) {
  const fuels = FUEL_TYPES.flatMap(({ key }) => {
    const stationCount = stations.filter((station) =>
      station.fuel_stocks.some((stock) => stock.fuel_type === key),
    ).length

    return stationCount > 0
      ? [{ key, name: labelsByFuel[key], price: pricesByFuel[key], stationCount }]
      : []
  })

  if (fuels.length === 0) return null

  return (
    <section className="fuel-price-kpi" aria-labelledby="fuel-price-kpi-title">
      <div className="fuel-price-kpi__heading">
        <div>
          <p className="fuel-price-kpi__eyebrow">Acuan Kalimantan Timur</p>
          <h2 id="fuel-price-kpi-title" className="fuel-price-kpi__title">
            Harga BBM per liter
          </h2>
        </div>
        <p className="fuel-price-kpi__date">Acuan 10 Desember 2026</p>
      </div>

      <dl className="fuel-price-kpi__grid">
        {fuels.map(({ key, name, price, stationCount }) => (
          <div className="fuel-price-kpi__item" key={key}>
            <dt>{name}</dt>
            <dd>{rupiah.format(price)}</dd>
            <p className="fuel-price-kpi__coverage">
              Tercatat di {stationCount} SPBU
            </p>
          </div>
        ))}
      </dl>

      <p className="fuel-price-kpi__source">
        Harga acuan provinsi, bukan harga real-time tiap SPBU. Sumber:{' '}
        <a href={sourceUrl}>Tribun Kaltim</a>.
      </p>
    </section>
  )
}
