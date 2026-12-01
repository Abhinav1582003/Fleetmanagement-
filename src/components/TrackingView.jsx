import { useMemo, useState } from 'react'
import { ArrowDownUp, LocateFixed, Search, Signal, SlidersHorizontal, X, Crosshair } from 'lucide-react'
import BusMap from './BusMap'
import BusDetails from './BusDetails'
import { useBuses } from '../context/AppDataContext'

const filters = ['All', 'Running', 'Stopped', 'Offline']

export default function TrackingView({ dashboard = false }) {
  const { buses, selectedBusId, setSelectedBusId, statusFilter, setStatusFilter, trackingEnabled, setTrackingEnabled, followSelected, setFollowSelected } = useBuses()
  const [locateToken, setLocateToken] = useState(0)
  const [sortByStatus, setSortByStatus] = useState(false)
  const [busQuery, setBusQuery] = useState('')
  const selectedBus = buses.find((bus) => bus.id === selectedBusId)
  const visibleBuses = useMemo(() => {
    const query = busQuery.trim().toLowerCase()
    const result = buses.filter((bus) => (statusFilter === 'All' || bus.status === statusFilter) && (!query || bus.number.toLowerCase().includes(query) || bus.registration.toLowerCase().includes(query)))
    return sortByStatus ? result.sort((a, b) => a.status.localeCompare(b.status)) : result
  }, [buses, busQuery, statusFilter, sortByStatus])
  return (
    <div className={`tracking-layout ${dashboard ? 'tracking-dashboard' : ''}`}>
      <section className="tracking-map-column">
        {!dashboard && <div className="tracking-toolbar">
          <div><span className="eyebrow">FLEET OVERVIEW</span><h2>Live fleet map</h2><p>All registered vehicles · Bengaluru, India</p></div>
          <div className="tracking-toolbar-actions"><button className={`button button-soft ${followSelected ? 'is-tracking' : ''}`} onClick={() => setFollowSelected(!followSelected)}><Crosshair size={15} /> {followSelected ? 'Following bus' : 'Follow selected'}</button><button className={`button button-soft ${trackingEnabled ? 'is-tracking' : ''}`} onClick={() => setTrackingEnabled(!trackingEnabled)}><Signal size={16} /> {trackingEnabled ? 'Tracking on' : 'Tracking paused'}</button><button className="button button-primary" onClick={() => setLocateToken((token) => token + 1)}><LocateFixed size={16} /> Locate all</button></div>
        </div>}
        <BusMap buses={visibleBuses} selectedBus={selectedBus} locateAllToken={locateToken} followSelected={followSelected} compact={dashboard} />
        {dashboard && <div className="map-footer-row"><div><span className="live-status-pip" /> Fleet map <span className="subtle-text">· simulated GPS</span></div><button className="text-button" onClick={() => setLocateToken((token) => token + 1)}><LocateFixed size={15} /> Locate all</button></div>}
        {selectedBus && <div className="mobile-details-wrap"><BusDetails bus={selectedBus} /></div>}
      </section>
      {!dashboard && <aside className="fleet-list-panel">
        <div className="fleet-list-header"><div><h2>Fleet vehicles</h2><span>{visibleBuses.length} of {buses.length} buses</span></div><button className="icon-button" onClick={() => setSortByStatus(!sortByStatus)} title="Sort by status"><ArrowDownUp size={17} /></button></div>
        <label className="fleet-search"><Search size={17} /><input type="search" value={busQuery} onChange={(event) => setBusQuery(event.target.value)} placeholder="Search bus number..." aria-label="Search bus number" autoComplete="off" /><button className={`search-clear ${busQuery ? 'search-clear-visible' : ''}`} type="button" onClick={() => setBusQuery('')} aria-label="Clear bus search" tabIndex={busQuery ? 0 : -1}>×</button><SlidersHorizontal size={16} /></label>
        <div className="filter-tabs">{filters.map((filter) => <button key={filter} className={statusFilter === filter ? 'filter-tab filter-tab-active' : 'filter-tab'} onClick={() => setStatusFilter(filter)}>{filter}{filter === 'All' && <span>{buses.length}</span>}</button>)}</div>
        <div className="fleet-bus-list">{visibleBuses.length ? visibleBuses.map((bus) => <button key={bus.id} className={`fleet-bus-card ${selectedBusId === bus.id ? 'fleet-bus-selected' : ''}`} onClick={() => setSelectedBusId(bus.id)}>
          <div className={`fleet-bus-icon fleet-${bus.status.toLowerCase()}`}><span>BUS</span><strong>{bus.number.replace('BUS ', '')}</strong></div>
          <div className="fleet-bus-copy"><strong>{bus.number}</strong><span>{bus.registration}</span><small>{bus.speed || 0} km/h <i /> {bus.routeId ? 'Route assigned' : 'No route assigned'}</small></div>
          <span className={`fleet-status-dot fleet-dot-${bus.status.toLowerCase()}`} />
        </button>) : <div className="empty-list"><Search size={23} /><strong>No buses found</strong><span>Try a different search or filter.</span></div>}</div>
        <div className="tracking-disclaimer"><Signal size={15} /><p><strong>Demo tracking</strong><br />Bus locations are simulated along predefined routes.</p><button className="icon-button" onClick={(event) => event.currentTarget.parentElement.remove()} aria-label="Dismiss note"><X size={15} /></button></div>
      </aside>}
      {selectedBus && <div className={`desktop-details-wrap ${dashboard ? 'dashboard-details-wrap' : ''}`}><BusDetails bus={selectedBus} /></div>}
    </div>
  )
}
