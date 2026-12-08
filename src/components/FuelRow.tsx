import { fuelLabel } from '../lib/constants'
import { relativeTimeId } from '../lib/time'
import type { FuelStock } from '../lib/backend/types'
import { StatusPill } from './StatusPill'

interface FuelRowProps {
  stock: FuelStock
  now: number
}

export function FuelRow({ stock, now }: FuelRowProps) {
  return (
    <div className="fuel-row">
      <span className="fuel-row__label">
        <span className={`fuel-dot fuel-dot--${stock.fuel_type}`} aria-hidden="true" />
        {fuelLabel(stock.fuel_type)}
      </span>
      <span className="fuel-row__status">
        <StatusPill status={stock.status} />
      </span>
      <span className="fuel-row__age">
        {stock.status === 'unknown'
          ? 'Belum ada data'
          : relativeTimeId(stock.updated_at, now)}
      </span>
    </div>
  )
}
