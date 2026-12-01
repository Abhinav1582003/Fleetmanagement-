import { useLayoutEffect } from 'react'
import { Activity, ArrowRight, BusFront, CircleOff, UsersRound, UserRoundCheck, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'
import TrackingView from '../components/TrackingView'
import { useDashboard, useBuses, useDrivers, useRoutes } from '../context/AppDataContext'

export default function Dashboard() {
  const stats = useDashboard()
  const { buses, setSelectedBusId } = useBuses()
  const { drivers } = useDrivers()
  const { routes } = useRoutes()
  useLayoutEffect(() => {
    setSelectedBusId(null)
  }, [setSelectedBusId])

  return (
    <div className="dashboard-page">
      <div className="stats-grid">
        <StatCard label="Total buses" value={stats.totalBuses} note="Registered in fleet" icon={BusFront} tone="blue" />
        <StatCard label="Active buses" value={stats.activeBuses} note="Available for service" icon={Activity} tone="green" />
        <StatCard label="Currently running" value={stats.runningBuses} note="On route right now" icon={Zap} tone="amber" />
        <StatCard label="Inactive buses" value={stats.inactiveBuses} note="Offline or unavailable" icon={CircleOff} tone="slate" />
        <StatCard label="Total drivers" value={stats.totalDrivers} note="Across all routes" icon={UserRoundCheck} tone="purple" />
        <StatCard label="Total conductors" value={stats.totalConductors} note="Assigned to your fleet" icon={UsersRound} tone="teal" />
      </div>
      <div className="section-title-row"><div><span className="eyebrow">LIVE OPERATIONS</span><h2>Fleet at a glance</h2></div><Link to="/tracking" className="text-button">Open full tracking <ArrowRight size={16} /></Link></div>
      <div className="dashboard-tracking-card"><TrackingView dashboard /></div>
      <div className="dashboard-bottom-grid">
        <section className="surface-card running-card"><div className="card-title-row"><div><h3>Running buses</h3><p>Vehicles currently on their routes</p></div><Link to="/tracking" className="small-link">View all <ArrowRight size={14} /></Link></div>
          {buses.filter((bus) => bus.status === 'Running').map((bus) => {
            const driver = drivers.find((person) => person.id === bus.driverId)
            const route = routes.find((item) => item.id === bus.routeId)
            return <button className="running-bus-row" key={bus.id} onClick={() => setSelectedBusId(bus.id)}><div className="running-bus-icon"><BusFront size={18} /></div><div className="running-bus-copy"><strong>{bus.number} <span>{bus.speed} km/h</span></strong><small>{route?.name || 'No route assigned'} · {driver?.name || 'No driver'}</small></div><span className="running-indicator"><i /> Live</span></button>
          })}
          {!buses.some((bus) => bus.status === 'Running') && <div className="empty-state">No buses are running right now.</div>}
        </section>
        <section className="surface-card route-summary"><div className="card-title-row"><div><h3>Route summary</h3><p>Bus allocation by route</p></div><Link to="/routes" className="small-link">Manage routes <ArrowRight size={14} /></Link></div>
          {routes.map((route) => { const bus = buses.find((item) => item.id === route.busId); return <div className="route-summary-row" key={route.id}><div className="route-icon"><span /></div><div className="route-summary-copy"><strong>{route.name}</strong><small>{route.start} <span>→</span> {route.destination}</small></div><span className="route-bus-label">{bus?.number || 'Unassigned'}</span></div> })}
          {!routes.length && <div className="empty-state">No routes have been created.</div>}
        </section>
      </div>
      <p className="dashboard-disclaimer">Tracking locations on this dashboard are simulated for demonstration. A GPS device and connected location service are required for real-time tracking.</p>
    </div>
  )
}
