'use client'
import { useEffect, useRef } from 'react'
import { ARR_COLORS, stars } from '@/lib/utils'

function popupHtml(b) {
  const color = ARR_COLORS[(b.arrondissement || 1) - 1]
  const price = '€'.repeat(b.price_range || 1)
  return `
    <div style="width:230px;font-family:'Helvetica Neue',Arial,sans-serif;overflow:hidden">
      <div style="height:52px;background:linear-gradient(135deg,${color}cc,${color}55);display:flex;align-items:flex-end;padding:0.5rem 0.75rem">
        <span style="color:rgba(255,255,255,0.85);font-size:0.62rem;text-transform:uppercase;letter-spacing:0.1em">
          ${b.arrondissement}e arr. · ${b.cuisine_type || ''}
        </span>
      </div>
      <div style="padding:0.85rem">
        <strong style="font-family:Georgia,serif;font-size:0.95rem;display:block;margin-bottom:0.35rem;color:#0a0a0a;line-height:1.3">${b.name}</strong>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem">
          <span style="color:#c0392b;font-size:0.82rem">${stars(b.rating)} <span style="font-size:0.72rem;color:#6b6460">${b.rating ?? ''}</span></span>
          <span style="color:#6b6460;font-size:0.8rem">${price}</span>
        </div>
        ${b.address ? `<p style="color:#a09890;font-size:0.7rem;margin:0 0 0.7rem;line-height:1.4">${b.address}</p>` : ''}
        <a href="/bistros/${b.slug}" style="display:block;text-align:center;background:#c0392b;color:white;padding:0.42rem;font-size:0.68rem;text-transform:uppercase;letter-spacing:0.1em;text-decoration:none">
          Voir la fiche →
        </a>
      </div>
    </div>`
}

function injectStyles() {
  if (document.getElementById('lf-styles')) return
  const s = document.createElement('style')
  s.id = 'lf-styles'
  s.textContent = `
    @keyframes pulse-ring {
      0%   { transform:scale(0.5);opacity:1 }
      100% { transform:scale(2.5);opacity:0 }
    }
    .u-ring { width:18px;height:18px;border-radius:50%;background:rgba(37,99,235,.3);
      animation:pulse-ring 1.8s ease-out infinite;position:absolute;
      top:50%;left:50%;margin:-9px 0 0 -9px; }
    .u-dot  { width:14px;height:14px;background:#2563eb;border-radius:50%;
      border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,.35);position:relative;z-index:2; }
    .leaflet-popup-content-wrapper { border-radius:0!important;padding:0!important;box-shadow:0 4px 20px rgba(0,0,0,.15)!important; }
    .leaflet-popup-content { margin:0!important; }
    .leaflet-popup-tip-container { display:none; }
  `
  document.head.appendChild(s)
}

export default function MapView({
  bistros = [],
  center = [48.8566, 2.3522],
  zoom = 13,
  userPosition = null,
  pinPosition = null,
  onMarkerClick,
  onMapClick,
}) {
  const containerRef  = useRef(null)
  const mapRef        = useRef(null)
  const lRef          = useRef(null)
  const markersRef    = useRef([])
  const userMarkerRef = useRef(null)
  const userCircleRef = useRef(null)
  const pinMarkerRef  = useRef(null)

  const onMapClickRef    = useRef(onMapClick)
  const onMarkerClickRef = useRef(onMarkerClick)
  useEffect(() => { onMapClickRef.current    = onMapClick    }, [onMapClick])
  useEffect(() => { onMarkerClickRef.current = onMarkerClick }, [onMarkerClick])

  const bistrosRef = useRef(bistros)
  useEffect(() => { bistrosRef.current = bistros }, [bistros])

  function renderBistroMarkers(L, map, list) {
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    list.forEach(b => {
      if (!b.latitude || !b.longitude) return
      const color = ARR_COLORS[(b.arrondissement || 1) - 1]
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:13px;height:13px;background:${color};border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,.4)"></div>`,
        iconSize: [13, 13], iconAnchor: [6, 6], popupAnchor: [0, -10],
      })
      const marker = L.marker([b.latitude, b.longitude], { icon })
      marker.bindPopup(popupHtml(b), { maxWidth: 250, minWidth: 230 })
      marker.on('click', () => onMarkerClickRef.current?.(b))
      marker.addTo(map)
      markersRef.current.push(marker)
    })

    if (list.length > 1) {
      const valid = list.filter(b => b.latitude && b.longitude)
      if (valid.length) {
        map.fitBounds(
          L.latLngBounds(valid.map(b => [b.latitude, b.longitude])),
          { padding: [60, 60], maxZoom: 15 }
        )
      }
    }
  }

  // ── 1. Init carte ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return
    let cancelled = false

    import('leaflet').then(mod => {
      if (cancelled) return
      const L = mod.default
      injectStyles()

      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }
      if (containerRef.current._leaflet_id) delete containerRef.current._leaflet_id

      const map = L.map(containerRef.current, { zoomControl: false }).setView(center, zoom)
      mapRef.current = map
      lRef.current   = L

      L.control.zoom({ position: 'bottomright' }).addTo(map)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '© <a href="https://openstreetmap.org">OSM</a> © <a href="https://carto.com">CARTO</a>',
        maxZoom: 19,
      }).addTo(map)

      map.on('click', e => onMapClickRef.current?.(e.latlng.lat, e.latlng.lng))

      renderBistroMarkers(L, map, bistrosRef.current)
    })

    return () => {
      cancelled = true
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }
      lRef.current = null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── 2. Mise à jour marqueurs bistros ─────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !lRef.current) return
    renderBistroMarkers(lRef.current, mapRef.current, bistros)
  }, [bistros]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── 3. Position utilisateur ───────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !lRef.current) return
    const L = lRef.current

    userMarkerRef.current?.remove()
    userCircleRef.current?.remove()
    userMarkerRef.current = null
    userCircleRef.current = null

    if (!userPosition) return

    const icon = L.divIcon({
      className: '',
      html: `<div style="position:relative;width:14px;height:14px;display:flex;align-items:center;justify-content:center">
        <div class="u-ring"></div><div class="u-dot"></div></div>`,
      iconSize: [14, 14], iconAnchor: [7, 7],
    })
    userMarkerRef.current = L.marker(userPosition, { icon, zIndexOffset: 1000 })
      .bindPopup('<div style="padding:.5rem;font-size:.8rem;font-family:Georgia,serif">Vous êtes ici</div>')
      .addTo(mapRef.current)
    userCircleRef.current = L.circle(userPosition, {
      radius: 80, color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.08, weight: 1,
    }).addTo(mapRef.current)
    mapRef.current.setView(userPosition, 15, { animate: true, duration: 0.8 })
  }, [userPosition])

  // ── 4. Marqueur adresse recherchée ────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !lRef.current) return
    const L = lRef.current

    pinMarkerRef.current?.remove()
    pinMarkerRef.current = null

    if (!pinPosition) return

    const icon = L.divIcon({
      className: '',
      html: `<div style="width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-top:16px solid #c0392b"></div>`,
      iconSize: [16, 16], iconAnchor: [8, 16],
    })
    pinMarkerRef.current = L.marker(pinPosition, { icon, zIndexOffset: 900 })
      .bindPopup(`<div style="padding:.5rem;font-size:.8rem;font-family:Georgia,serif">${pinPosition[2] || 'Adresse recherchée'}</div>`)
      .addTo(mapRef.current)
      .openPopup()
    mapRef.current.setView(pinPosition, 15, { animate: true, duration: 0.8 })
  }, [pinPosition])

  // ── 5. Recentrage externe ─────────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || userPosition || pinPosition) return
    mapRef.current.setView(center, zoom, { animate: true })
  }, [center, zoom, userPosition, pinPosition])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}
