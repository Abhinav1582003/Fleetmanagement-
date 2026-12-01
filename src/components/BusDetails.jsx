import { Clock3, Gauge, MapPin, Phone, Radio, X, Cctv } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useBuses, useConductors, useDrivers, useRoutes } from '../context/AppDataContext'
import { useCameras } from '../context/CameraContext'

function formatUpdated(value) {
  if (!value) return 'Just now · simulated'
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function BusDetails({ bus, onClose }) {
  const { setSelectedBusId } = useBuses()
  const { selectBus } = useCameras()
  const navigate = useNavigate()
  const { drivers } = useDrivers()
  const { conductors } = useConductors()
  const { routes } = useRoutes()
  if (!bus) return null
  const driver = drivers.find((item) => item.id === bus.driverId)
  const conductor = conductors.find((item) => item.id === bus.conductorId)
  const route = routes.find((item) => item.id === bus.routeId)
  const close = onClose || (() => setSelectedBusId(null))
  return (
    <aside className="bus-details-panel">
      <div className="details-heading"><div><span className="eyebrow">VEHICLE DETAILS</span><h2>{bus.number}</h2></div><button className="icon-button" onClick={close} aria-label="Close bus details"><X size={19} /></button></div>
      <div className="details-bus-identity"><div className="bus-avatar"><span className={`status-pip status-${bus.status.toLowerCase()}`} /><strong>{bus.number.replace('BUS ', '')}</strong></div><div><strong>{bus.model || 'School bus'}</strong><span>{bus.registration}</span></div><span className={`status-pill status-pill-${bus.status.toLowerCase()}`}>{bus.status}</span></div>
      <section className="details-section"><h3>Bus information</h3><div className="details-grid">
        <div><span>Registration number</span><strong>{bus.registration || '—'}</strong></div>
        <div><span>Bus capacity</span><strong>{bus.capacity || '—'} seats</strong></div>
        <div><span>Assigned route</span><strong>{route?.name || 'Unassigned'}</strong></div>
        <div><span>GPS device</span><strong>{bus.gpsId || 'Not set'}</strong></div>
      </div></section>
      <section className="details-section"><h3>Driver</h3>{driver ? <div className="person-row"><div className="person-avatar">{driver.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div className="person-meta"><strong>{driver.name}</strong><span>License {driver.license}</span></div><a className="call-button" href={`tel:${driver.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${driver.name}`}><Phone size={15} /></a></div> : <div className="muted-empty">No driver assigned</div>}</section>
      <section className="details-section"><h3>Conductor</h3>{conductor ? <div className="person-row"><div className="person-avatar person-avatar-purple">{conductor.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div className="person-meta"><strong>{conductor.name}</strong><span>{conductor.phone}</span></div><a className="call-button" href={`tel:${conductor.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${conductor.name}`}><Phone size={15} /></a></div> : <div className="muted-empty">No conductor assigned</div>}</section>
      <section className="details-section tracking-details"><h3><Radio size={15} /> Tracking information</h3><div className="tracking-coordinate"><MapPin size={16} /><div><span>Current coordinates</span><strong>{bus.position?.[0]?.toFixed(5) || '—'}, {bus.position?.[1]?.toFixed(5) || '—'}</strong></div></div><div className="tracking-facts"><div><Gauge size={16} /><span><b>{bus.speed || 0}</b> km/h</span></div><div><Clock3 size={15} /><span>{formatUpdated(bus.updatedAt)}</span></div></div><p className="simulation-note">Location is simulated for demonstration and is not connected to a physical GPS device.</p></section>
      <button className="button button-primary bus-cameras-button" onClick={() => { selectBus(bus.id); navigate('/cameras') }}><Cctv size={16} /> View bus cameras</button>
    </aside>
  )
}
