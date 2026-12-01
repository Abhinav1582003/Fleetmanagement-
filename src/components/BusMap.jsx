import { useEffect } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import { LocateFixed, Minus, Plus, Radio, Route as RouteIcon } from 'lucide-react'
import { statusColors } from '../data/mockData'
import { useBuses, useRoutes } from '../context/AppDataContext'

function MapController({ selectedBus, locateAllToken, followSelected }) {
  const map = useMap()
  useEffect(() => {
    if (selectedBus?.position) map.flyTo(selectedBus.position, Math.max(map.getZoom(), 14), { duration: 0.7 })
  }, [selectedBus?.id, map])
  useEffect(() => {
    if (followSelected && selectedBus?.position) map.panTo(selectedBus.position, { animate: true, duration: 0.45 })
  }, [followSelected, selectedBus?.position?.[0], selectedBus?.position?.[1], map])
  useEffect(() => {
    if (locateAllToken) map.flyTo([12.975, 77.594], 12, { duration: 0.6 })
  }, [locateAllToken, map])
  useEffect(() => {
    const zoomIn = () => map.zoomIn()
    const zoomOut = () => map.zoomOut()
    const locate = () => map.flyTo([12.975, 77.594], 12, { duration: 0.6 })
    document.addEventListener('fleetly-zoom-in', zoomIn)
    document.addEventListener('fleetly-zoom-out', zoomOut)
    document.addEventListener('fleetly-locate-all', locate)
    return () => {
      document.removeEventListener('fleetly-zoom-in', zoomIn)
      document.removeEventListener('fleetly-zoom-out', zoomOut)
      document.removeEventListener('fleetly-locate-all', locate)
    }
  }, [map])
  return null
}

function BusMarker({ bus, selected }) {
  const { setSelectedBusId } = useBuses()
  const color = statusColors[bus.status] || statusColors.Offline
  const markerNumber = bus.number.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
  const icon = L.divIcon({
    className: 'bus-marker-wrapper',
    html: `<div class="bus-marker ${selected ? 'bus-marker-selected' : ''}" style="--marker-color:${color}"><span class="marker-pulse"></span><span class="marker-label">${markerNumber.replace(' ', '<br/>')}</span></div>`,
    iconSize: [54, 46],
    iconAnchor: [27, 23],
  })
  return (
    <Marker position={bus.position} icon={icon} eventHandlers={{ click: () => setSelectedBusId(bus.id) }}>
      <Tooltip direction="top" offset={[0, -20]} opacity={1} permanent={false}>{bus.number} · {bus.status}</Tooltip>
    </Marker>
  )
}

export default function BusMap({ buses, selectedBus, locateAllToken, followSelected, compact = false }) {
  const { routes } = useRoutes()
  const trackedBuses = buses.filter((bus) => bus.status !== 'Offline')
  return (
    <div className={`map-shell ${compact ? 'map-shell-compact' : ''}`}>
      <MapContainer center={[12.975, 77.594]} zoom={12} scrollWheelZoom className="leaflet-map" zoomControl={false}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {routes.map((route) => route.path?.length > 1 && <Polyline key={route.id} positions={route.path} pathOptions={{ color: '#5983ec', weight: 3, opacity: 0.45, dashArray: '7 8' }} />)}
        {buses.filter((bus) => bus.position?.length === 2).map((bus) => <BusMarker key={bus.id} bus={bus} selected={selectedBus?.id === bus.id} />)}
        <MapController selectedBus={selectedBus} locateAllToken={locateAllToken} followSelected={followSelected} />
      </MapContainer>
      {!compact && (
        <>
          <div className="map-zoom-controls">
            <button onClick={() => document.dispatchEvent(new Event('fleetly-zoom-in'))} aria-label="Zoom in"><Plus size={18} /></button>
            <button onClick={() => document.dispatchEvent(new Event('fleetly-zoom-out'))} aria-label="Zoom out"><Minus size={18} /></button>
          </div>
          <div className="map-legend">
            <strong>Fleet status</strong>
            <span><i className="legend-dot running" /> Running</span><span><i className="legend-dot stopped" /> Stopped</span><span><i className="legend-dot offline" /> Offline</span>
          </div>
          <div className="map-live-indicator"><i /><Radio size={14} /> Simulated GPS · {trackedBuses.length} active signals</div>
          <div className="map-route-badge"><RouteIcon size={14} /> Simulated routes</div>
        </>
      )}
    </div>
  )
}
