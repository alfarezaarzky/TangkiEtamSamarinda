import { useState } from 'react'
import type { Station } from '../lib/backend/types'
import { useStationPhoto } from '../lib/photos'

/**
 * Media halaman detail: foto unggahan petugas (bila ada), lalu peta jalan.
 * Tanpa ilustrasi generik — bila foto tidak ada, cukup peta.
 */
export function StationMedia({ station }: { station: Station }) {
  const { latitude: lat, longitude: lon } = station
  const uploaded = useStationPhoto(station)
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null)
  const photo = uploaded && uploaded !== failedPhoto ? uploaded : null

  return (
    <>
      {photo && (
        <figure className="detail-photo">
          <img
            src={photo}
            alt={`Foto SPBU ${station.name}`}
            onError={() => setFailedPhoto(photo)}
            loading="lazy"
            data-parallax-speed="0.045"
            data-parallax-max="26"
          />
          <figcaption>Foto terbaru SPBU</figcaption>
        </figure>
      )}
      <section className="station-map" aria-label="Peta lokasi SPBU">
        {lat != null && lon != null ? (
          <>
            <div className="station-map__bar">
              <span>Peta jalan · OpenStreetMap</span>
              <a
                href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka peta lebih besar
              </a>
            </div>
            <iframe
              className="station-map__frame"
              title={`Peta ${station.name}`}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.004}%2C${lat - 0.0025}%2C${lon + 0.004}%2C${lat + 0.0025}&layer=mapnik&marker=${lat}%2C${lon}`}
              loading="lazy"
            />
          </>
        ) : (
          <p className="station-map__empty">
            Lokasi SPBU ini belum memiliki koordinat.
          </p>
        )}
      </section>
    </>
  )
}
