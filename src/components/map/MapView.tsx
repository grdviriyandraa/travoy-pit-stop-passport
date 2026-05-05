'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getRestAreaTypeColor, getRestAreaTypeLabel } from '@/lib/utils'

interface MapViewProps {
  restAreas: any[]
  onMarkerClick: (restArea: any) => void
  userLocation?: [number, number]
}

const STATUS_COLORS: Record<string, string> = {
  locked:    '#6b7280',
  available: '#2563eb',
  visited:   '#0ea5e9',
  completed: '#16a34a',
}

const STATUS_LABEL: Record<string, string> = {
  locked:    'Locked',
  available: 'Available',
  visited:   'Visited',
  completed: 'Completed',
}

const TYPE_EMOJI: Record<string, string> = {
  REST_AREA:   '🏪',
  TOLL_GATE:   '🚧',
  SPBU:        '⛽',
  TENANT:      '☕',
  INTERCHANGE: '🔄',
}

const TYPE_SVG_COLOR: Record<string, string> = {
  REST_AREA:   '#0e2cba',
  TOLL_GATE:   '#dc2626',
  SPBU:        '#16a34a',
  TENANT:      '#d97706',
  INTERCHANGE: '#7c3aed',
}

// ── Build popup HTML ──────────────────────────────────────────────────────
function buildPopupHTML(ra: any): string {
  const statusColor = STATUS_COLORS[ra.status ?? 'available']
  const statusLabel = STATUS_LABEL[ra.status ?? 'available']
  const typeColor   = TYPE_SVG_COLOR[ra.type] ?? '#0e2cba'
  const emoji       = TYPE_EMOJI[ra.type] ?? '📍'
  const chips = (ra.facilities ?? []).slice(0, 5).map((f: string) =>
    `<span style="
      display:inline-block;
      background:${typeColor}18;
      color:${typeColor};
      font-size:10px;padding:2px 7px;
      border-radius:20px;font-weight:700;
      border:1px solid ${typeColor}30;
    ">${f}</span>`
  ).join('')

  const statusDot = `<span style="
    display:inline-block;width:8px;height:8px;
    border-radius:50%;background:${statusColor};
    margin-right:5px;vertical-align:middle;
  "></span>`

  return `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;width:220px;padding:2px 0;">
  <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
    <div style="
      width:44px;height:44px;border-radius:12px;
      background:${typeColor}18;border:2px solid ${typeColor}30;
      display:flex;align-items:center;justify-content:center;
      font-size:22px;flex-shrink:0;
    ">${emoji}</div>
    <div style="flex:1;min-width:0;">
      <p style="margin:0;font-weight:800;font-size:13px;color:#111827;line-height:1.3;word-wrap:break-word;">${ra.name}</p>
      <p style="margin:2px 0 0;font-size:11px;color:#9ca3af;font-weight:500;">
        KM ${ra.km} &nbsp;·&nbsp; ${getRestAreaTypeLabel(ra.type)}
      </p>
    </div>
  </div>
  ${ra.description ? `<p style="margin:0 0 8px;font-size:11px;color:#6b7280;line-height:1.5;">${ra.description}</p>` : ''}
  ${chips ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px;">${chips}</div>` : ''}
  <div style="
    display:flex;align-items:center;justify-content:space-between;
    padding-top:8px;border-top:1px solid #f1f5f9;
  ">
    <div style="font-size:11px;color:#6b7280;font-weight:600;">
      ${statusDot}${statusLabel}
    </div>
    ${ra.checkinCount > 0
      ? `<span style="font-size:10px;background:#f0fdf4;color:#16a34a;border-radius:20px;padding:2px 8px;font-weight:700;border:1px solid #bbf7d0;">${ra.checkinCount}× check-in</span>`
      : ''
    }
  </div>
  <div style="
    margin-top:8px;background:linear-gradient(135deg,#0e2cba,#1e40af);
    border-radius:8px;padding:7px 12px;
    font-size:11px;color:white;font-weight:700;
    text-align:center;cursor:pointer;letter-spacing:0.3px;
  ">Klik untuk Check-In →</div>
</div>`
}

// ── Build SVG marker icon ─────────────────────────────────────────────────
function buildMarkerSVG(ra: any): string {
  const status    = ra.status ?? 'available'
  const isLocked  = status === 'locked'
  const bgColor   = STATUS_COLORS[status]
  const typeColor = TYPE_SVG_COLOR[ra.type] ?? '#0e2cba'
  const emoji     = TYPE_EMOJI[ra.type] ?? '📍'
  const isMain    = ra.type === 'REST_AREA'
  const size      = isMain ? 42 : ra.type === 'TOLL_GATE' ? 36 : 32

  // Drop-shadow color
  const shadow = status === 'completed' ? '#16a34a40'
               : status === 'visited'   ? '#0ea5e940'
               : `${typeColor}40`

  const badgeHTML = ra.checkinCount > 1
    ? `<div style="position:absolute;top:-5px;right:-5px;
        width:16px;height:16px;background:#f59e0b;border:2px solid white;
        border-radius:50%;display:flex;align-items:center;justify-content:center;
        font-size:8px;font-weight:900;color:white;">${ra.checkinCount}</div>`
    : ''

  const checkHTML = status === 'completed'
    ? `<div style="position:absolute;top:-5px;right:-5px;
        width:16px;height:16px;background:#16a34a;border:2px solid white;
        border-radius:50%;display:flex;align-items:center;justify-content:center;
        font-size:9px;color:white;">✓</div>`
    : ''

  return `
    <div style="position:relative;width:${size}px;height:${size + 10}px;cursor:pointer;">
      <!-- Pin shadow -->
      <div style="
        position:absolute;bottom:0;left:50%;transform:translateX(-50%);
        width:${size * 0.5}px;height:6px;
        background:rgba(0,0,0,0.15);border-radius:50%;
        filter:blur(2px);
      "></div>
      <!-- Pin body -->
      <div style="
        width:${size}px;height:${size}px;
        background:${bgColor};
        border:3px solid white;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:0 4px 14px ${shadow}, 0 2px 4px rgba(0,0,0,0.15);
        display:flex;align-items:center;justify-content:center;
        ${isLocked ? 'filter:grayscale(0.7);opacity:0.65;' : ''}
        position:relative;
      ">
        <span style="transform:rotate(45deg);font-size:${isMain ? 18 : 14}px;line-height:1;">${emoji}</span>
      </div>
      ${badgeHTML || checkHTML}
    </div>`
}

// ── Toll road sign SVG marker ─────────────────────────────────────────────
function buildTollSignHTML(km: number): string {
  return `
    <div style="
      background:linear-gradient(135deg,#0e2cba,#1e40af);
      color:white;border-radius:6px;padding:3px 7px;
      font-size:10px;font-weight:900;
      border:2px solid white;
      box-shadow:0 2px 8px rgba(14,44,186,0.4);
      white-space:nowrap;font-family:-apple-system,sans-serif;
    ">🛣️ KM ${km}</div>`
}

export function MapView({ restAreas, onMarkerClick, userLocation }: MapViewProps) {
  const mapRef         = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef     = useRef<any[]>([])
  const [isClient,  setIsClient]  = useState(false)
  const [mapReady,  setMapReady]  = useState(false)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => { setIsClient(true) }, [])

  // ── Init Leaflet map ────────────────────────────────────────────────────
  useEffect(() => {
    if (!isClient || mapInstanceRef.current) return
    let mounted = true

    ;(async () => {
      const L = (await import('leaflet')).default

      // Fix default icon path issue with webpack
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      if (!mounted || !mapRef.current) return

      const map = L.map(mapRef.current, {
        center: [-6.3, 107.2],
        zoom: 11,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: true,
        maxZoom: 18,
        minZoom: 8,
      })

      // ── Google Maps-style tile (OpenStreetMap + Humanitarian style) ──
      // Primary: Google Maps Roads (requires API key in prod, use OSM fallback)
      // We use Esri World Street Map — most similar to Google Maps, no key needed
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
          attribution: 'Tiles © Esri &mdash; Source: Esri, HERE, Garmin, USGS',
        }
      ).addTo(map)

      // Attribution
      L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map)

      // Custom zoom control
      L.control.zoom({ position: 'bottomright' }).addTo(map)

      // Scale control
      L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map)

      mapInstanceRef.current = map
      setMapReady(true)
    })()

    return () => { mounted = false }
  }, [isClient])

  // ── Draw markers + route ─────────────────────────────────────────────────
  const refreshMarkers = useCallback(async () => {
    if (!mapReady || !mapInstanceRef.current || restAreas.length === 0) return
    const L   = (await import('leaflet')).default
    const map = mapInstanceRef.current

    // Clear old
    markersRef.current.forEach(m => { try { m.remove() } catch {} })
    markersRef.current = []

    // ── Toll road polyline ──────────────────────────────────────────────
    const sorted = [...restAreas]
      .filter(ra => ra.route === 'Jakarta-Cikampek')
      .sort((a, b) => a.km - b.km)
    const coords = sorted.map((ra): [number, number] => [ra.lat, ra.lng])

    if (coords.length > 1) {
      // Wide glow
      const glow = L.polyline(coords, { color: '#0e2cba', weight: 16, opacity: 0.07 }).addTo(map)
      // Outer casing (white border of road)
      const casing = L.polyline(coords, { color: '#ffffff', weight: 9, opacity: 0.9 }).addTo(map)
      // Orange/yellow center highway line
      const highway = L.polyline(coords, { color: '#f59e0b', weight: 5, opacity: 0.85 }).addTo(map)
      // Blue dashed center line (toll marking)
      const dashed  = L.polyline(coords, { color: '#0e2cba', weight: 2.5, opacity: 0.7, dashArray: '14 8' }).addTo(map)
      markersRef.current.push(glow, casing, highway, dashed)

      // ── KM milestone markers ──────────────────────────────────────────
      const milestoneKMs = [0, 19, 34, 57, 72, 83, 88]
      sorted
        .filter(ra => milestoneKMs.includes(ra.km) && ra.type !== 'TENANT')
        .forEach(ra => {
          const icon = L.divIcon({
            html: buildTollSignHTML(ra.km),
            className: '',
            iconSize:   [60, 24],
            iconAnchor: [30, -14],
          })
          const lbl = L.marker([ra.lat + 0.004, ra.lng], { icon, interactive: false, zIndexOffset: 0 })
            .addTo(map)
          markersRef.current.push(lbl)
        })

      // ── Direction arrows along route ──────────────────────────────────
      if (coords.length >= 2) {
        const midIdx = Math.floor(coords.length / 2)
        const midPt  = coords[midIdx]
        const nxtPt  = coords[Math.min(midIdx + 1, coords.length - 1)]
        const angle  = Math.atan2(nxtPt[1] - midPt[1], nxtPt[0] - midPt[0]) * 180 / Math.PI

        const arrowIcon = L.divIcon({
          html: `<div style="
            transform:rotate(${angle}deg);
            color:#0e2cba;font-size:18px;
            filter:drop-shadow(0 1px 2px rgba(0,0,0,0.3));
            line-height:1;
          ">➤</div>`,
          className: '',
          iconSize: [20, 20], iconAnchor: [10, 10],
        })
        const arrow = L.marker(midPt, { icon: arrowIcon, interactive: false, zIndexOffset: 10 }).addTo(map)
        markersRef.current.push(arrow)
      }
    }

    // ── Rest area / location markers ────────────────────────────────────
    restAreas.forEach(ra => {
      const isMain = ra.type === 'REST_AREA'
      const size   = isMain ? 42 : ra.type === 'TOLL_GATE' ? 36 : 32

      const icon = L.divIcon({
        html: buildMarkerSVG(ra),
        className: '',
        iconSize:   [size, size + 10],
        iconAnchor: [size / 2, size + 10],
      })

      const marker = L.marker([ra.lat, ra.lng], {
        icon,
        zIndexOffset: isMain ? 500 : ra.type === 'TOLL_GATE' ? 300 : 100,
        riseOnHover: true,
        riseOffset:  300,
      })
        .addTo(map)
        .on('click', () => onMarkerClick(ra))

      // Hover popup
      marker.bindPopup(buildPopupHTML(ra), {
        maxWidth:    260,
        closeButton: false,
        className:   'travoy-popup',
        offset:      [0, -(size + 10)],
        autoPan:     false,
      })

      marker.on('mouseover', function (this: any) {
        this.openPopup()
        this.getElement()!.style.filter = 'brightness(1.12)'
      })
      marker.on('mouseout', function (this: any) {
        this.closePopup()
        this.getElement()!.style.filter = ''
      })

      markersRef.current.push(marker)
    })

    // ── User location "You are here" ────────────────────────────────────
    if (userLocation) {
      // Accuracy circle
      const circle = L.circle(userLocation, {
        radius: 800,
        color: '#1d4ed8', weight: 1.5, opacity: 0.5,
        fillColor: '#3b82f6', fillOpacity: 0.08,
        dashArray: '6 4',
      }).addTo(map)

      // Pulsing dot
      const dotHTML = `
        <div style="position:relative;width:24px;height:24px;">
          <!-- Outer pulse ring -->
          <div style="
            position:absolute;inset:-6px;
            border-radius:50%;
            background:rgba(29,78,216,0.18);
            animation:travoy-pulse 2s ease-out infinite;
          "></div>
          <!-- Mid ring -->
          <div style="
            position:absolute;inset:-2px;
            border-radius:50%;
            background:rgba(29,78,216,0.25);
            animation:travoy-pulse 2s ease-out infinite 0.3s;
          "></div>
          <!-- White border -->
          <div style="
            position:absolute;inset:0;
            border-radius:50%;background:white;
            box-shadow:0 2px 10px rgba(0,0,0,0.2);
          "></div>
          <!-- Blue fill -->
          <div style="
            position:absolute;inset:3px;
            border-radius:50%;background:#1d4ed8;
          "></div>
          <!-- White center dot -->
          <div style="
            position:absolute;
            top:50%;left:50%;
            transform:translate(-50%,-50%);
            width:5px;height:5px;
            border-radius:50%;background:white;
          "></div>
        </div>`

      const userIcon = L.divIcon({
        html: dotHTML,
        className: '',
        iconSize:   [24, 24],
        iconAnchor: [12, 12],
      })

      const userMarker = L.marker(userLocation, {
        icon: userIcon,
        zIndexOffset: 2000,
        interactive: true,
      }).addTo(map)

      userMarker.bindTooltip(`
        <div style="font-family:-apple-system,sans-serif;text-align:center;padding:2px 0;">
          <strong style="font-size:12px;color:#1d4ed8;">📍 Kamu di sini</strong><br>
          <span style="font-size:10px;color:#6b7280;">KM 57 · Karawang Barat</span>
        </div>`,
        {
          permanent: false,
          direction: 'top',
          className: 'travoy-user-tooltip',
          offset: [0, -18],
        }
      )

      // "You are here" permanent label
      const labelHTML = `
        <div style="
          background:white;border:2px solid #1d4ed8;
          border-radius:20px;padding:3px 10px;
          font-size:11px;font-weight:800;color:#1d4ed8;
          box-shadow:0 2px 8px rgba(29,78,216,0.25);
          white-space:nowrap;font-family:-apple-system,sans-serif;
          pointer-events:none;
        ">📍 Kamu di sini</div>`

      const labelIcon = L.divIcon({
        html: labelHTML, className: '',
        iconSize: [110, 28], iconAnchor: [55, 42],
      })

      const labelMarker = L.marker(userLocation, {
        icon: labelIcon,
        zIndexOffset: 1999,
        interactive: false,
      }).addTo(map)

      markersRef.current.push(circle, userMarker, labelMarker)
    }

    setMapLoaded(true)
  }, [mapReady, restAreas, onMarkerClick, userLocation])

  useEffect(() => { refreshMarkers() }, [refreshMarkers])

  if (!isClient) return (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="w-10 h-10 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin mx-auto mb-3" />
        <p className="text-gray-400 text-sm">Memuat peta...</p>
      </div>
    </div>
  )

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Leaflet styles injected inline to guarantee loading */}
      <style>{`
        @import url('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');

        @keyframes travoy-pulse {
          0%   { transform:scale(0.8); opacity:0.8; }
          100% { transform:scale(2.5); opacity:0;   }
        }

        /* Popup */
        .travoy-popup .leaflet-popup-content-wrapper {
          border-radius: 16px !important;
          box-shadow: 0 10px 40px rgba(14,44,186,0.18), 0 3px 10px rgba(0,0,0,0.1) !important;
          border: 1px solid rgba(14,44,186,0.12) !important;
          padding: 0 !important;
          overflow: hidden;
        }
        .travoy-popup .leaflet-popup-content {
          margin: 14px 14px 14px 14px !important;
          min-width: 200px !important;
        }
        .travoy-popup .leaflet-popup-tip-container { display:none !important; }

        /* User tooltip */
        .travoy-user-tooltip {
          background: white !important;
          border: 2px solid #1d4ed8 !important;
          border-radius: 8px !important;
          font-family: -apple-system, sans-serif !important;
          padding: 4px 10px !important;
          box-shadow: 0 4px 12px rgba(29,78,216,0.25) !important;
          font-size: 11px !important;
          color: #111 !important;
        }
        .travoy-user-tooltip::before { display: none !important; }

        /* Zoom control */
        .leaflet-control-zoom {
          border: none !important;
          border-radius: 12px !important;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0,0,0,0.12) !important;
        }
        .leaflet-control-zoom a {
          color: #1e3a8a !important;
          font-weight: 900 !important;
          font-size: 17px !important;
          border: none !important;
        }
        .leaflet-control-zoom a:hover {
          background: #eff6ff !important;
        }

        /* Scale */
        .leaflet-control-scale-line {
          border: 2px solid #1d4ed8 !important;
          border-top: none !important;
          color: #1d4ed8 !important;
          font-weight: 700 !important;
          font-size: 10px !important;
          background: white !important;
          padding: 1px 5px !important;
        }
      `}</style>

      {/* Map */}
      <div ref={mapRef} className="w-full h-full" />

      {/* ── Legend overlay ── */}
      <AnimatePresence>
        {mapLoaded && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="absolute top-4 left-4 z-[900] bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
            style={{ minWidth: 170 }}
          >
            {/* Header */}
            <div className="bg-primary-800 px-3 py-2">
              <p className="text-white text-[10px] font-black uppercase tracking-widest">🗺️ Legenda Peta</p>
            </div>

            <div className="p-3 space-y-3">
              {/* Status */}
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Status Marker</p>
                <div className="space-y-1.5">
                  {[
                    { color: '#2563eb', label: 'Available',  desc: 'Belum dikunjungi' },
                    { color: '#0ea5e9', label: 'Visited',    desc: 'Pernah check-in'  },
                    { color: '#16a34a', label: 'Completed',  desc: 'Stamp terkumpul'  },
                    { color: '#6b7280', label: 'Locked',     desc: 'Belum terbuka'    },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-2">
                      {/* Pin icon mini */}
                      <div style={{
                        width: 14, height: 14, borderRadius: '50% 50% 50% 0',
                        transform: 'rotate(-45deg)', background: item.color,
                        border: '2px solid white', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                        flexShrink: 0,
                      }} />
                      <div>
                        <span className="text-[10px] font-bold text-gray-700">{item.label}</span>
                        <span className="text-[9px] text-gray-400 ml-1">{item.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-100" />

              {/* Location types */}
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Tipe Lokasi</p>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
                  {[
                    { emoji: '🏪', label: 'Rest Area',    color: '#0e2cba' },
                    { emoji: '🚧', label: 'Gerbang Tol',  color: '#dc2626' },
                    { emoji: '⛽', label: 'SPBU',         color: '#16a34a' },
                    { emoji: '☕', label: 'Tenant',       color: '#d97706' },
                    { emoji: '🔄', label: 'Interchange',  color: '#7c3aed' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-1.5">
                      <span className="text-xs">{item.emoji}</span>
                      <span className="text-[10px] text-gray-600 font-medium leading-tight">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-100" />

              {/* Road line legend */}
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Jalur Tol</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-3 relative">
                    <div className="absolute inset-0 bg-white rounded border border-gray-200" />
                    <div className="absolute inset-y-1 inset-x-0 bg-amber-400 rounded-sm" />
                    <div className="absolute inset-y-1.5 inset-x-0 border-t-2 border-dashed border-primary-700 opacity-60" />
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap">Rute Tol</span>
                </div>

                <div className="flex items-center gap-2 mt-1.5">
                  <div className="w-8 h-4 bg-primary-800 rounded flex items-center justify-center text-white text-[8px] font-black">
                    KM 57
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium">Penanda KM</span>
                </div>

                <div className="flex items-center gap-2 mt-1.5">
                  <div className="relative w-5 h-5 flex items-center justify-center">
                    <div style={{
                      width: 14, height: 14, borderRadius: '50%',
                      background: 'white', border: '2px solid #1d4ed8',
                      position: 'relative',
                    }}>
                      <div style={{
                        position: 'absolute', inset: 3, borderRadius: '50%', background: '#1d4ed8',
                      }} />
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium">Posisi kamu</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Stats badge top-right ── */}
      <AnimatePresence>
        {mapLoaded && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute top-4 right-4 z-[900] bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
          >
            <div className="bg-primary-800 px-3 py-2">
              <p className="text-white text-[10px] font-black uppercase tracking-widest">📊 Live Stats</p>
            </div>
            <div className="p-3 space-y-2">
              {[
                { dot:'bg-blue-500',  label:'Available', n: restAreas.filter(r=>r.status==='available').length },
                { dot:'bg-sky-400',   label:'Visited',   n: restAreas.filter(r=>r.status==='visited').length   },
                { dot:'bg-green-500', label:'Completed', n: restAreas.filter(r=>r.status==='completed').length },
                { dot:'bg-gray-400',  label:'Locked',    n: restAreas.filter(r=>r.status==='locked').length    },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${item.dot}`} />
                    <span className="text-[10px] text-gray-500 font-medium">{item.label}</span>
                  </div>
                  <span className="text-[11px] font-black text-gray-800 tabular-nums">{item.n}</span>
                </div>
              ))}
              <div className="border-t border-gray-100 pt-2 mt-1">
                <div className="flex justify-between">
                  <span className="text-[10px] text-gray-400">Total</span>
                  <span className="text-[11px] font-black text-primary-800">{restAreas.length}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Hint bottom-center ── */}
      <AnimatePresence>
        {mapLoaded && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="absolute bottom-14 left-1/2 -translate-x-1/2 z-[900] pointer-events-none"
          >
            <div className="bg-black/55 backdrop-blur-sm text-white rounded-full px-4 py-1.5 text-[11px] font-medium flex items-center gap-2">
              <span>💡</span>
              <span>Hover untuk info · Klik marker untuk check-in</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
