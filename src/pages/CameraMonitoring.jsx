import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle, Archive, CalendarDays, Camera, Check, ChevronDown, CircleHelp,
  Cctv, Download, FileClock, LockKeyhole, Maximize2,
  MonitorPlay, Pencil, Play, Plus, Radio, RefreshCw, Search, ShieldCheck,
  Signal, Trash2, Video, X, Route as RouteIcon,
} from 'lucide-react'
import { useCameras } from '../context/CameraContext'
import { useConductors, useDrivers, useRoutes, useToast } from '../context/AppDataContext'
import TablePagination from '../components/TablePagination'
import { cameraPositions, cameraStatuses } from '../data/cameraData'

const cameraFields = [
  ['name', 'Camera Name', 'text', true],
  ['cameraId', 'Camera ID', 'text', true],
  ['busId', 'Assigned Bus', 'bus', true],
  ['position', 'Camera Position', 'position', true],
  ['type', 'Camera Type', 'type', true],
  ['ipAddress', 'Camera IP Address', 'text', false],
  ['streamUrl', 'Stream URL (backend-managed)', 'text', false],
  ['installationDate', 'Installation Date', 'date', false],
  ['status', 'Camera Status', 'status', true],
  ['recordingEnabled', 'Recording Configuration', 'recording', true],
  ['storageDevice', 'Storage Device', 'text', false],
  ['lastMaintenanceDate', 'Last Maintenance Date', 'date', false],
]

const emptyCamera = {
  name: '', cameraId: '', busId: '', position: 'Front', type: 'IP Camera',
  ipAddress: '', streamUrl: '', installationDate: '', status: 'Not Configured',
  recordingEnabled: false, storageDevice: '', lastMaintenanceDate: '',
}

function initials(busNumber = '') {
  return busNumber.replace('BUS ', '')
}

function timeLabel(value) {
  if (!value) return 'No successful connection recorded'
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

function statusClass(status) {
  return `camera-status-${status.toLowerCase().replaceAll(' ', '-')}`
}

function CameraPreview({ camera, busNumber, isSelected, onSelect }) {
  const panelRef = useRef(null)
  async function fullscreen() {
    if (!panelRef.current) return
    try {
      if (!document.fullscreenElement) await panelRef.current.requestFullscreen()
      else await document.exitFullscreen()
    } catch (error) {
      console.error('Unable to enter fullscreen camera monitor', error)
    }
  }

  return (
    <article className="camera-preview-card" ref={panelRef}>
      <div className={`camera-preview-screen ${camera.status !== 'Online' ? 'camera-preview-disconnected' : ''}`}>
        <button type="button" className="camera-preview-select" onClick={onSelect} aria-pressed={isSelected} aria-label={`Select ${camera.name}`}>
          <div className="camera-preview-gridlines" />
          <div className="camera-preview-center">
            {camera.status === 'Online' ? <MonitorPlay size={35} /> : <Signal size={35} />}
            <strong>{camera.status === 'Online' ? 'SIMULATED CAMERA PREVIEW' : 'CAMERA UNAVAILABLE'}</strong>
            <span>{camera.status === 'Online' ? 'No video stream connected' : `Connection status: ${camera.status}`}</span>
            <small>{camera.status === 'Online' ? 'A secure backend stream is required for live footage.' : 'The backend must confirm a successful camera connection.'}</small>
          </div>
          <div className="camera-preview-topline"><span className="preview-record-dot" /> DEMO · NO LIVE VIDEO</div>
          <div className="camera-preview-overlay"><span>{busNumber}</span><b>{camera.name}</b></div>
        </button>
        <button className="camera-fullscreen-button" onClick={fullscreen} title="Fullscreen monitor" aria-label={`Fullscreen ${camera.name}`}><Maximize2 size={16} /></button>
      </div>
      <div className="camera-preview-meta">
        <div className="camera-preview-title"><strong>{camera.name}</strong><span>{camera.cameraId}</span></div>
        <span className={`camera-health-pill ${statusClass(camera.status)}`}><i />{camera.status}</span>
        {camera.recordingEnabled && <span className="recording-not-confirmed"><span /> Configured · recording unverified</span>}
      </div>
    </article>
  )
}

function CameraForm({ camera, buses, cameras, onSave, onClose }) {
  const [form, setForm] = useState(camera ? { ...camera } : { ...emptyCamera })
  const [errors, setErrors] = useState({})

  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    cameraFields.forEach(([key, label, , required]) => {
      if (required && (form[key] === '' || form[key] == null)) nextErrors[key] = `${label} is required`
    })
    if (form.ipAddress && !/^[\d.:a-fA-F]+$/.test(form.ipAddress)) nextErrors.ipAddress = 'Enter a valid IP address'
    if (form.busId && cameras.filter((item) => item.busId === form.busId && item.id !== camera?.id).length >= 2) {
      nextErrors.busId = 'Each bus can have a maximum of 2 cameras'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    onSave(form)
  }

  function field([key, label, kind, required]) {
    const common = {
      id: `camera-${key}`, value: form[key] ?? '',
      required,
      'aria-invalid': Boolean(errors[key]),
      onChange: (event) => setForm((current) => ({ ...current, [key]: event.target.value })),
    }
    let input
    if (kind === 'bus') {
      input = <select {...common}><option value="">Select a bus</option>{buses.map((bus) => {
        const count = cameras.filter((item) => item.busId === bus.id && item.id !== camera?.id).length
        return <option value={bus.id} key={bus.id} disabled={count >= 2}>{bus.number} · {bus.registration} ({count}/2 cameras)</option>
      })}</select>
    } else if (kind === 'position') {
      input = <select {...common}>{cameraPositions.map((position) => <option key={position}>{position}</option>)}</select>
    } else if (kind === 'type') {
      input = <select {...common}>{['IP Camera', 'Analog CCTV', 'USB Camera', 'Other'].map((type) => <option key={type}>{type}</option>)}</select>
    } else if (kind === 'status') {
      input = <select {...common}>{cameraStatuses.map((status) => <option key={status}>{status}</option>)}</select>
    } else if (kind === 'recording') {
      input = <select {...common} value={String(Boolean(form.recordingEnabled))} onChange={(event) => setForm((current) => ({ ...current, recordingEnabled: event.target.value === 'true' }))}><option value="false">Disabled</option><option value="true">Enabled (configuration only)</option></select>
    } else {
      input = <input {...common} type={kind} autoComplete="off" placeholder={key === 'streamUrl' ? 'Managed securely by the authorized backend' : ''} />
    }
    return <label className="form-field" key={key} htmlFor={`camera-${key}`}><span>{label}{required && <i> *</i>}</span>{input}{errors[key] && <small className="field-error">{errors[key]}</small>}</label>
  }

  return <div className="modal-backdrop camera-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }} role="presentation">
    <section className="modal-card camera-config-modal" role="dialog" aria-modal="true" aria-labelledby="camera-form-title">
      <div className="modal-heading"><div><h2 id="camera-form-title">{camera ? 'Edit camera configuration' : 'Add camera configuration'}</h2><p>Do not enter camera passwords or credentials in this browser.</p></div><button className="icon-button" onClick={onClose} aria-label="Close camera form"><X size={19} /></button></div>
      <form onSubmit={submit} noValidate><div className="form-grid camera-form-grid">{cameraFields.map(field)}</div>
        <div className="camera-config-warning"><LockKeyhole size={16} /><span>Each bus can have a maximum of 2 cameras. Stream URLs are configuration metadata only; live viewing, recording and exports require an authorized backend.</span></div>
        <div className="modal-actions"><button type="button" className="button button-soft" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary"><Check size={15} /> Save configuration</button></div>
      </form>
    </section>
  </div>
}

export default function CameraMonitoring() {
  const {
    cameras, recordingEvents, auditLog, selectedCameraId, selectCamera, cameraFilter,
    setCameraFilter, retentionDays, setRetentionDays, saveCamera, deleteCamera,
    refreshCamera, selectBus, buses, selectedBusId, selectedBusCameras, canViewLive,
    canPlayback, canExport, recordAccess,
  } = useCameras()
  const { drivers, conductors, routes } = useCameraPeople()
  const { notify } = useToast()
  const [tab, setTab] = useState('monitor')
  const [query, setQuery] = useState('')
  const [gridSize, setGridSize] = useState(2)
  const [formCamera, setFormCamera] = useState(undefined)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [recordingBusFilter, setRecordingBusFilter] = useState('All')
  const [recordingDateFilter, setRecordingDateFilter] = useState('')
  const [cameraPage, setCameraPage] = useState(1)
  const [cameraPageSize, setCameraPageSize] = useState(10)

  useEffect(() => {
    if (buses.length && !buses.some((bus) => bus.id === selectedBusId)) selectBus(buses[0].id)
  }, [buses, selectedBusId, selectBus])

  const selectedBus = buses.find((bus) => bus.id === selectedBusId)
  const activeGridSize = Math.min(gridSize, 2)
  const driver = drivers.find((person) => person.id === selectedBus?.driverId)
  const conductor = conductors.find((person) => person.id === selectedBus?.conductorId)
  const route = routes.find((item) => item.id === selectedBus?.routeId)
  const selectedCamera = selectedBusCameras.find((camera) => camera.id === selectedCameraId) || selectedBusCameras[0]
  const camerasForBus = (busId) => cameras.filter((camera) => camera.busId === busId)
  const countStatus = (list, status) => list.filter((camera) => camera.status === status).length
  const onlineCount = countStatus(cameras, 'Online')
  const offlineCount = countStatus(cameras, 'Offline') + countStatus(cameras, 'Disconnected')
  const faultyCount = countStatus(cameras, 'Fault Detected')
  const busesWithCameras = buses.filter((bus) => camerasForBus(bus.id).length).length
  const visibleCameras = useMemo(() => selectedBusCameras.filter((camera) => {
    const matchesStatus = cameraFilter === 'All' || camera.status === cameraFilter
    const matchesQuery = !query.trim() || `${camera.name} ${camera.cameraId} ${camera.position} ${camera.status}`.toLowerCase().includes(query.trim().toLowerCase())
    return matchesStatus && matchesQuery
  }), [selectedBusCameras, cameraFilter, query])
  const visibleRecordings = useMemo(() => recordingEvents.filter((event) => {
    const busMatches = recordingBusFilter === 'All' || event.busId === recordingBusFilter
    const eventDate = new Date(event.startedAt).toISOString().slice(0, 10)
    return busMatches && (!recordingDateFilter || eventDate === recordingDateFilter)
  }), [recordingEvents, recordingBusFilter, recordingDateFilter])
  const cameraPageCount = Math.max(1, Math.ceil(cameras.length / cameraPageSize))
  const pageCameras = useMemo(() => cameras.slice((cameraPage - 1) * cameraPageSize, cameraPage * cameraPageSize), [cameras, cameraPage, cameraPageSize])

  useEffect(() => {
    if (cameraPage > cameraPageCount) setCameraPage(cameraPageCount)
  }, [cameraPage, cameraPageCount])

  function onSaveCamera(camera) {
    if (saveCamera(camera)) {
      if (!camera.id) setCameraPage(Math.ceil((cameras.length + 1) / cameraPageSize))
      setFormCamera(undefined)
      selectCamera(camera.id)
    }
  }

  function exportRecording(event) {
    recordAccess('Footage export requested; backend authorization required', event.cameraId)
    notify('Footage export is unavailable until an authorized backend confirms access', 'error')
  }

  function openPlayback(event) {
    recordAccess('Recording playback requested; backend authorization required', event.cameraId)
    notify('No footage is stored in this demo. Secure backend playback is required.', 'error')
  }

  const tabItems = [
    { id: 'monitor', label: 'Live monitoring', icon: MonitorPlay },
    { id: 'configuration', label: 'Camera configuration', icon: Camera },
    { id: 'recordings', label: 'Recordings & audit', icon: Archive },
  ]

  return <div className="camera-page">
    <div className="camera-page-heading">
      <div><span className="eyebrow">FLEET SECURITY</span><h2>Camera monitoring</h2><p>Camera health and bus camera configurations · simulated demo data</p></div>
      <button className="button button-primary" onClick={() => { setTab('configuration'); setFormCamera(null) }}><Plus size={16} /> Add camera</button>
    </div>

    <div className="camera-stats-grid">
      {[
        ['Registered cameras', cameras.length, Camera, 'blue', 'Across your fleet'],
        ['Online', onlineCount, Signal, 'green', 'Demo connectivity status'],
        ['Offline', offlineCount, AlertTriangle, 'amber', 'Backend check required'],
        ['Fault detected', faultyCount, CircleHelp, 'red', 'Needs inspection'],
        ['Buses with CCTV', busesWithCameras, Cctv, 'purple', 'At least one camera'],
        ['Buses without CCTV', buses.length - busesWithCameras, Video, 'slate', 'No camera configured'],
      ].map(([label, value, Icon, tone, note]) => <article className="camera-stat-card" key={label}>
        <div className={`camera-stat-icon camera-tone-${tone}`}><Icon size={18} /></div><div className="camera-stat-label">{label}</div><strong>{value}</strong><span>{note}</span>
      </article>)}
    </div>

    <div className="camera-tabs" role="tablist" aria-label="Camera management sections">
      {tabItems.map(({ id, label, icon: Icon }) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'camera-tab camera-tab-active' : 'camera-tab'} onClick={() => setTab(id)}><Icon size={16} />{label}{id === 'recordings' && <span className="camera-tab-count">{recordingEvents.length}</span>}</button>)}
    </div>

    {tab === 'monitor' && <section className="camera-workspace">
      <aside className="camera-bus-panel">
        <div className="camera-panel-heading"><div><h3>Bus cameras</h3><span>{buses.length} registered buses</span></div><Cctv size={18} /></div>
        <label className="camera-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cameras..." aria-label="Search cameras" /><button type="button" className={`search-clear ${query ? 'search-clear-visible' : ''}`} onClick={() => setQuery('')} aria-label="Clear camera search">×</button></label>
        <div className="camera-filter-chips">{['All', 'Online', 'Offline', 'Fault Detected'].map((filter) => <button key={filter} onClick={() => setCameraFilter(filter)} className={cameraFilter === filter ? 'camera-filter-active' : ''}>{filter}</button>)}</div>
        <div className="camera-bus-list">{buses.map((bus) => {
          const list = camerasForBus(bus.id)
          const online = countStatus(list, 'Online')
          return <button key={bus.id} className={`camera-bus-item ${selectedBusId === bus.id ? 'camera-bus-selected' : ''}`} onClick={() => { selectBus(bus.id); setQuery('') }}>
            <div className="camera-bus-avatar"><Cctv size={17} /><span>{initials(bus.number)}</span></div>
            <div className="camera-bus-copy"><strong>{bus.number}</strong><span>{bus.registration}</span><small>{list.length} cameras · {online} online</small></div>
            <ChevronDown size={16} className="camera-bus-chevron" />
          </button>
        })}</div>
        <div className="camera-admin-note"><ShieldCheck size={15} /><span>Administrator view only. Parent access to camera monitoring is not available.</span></div>
      </aside>

      <div className="camera-main-panel">
        {selectedBus ? <>
          <div className="selected-bus-camera-header">
            <div><span className="eyebrow">SELECTED VEHICLE</span><h3>{selectedBus.number}<span>{selectedBus.registration}</span></h3><p><RouteIcon size={13} /> {route?.name || 'Route not assigned'} · {driver?.name || 'No driver assigned'}</p></div>
            <div className="selected-bus-health"><strong>{selectedBusCameras.length}</strong><span>cameras</span><i /><strong>{countStatus(selectedBusCameras, 'Online')}</strong><span>online</span></div>
          </div>
          <div className="bus-contact-strip">
            <span><b>Driver</b>{driver?.name || 'Unassigned'}{driver?.phone && <a href={`tel:${driver.phone.replace(/[^\d+]/g, '')}`}>{driver.phone}</a>}</span>
            <span><b>Conductor</b>{conductor?.name || 'Unassigned'}{conductor?.phone && <a href={`tel:${conductor.phone.replace(/[^\d+]/g, '')}`}>{conductor.phone}</a>}</span>
            <span><b>Recording</b>{selectedBusCameras.some((camera) => camera.recordingEnabled) ? 'Configured · unverified' : 'Not configured'}</span>
          </div>
          <div className="camera-monitor-toolbar">
            <div><h3>Camera feeds <span className="demo-label">SIMULATED</span></h3><p>Live video is unavailable until a secure backend stream is connected.</p></div>
            <div className="camera-toolbar-actions">
              <label className="camera-grid-select"><span>Grid</span><select value={activeGridSize} onChange={(event) => setGridSize(Number(event.target.value))} aria-label="Camera grid layout">{[1, 2].map((size) => <option key={size} value={size}>{size} {size === 1 ? 'camera' : 'cameras'}</option>)}</select></label>
              <button className="button button-soft" onClick={() => selectedCamera && refreshCamera(selectedCamera.id)} disabled={!selectedCamera}><RefreshCw size={15} /> Refresh</button>
            </div>
          </div>
          {!canViewLive ? <div className="camera-access-denied"><LockKeyhole size={26} /><strong>Camera access restricted</strong><span>An authorized administrator role is required.</span></div> : visibleCameras.length ? <div className={`camera-video-grid camera-grid-${activeGridSize}`}>
            {visibleCameras.slice(0, activeGridSize).map((camera) => <div key={camera.id} className={`camera-grid-item ${selectedCameraId === camera.id ? 'camera-grid-selected' : ''}`}>
              <CameraPreview camera={camera} busNumber={selectedBus.number} isSelected={selectedCameraId === camera.id} onSelect={() => selectCamera(camera.id)} />
            </div>)}
          </div> : <div className="camera-empty-state"><Cctv size={30} /><strong>{selectedBusCameras.length ? 'No cameras match these filters' : 'No cameras configured for this bus'}</strong><span>{selectedBusCameras.length ? 'Change the filter or search query.' : 'Add cameras to manage this bus’s CCTV configuration.'}</span>{!selectedBusCameras.length && <button className="button button-primary" onClick={() => { setTab('configuration'); setFormCamera(null) }}><Plus size={15} /> Configure camera</button>}</div>}
          {selectedBusCameras.length > 0 && <div className="camera-health-strip"><span><span className="health-led health-online" /> Online {countStatus(selectedBusCameras, 'Online')}</span><span><span className="health-led health-offline" /> Offline {countStatus(selectedBusCameras, 'Offline') + countStatus(selectedBusCameras, 'Disconnected')}</span><span><span className="health-led health-fault" /> Fault {countStatus(selectedBusCameras, 'Fault Detected')}</span><span className="camera-health-caption">Statuses are sample data—not a live health check.</span></div>}
        </> : <div className="camera-empty-state"><Cctv size={30} /><strong>No buses registered</strong><span>Add a bus before assigning cameras.</span></div>}
      </div>
    </section>}

    {tab === 'configuration' && <section className="surface-card camera-config-section">
      <div className="camera-section-title"><div><h3>Camera configurations</h3><p>Maximum 2 cameras per bus. RTSP/HTTP streams require backend proxying.</p></div><button className="button button-primary" onClick={() => setFormCamera(null)}><Plus size={15} /> Add camera</button></div>
      <div className="table-scroll"><table className="camera-config-table"><thead><tr>{['Camera', 'Bus', 'Position', 'Type', 'Connection', 'Recording', 'Actions'].map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>
        {pageCameras.map((camera) => {
          const bus = buses.find((item) => item.id === camera.busId)
          return <tr key={camera.id}><td><div className="camera-table-name"><Camera size={15} /><span><b>{camera.name}</b><small>{camera.cameraId}</small></span></div></td><td>{bus?.number || 'Unassigned · bus removed'}</td><td>{camera.position}</td><td>{camera.type}</td><td><span className={`camera-health-pill ${statusClass(camera.status)}`}><i />{camera.status}</span></td><td>{camera.recordingEnabled ? 'Configured · unverified' : 'Disabled'}</td><td><div className="row-actions"><button className="icon-button" title="Edit camera" onClick={() => setFormCamera(camera)}><Pencil size={15} /></button><button className="icon-button danger-action" title="Remove camera configuration" onClick={() => setConfirmDelete(camera)}><Trash2 size={15} /></button></div></td></tr>
        })}
        {!cameras.length && <tr><td colSpan="7"><div className="table-empty"><Camera size={25} /><strong>No cameras configured</strong><span>Add a camera configuration to get started.</span></div></td></tr>}
      </tbody></table></div>
      <TablePagination page={cameraPage} pageSize={cameraPageSize} total={cameras.length} onPageChange={setCameraPage} onPageSizeChange={(size) => { setCameraPageSize(size); setCameraPage(1) }} />
      <div className="camera-privacy-note"><LockKeyhole size={16} /><span>Camera credentials are never stored here. Deleted-bus and over-limit camera configurations are retained as unassigned; recording history is retained.</span></div>
    </section>}

    {tab === 'recordings' && <section className="camera-recordings-layout">
      <div className="surface-card recording-history-card">
        <div className="camera-section-title"><div><h3><FileClock size={18} /> Recording history</h3><p>Sample event metadata only. No footage is stored or playable in this demo.</p></div><span className="demo-label">SIMULATED HISTORY</span></div>
        <div className="recording-filters">
          <label><CalendarDays size={15} /><input type="date" value={recordingDateFilter} onChange={(event) => setRecordingDateFilter(event.target.value)} aria-label="Filter recordings by date" /></label>
          <label><Cctv size={15} /><select value={recordingBusFilter} onChange={(event) => setRecordingBusFilter(event.target.value)} aria-label="Filter recordings by bus"><option value="All">All buses</option>{buses.map((bus) => <option key={bus.id} value={bus.id}>{bus.number}</option>)}</select></label>
        </div>
        <div className="recording-list">{visibleRecordings.map((event) => {
          const camera = cameras.find((item) => item.id === event.cameraId)
          const bus = buses.find((item) => item.id === event.busId)
          const duration = `${Math.floor(event.durationSeconds / 60)} min`
          return <article className="recording-row" key={event.id}><div className="recording-camera-icon"><Video size={17} /></div><div className="recording-row-copy"><strong>{camera?.name || 'Removed camera'}</strong><span>{bus?.number || 'Unassigned bus'} · {new Date(event.startedAt).toLocaleDateString()}</span><small>{timeLabel(event.startedAt)} – {new Date(event.endedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {duration} · {event.source}</small></div><div className="recording-row-actions"><button className="button button-soft" onClick={() => openPlayback(event)}><Play size={14} /> Playback</button><button className="icon-button" onClick={() => exportRecording(event)} title="Request authorized export" aria-label="Request authorized export"><Download size={16} /></button></div></article>
        })}{!visibleRecordings.length && <div className="table-empty"><Search size={24} /><strong>No matching demo events</strong><span>Try a different bus or date.</span></div>}</div>
        <div className="camera-privacy-note"><ShieldCheck size={16} /><span>Playback and footage export are disabled until authenticated backend authorization is implemented. No real recording is claimed.</span></div>
      </div>
      <aside className="camera-side-settings">
        <section className="surface-card retention-card"><div className="retention-title"><Archive size={18} /><div><h3>Retention policy</h3><span>Demo preference only</span></div></div><label className="retention-select">Retain metadata for<select value={retentionDays} onChange={(event) => setRetentionDays(Number(event.target.value))}><option value={7}>7 days</option><option value={30}>30 days</option><option value={60}>60 days</option><option value={90}>90 days</option><option value={180}>180 days</option></select></label><p>Set footage retention according to applicable state and transport authority rules. This demo setting does not delete or control footage.</p></section>
        <section className="surface-card audit-card"><div className="retention-title"><ShieldCheck size={18} /><div><h3>Access audit</h3><span>Recent local admin actions</span></div></div><div className="audit-list">{auditLog.slice(0, 8).map((entry) => <div className="audit-entry" key={entry.id}><span className="audit-dot" /><div><strong>{entry.action}</strong><small>{entry.actor} · {new Date(entry.at).toLocaleString()}</small></div></div>)}{!auditLog.length && <p className="audit-empty">Camera access and configuration actions will be listed here.</p>}</div><p className="audit-disclaimer">Stored in this browser only. Production audit requires server-side identity and immutable logs.</p></section>
      </aside>
    </section>}

    {confirmDelete && <div className="modal-backdrop camera-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmDelete(null) }} role="presentation"><section className="modal-card camera-delete-modal" role="dialog" aria-modal="true" aria-labelledby="camera-delete-title"><div className="modal-heading"><div><h2 id="camera-delete-title">Remove camera configuration?</h2><p>Recording history will be retained.</p></div><button className="icon-button" onClick={() => setConfirmDelete(null)} aria-label="Close confirmation"><X size={18} /></button></div><p className="camera-delete-copy">Remove <strong>{confirmDelete.name}</strong> ({confirmDelete.cameraId})? Historical event metadata will not be deleted.</p><div className="modal-actions"><button className="button button-soft" onClick={() => setConfirmDelete(null)}>Cancel</button><button className="button button-danger" onClick={() => { deleteCamera(confirmDelete.id); setConfirmDelete(null) }}><Trash2 size={15} /> Remove configuration</button></div></section></div>}
    {formCamera !== undefined && tab === 'configuration' && <CameraForm camera={formCamera} buses={buses} cameras={cameras} onSave={onSaveCamera} onClose={() => setFormCamera(undefined)} />}
    <p className="camera-system-disclaimer"><LockKeyhole size={14} /> Privacy notice: demo only—no footage, audio or credentials are streamed or stored. Production CCTV access requires role-based server authorization, secure stream proxying and approved retention controls.</p>
  </div>
}

function useCameraPeople() {
  return { drivers: useDrivers().drivers, conductors: useConductors().conductors, routes: useRoutes().routes }
}
