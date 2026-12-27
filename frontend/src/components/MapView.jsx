import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// simple round marker — avoids Leaflet's default icon path issue with bundlers
const dot = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #0a0f0d;box-shadow:0 0 0 2px ${color}55"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })

const COLORS = { Normal: '#58c2a0', Warning: '#e8b04b', Danger: '#e2604a' }

export default function MapView({ reports, height = 420 }) {
  const points = (reports || []).filter((r) => r.bridge?.lat && r.bridge?.lng)
  const center = points.length ? [points[0].bridge.lat, points[0].bridge.lng] : [26.8467, 80.9462]

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10" style={{ height }}>
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((r) => {
          const verdict = r.final_verdict || r.ai_verdict || 'Warning'
          return (
            <Marker key={r.id} position={[r.bridge.lat, r.bridge.lng]} icon={dot(COLORS[verdict] || '#e8b04b')}>
              <Popup>
                <strong>{r.bridge.name}</strong>
                <br />
                {r.bridge.area} — {verdict}
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
