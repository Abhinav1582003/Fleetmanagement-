import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useBuses, useConductors, useDrivers, useRoutes, useStudents, useToast } from '../context/AppDataContext'
import TablePagination from './TablePagination'
import { initialRoutes } from '../data/mockData'

const entityConfig = {
  buses: {
    title: 'Bus', plural: 'Buses', context: useBuses, collection: 'buses',
    fields: [
      ['number', 'Bus Number', 'text', true], ['registration', 'RC Registration Number', 'text', true], ['model', 'Bus Model', 'text', true], ['capacity', 'Bus Capacity', 'number', true],
      ['driverId', 'Driver Assignment', 'drivers'], ['conductorId', 'Conductor Assignment', 'conductors'], ['routeId', 'Route Assignment', 'routes'], ['gpsId', 'GPS Device ID', 'text'], ['status', 'Bus Status', 'status'],
    ],
    columns: [['number', 'Bus number'], ['registration', 'Registration'], ['model', 'Model'], ['capacity', 'Capacity'], ['status', 'Status']],
    initial: { number: '', registration: '', model: '', capacity: '', driverId: '', conductorId: '', routeId: '', gpsId: '', status: 'Running', speed: 0, position: [12.9716, 77.5946], routePath: [], progress: 0 },
  },
  drivers: {
    title: 'Driver', plural: 'Drivers', context: useDrivers, collection: 'drivers',
    fields: [['name', 'Driver Name', 'text', true], ['phone', 'Contact Number', 'tel', true], ['license', 'Driving License Number', 'text', true], ['address', 'Address', 'text', true], ['busId', 'Assigned Bus', 'buses'], ['status', 'Employment Status', 'employment']],
    columns: [['name', 'Driver'], ['phone', 'Contact number'], ['license', 'License number'], ['busId', 'Assigned bus'], ['status', 'Status']],
    initial: { name: '', phone: '', license: '', address: '', busId: '', status: 'Active' },
  },
  conductors: {
    title: 'Conductor', plural: 'Conductors', context: useConductors, collection: 'conductors',
    fields: [['name', 'Conductor Name', 'text', true], ['phone', 'Contact Number', 'tel', true], ['address', 'Address', 'text', true], ['busId', 'Assigned Bus', 'buses'], ['status', 'Employment Status', 'employment']],
    columns: [['name', 'Conductor'], ['phone', 'Contact number'], ['address', 'Address'], ['busId', 'Assigned bus'], ['status', 'Status']],
    initial: { name: '', phone: '', address: '', busId: '', status: 'Active' },
  },
  routes: {
    title: 'Route', plural: 'Routes', context: useRoutes, collection: 'routes',
    fields: [['name', 'Route Name', 'text', true], ['start', 'Starting Point', 'text', true], ['destination', 'Destination', 'text', true], ['stops', 'Stops (comma separated)', 'textarea'], ['busId', 'Assigned Bus', 'buses']],
    columns: [['name', 'Route'], ['start', 'Starting point'], ['destination', 'Destination'], ['stops', 'Stops'], ['busId', 'Assigned bus']],
    initial: { name: '', start: '', destination: '', stops: '', busId: '', path: [] },
  },
  students: {
    title: 'Student', plural: 'Students', context: useStudents, collection: 'students',
    fields: [['name', 'Student Name', 'text', true], ['grade', 'Class', 'text', true], ['section', 'Section', 'text', true], ['guardian', 'Parent / Guardian Name', 'text', true], ['phone', 'Parent Contact Number', 'tel', true], ['busId', 'Assigned Bus', 'buses'], ['stop', 'Assigned Bus Stop', 'text']],
    columns: [['name', 'Student'], ['grade', 'Class / section'], ['guardian', 'Parent / guardian'], ['phone', 'Contact number'], ['busId', 'Assigned bus'], ['stop', 'Bus stop']],
    initial: { name: '', grade: '', section: '', guardian: '', phone: '', busId: '', stop: '' },
  },
}

const statusOptions = { status: ['Running', 'Stopped', 'Offline'], employment: ['Active', 'On leave', 'Inactive'] }
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

export default function CrudPage({ type }) {
  const config = entityConfig[type]
  const ctx = config.context()
  const data = ctx[config.collection]
  const { buses, setBuses, selectedBusId, setSelectedBusId } = useBuses()
  const { drivers, setDrivers } = useDrivers()
  const { conductors, setConductors } = useConductors()
  const { routes, setRoutes } = useRoutes()
  const { students, setStudents } = useStudents()
  const { notify } = useToast()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: '', direction: 'asc' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [dialog, setDialog] = useState(null)
  const [form, setForm] = useState(config.initial)
  const [errors, setErrors] = useState({})

  const sources = { buses, drivers, conductors, routes }
  const getLabel = (kind, id) => {
    if (!id) return 'Unassigned'
    const record = (sources[kind] || []).find((item) => item.id === id)
    if (!record) return 'Unassigned'
    return record.number || record.name
  }
  function openForm(item = null) {
    setErrors({})
    setForm(item ? { ...config.initial, ...item, capacity: item.capacity ?? '', stops: Array.isArray(item.stops) ? item.stops.join(', ') : item.stops || '' } : { ...config.initial })
    setDialog({ mode: item ? 'edit' : 'add', item })
  }

  function save(event) {
    event.preventDefault()
    const nextErrors = {}
    config.fields.forEach(([key, label, kind, required]) => {
      if (required && !String(form[key] ?? '').trim()) nextErrors[key] = `${label} is required`
    })
    if (form.phone && !/^[+()\d\s-]{7,20}$/.test(form.phone)) nextErrors.phone = 'Enter a valid contact number'
    if (type === 'buses' && Number(form.capacity) <= 0) nextErrors.capacity = 'Capacity must be greater than zero'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const prefixes = { buses: 'bus', drivers: 'driver', conductors: 'conductor', routes: 'route', students: 'student' }
    const record = { ...form, id: dialog.item?.id || `${prefixes[type]}-${uid()}` }
    if (type === 'buses') record.capacity = Number(form.capacity)
    if (type === 'routes') {
      record.stops = form.stops.split(',').map((stop) => stop.trim()).filter(Boolean)
      record.path = form.path?.length ? form.path : dialog.item?.path?.length ? dialog.item.path : initialRoutes[routes.length % initialRoutes.length].path
    }
    if (type === 'buses') {
      const currentBus = buses.find((item) => item.id === record.id)
      const assignedRoute = routes.find((route) => route.id === record.routeId)
      const routeChanged = currentBus?.routeId !== record.routeId
      const routePath = routeChanged ? assignedRoute?.path || [] : currentBus?.routePath || assignedRoute?.path || []
      const updatedBus = {
        ...currentBus,
        ...record,
        routePath,
        position: routeChanged && routePath.length ? routePath[0] : currentBus?.position || routePath[0] || [12.9716, 77.5946],
        progress: routeChanged ? 0 : currentBus?.progress || 0,
      }
      const assignments = [
        ['driverId', record.driverId, setDrivers],
        ['conductorId', record.conductorId, setConductors],
        ['routeId', record.routeId, setRoutes],
      ]
      setBuses((items) => {
        const assigned = items.filter((item) => item.id !== record.id).map((item) => item)
        const nextBuses = [...assigned, updatedBus]
        return nextBuses.map((item) => item.id !== record.id ? {
          ...item,
          driverId: item.driverId === record.driverId && record.driverId ? '' : item.driverId,
          conductorId: item.conductorId === record.conductorId && record.conductorId ? '' : item.conductorId,
          routeId: item.routeId === record.routeId && record.routeId ? '' : item.routeId,
        } : item)
      })
      setDrivers((items) => items.map((person) => ({ ...person, busId: person.id === record.driverId ? record.id : person.busId === record.id ? '' : person.busId })))
      setConductors((items) => items.map((person) => ({ ...person, busId: person.id === record.conductorId ? record.id : person.busId === record.id ? '' : person.busId })))
      setRoutes((items) => items.map((route) => ({ ...route, busId: route.id === record.routeId ? record.id : route.busId === record.id ? '' : route.busId })))
      assignments.forEach(([field, assignedId, setPeople]) => {
        if (!assignedId) return
        setPeople((items) => items.map((person) => person.id === assignedId ? { ...person, busId: record.id } : person))
      })
    } else {
      const setter = ctx[`set${config.collection[0].toUpperCase()}${config.collection.slice(1)}`]
      if (dialog.item) setter((items) => items.map((item) => item.id === record.id ? record : item))
      else setter((items) => [...items, record])
    }
    if (type === 'drivers') {
      setBuses((items) => items.map((bus) => ({ ...bus, driverId: record.busId === bus.id ? record.id : bus.driverId === record.id ? '' : bus.driverId })))
      setDrivers((items) => items.map((person) => person.id === record.id ? record : person.busId === record.busId && record.busId ? { ...person, busId: '' } : person))
    } else if (type === 'conductors') {
      setBuses((items) => items.map((bus) => ({ ...bus, conductorId: record.busId === bus.id ? record.id : bus.conductorId === record.id ? '' : bus.conductorId })))
      setConductors((items) => items.map((person) => person.id === record.id ? record : person.busId === record.busId && record.busId ? { ...person, busId: '' } : person))
    } else if (type === 'routes') {
      setBuses((items) => items.map((bus) => {
        if (bus.id === record.busId) return { ...bus, routeId: record.id, routePath: record.path, position: record.path[0], progress: 0 }
        if (bus.routeId === record.id) return { ...bus, routeId: '', routePath: [] }
        return bus
      }))
      setRoutes((items) => items.map((route) => route.id === record.id ? record : route.busId === record.busId && record.busId ? { ...route, busId: '' } : route))
    }
    setDialog(null)
    notify(`${config.title} ${dialog.item ? 'updated' : 'added'} successfully`)
  }

  function deleteItem(item) {
    ctx[`set${config.collection[0].toUpperCase()}${config.collection.slice(1)}`]((items) => items.filter((record) => record.id !== item.id))
    if (type === 'buses') {
      setBuses((items) => items.filter((record) => record.id !== item.id))
      if (selectedBusId === item.id) setSelectedBusId(null)
      setDrivers((items) => items.map((record) => record.busId === item.id ? { ...record, busId: '' } : record))
      setConductors((items) => items.map((record) => record.busId === item.id ? { ...record, busId: '' } : record))
      setRoutes((items) => items.map((record) => record.busId === item.id ? { ...record, busId: '' } : record))
      setStudents((items) => items.map((record) => record.busId === item.id ? { ...record, busId: '' } : record))
    } else if (type === 'drivers') {
      setBuses((items) => items.map((record) => record.driverId === item.id ? { ...record, driverId: '' } : record))
    } else if (type === 'conductors') {
      setBuses((items) => items.map((record) => record.conductorId === item.id ? { ...record, conductorId: '' } : record))
    } else if (type === 'routes') {
      setBuses((items) => items.map((record) => record.routeId === item.id ? { ...record, routeId: '' } : record))
    }
    notify(`${config.title} deleted`)
    setDialog(null)
  }

  function renderField([key, label, kind, required]) {
    const common = { id: `field-${key}`, value: form[key] ?? '', onChange: (event) => setForm((current) => ({ ...current, [key]: event.target.value })), required, 'aria-invalid': Boolean(errors[key]) }
    let input
    if (['buses', 'drivers', 'conductors', 'routes'].includes(kind)) {
      const options = sources[kind] || []
      input = <select {...common}><option value="">Unassigned</option>{options.map((option) => <option key={option.id} value={option.id}>{option.number || option.name}</option>)}</select>
    } else if (kind in statusOptions) {
      input = <select {...common}>{statusOptions[kind].map((option) => <option key={option}>{option}</option>)}</select>
    } else if (kind === 'textarea') {
      input = <textarea {...common} rows={3} placeholder="Separate each stop with a comma" />
    } else {
      input = <input {...common} type={kind} min={kind === 'number' ? 1 : undefined} />
    }
    return <label className="form-field" key={key} htmlFor={`field-${key}`}><span>{label}{required && <i> *</i>}</span>{input}{errors[key] && <small className="field-error">{errors[key]}</small>}</label>
  }

  function cellValue(item, key) {
    const value = item[key]
    if (['busId', 'driverId', 'conductorId', 'routeId'].includes(key)) return getLabel(key === 'busId' ? 'buses' : key === 'driverId' ? 'drivers' : key === 'conductorId' ? 'conductors' : 'routes', value)
    if (key === 'stops') return Array.isArray(value) ? value.join(', ') || '—' : value || '—'
    if (key === 'capacity') return `${value} seats`
    if (type === 'students' && key === 'grade') return `${value} / ${item.section}`
    return value || '—'
  }

  function searchValue(item) {
    const assignments = [
      item.busId && getLabel('buses', item.busId),
      item.driverId && getLabel('drivers', item.driverId),
      item.conductorId && getLabel('conductors', item.conductorId),
      item.routeId && getLabel('routes', item.routeId),
    ]
    return [...Object.values(item), ...assignments].join(' ').toLocaleLowerCase()
  }

  function sortValue(item, key) {
    const value = cellValue(item, key)
    return String(value ?? '').toLocaleLowerCase()
  }

  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    const filtered = data.filter((item) => !normalizedQuery || searchValue(item).includes(normalizedQuery))
    if (!sort.key) return filtered
    const direction = sort.direction === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => direction * sortValue(a, sort.key).localeCompare(sortValue(b, sort.key), undefined, { numeric: true, sensitivity: 'base' }))
  }, [data, query, sort, buses, drivers, conductors, routes])
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize))
  const pageItems = useMemo(() => visible.slice((page - 1) * pageSize, page * pageSize), [visible, page, pageSize])

  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  function toggleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }))
    setPage(1)
  }

  return (
    <div className="crud-page">
      <div className="crud-toolbar"><div><h2>{config.plural} directory</h2><p>{data.length} {config.plural.toLowerCase()} in your records</p></div><button className="button button-primary" onClick={() => openForm()}><Plus size={17} /> Add {config.title}</button></div>
      <section className="surface-card table-card"><div className="table-toolbar"><label className="table-search"><Search size={17} /><input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder={`Search ${config.plural.toLowerCase()}...`} aria-label={`Search ${config.plural.toLowerCase()}`} autoComplete="off" /><button className={`search-clear ${query ? 'search-clear-visible' : ''}`} type="button" onClick={() => { setQuery(''); setPage(1) }} aria-label="Clear search" tabIndex={query ? 0 : -1}>×</button></label><span className="results-count">{visible.length} of {data.length} results</span></div>
        <div className="table-scroll"><table><thead><tr>{config.columns.map(([key, title]) => <th key={key} aria-sort={sort.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}><button className="sort-heading" type="button" onClick={() => toggleSort(key)}>{title}{sort.key === key ? sort.direction === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} /> : <ArrowUpDown size={13} />}</button></th>)}<th className="actions-heading">Actions</th></tr></thead><tbody>
          {pageItems.map((item) => <tr key={item.id}>{config.columns.map(([key]) => <td key={key}>{key === 'status' ? <span className={`status-pill status-pill-${String(item[key]).toLowerCase().replace(' ', '-')}`}>{item[key]}</span> : <span className={key === 'number' ? 'table-primary-text' : ''}>{cellValue(item, key)}</span>}</td>)}<td>          <div className="row-actions"><button className="icon-button" title="View details" onClick={() => setDialog({ mode: 'view', item })}><Eye size={16} /></button><button className="icon-button" title="Edit" onClick={() => openForm(item)}><Pencil size={15} /></button><button className="icon-button danger-action" title="Delete" onClick={() => setDialog({ mode: 'delete', item })}><Trash2 size={15} /></button></div></td></tr>)}
          {!visible.length && <tr><td colSpan={config.columns.length + 1}><div className="table-empty"><Search size={24} /><strong>{data.length ? 'No matching records' : `No ${config.plural.toLowerCase()} yet`}</strong><span>{data.length ? 'Try another search term.' : `Add your first ${config.title.toLowerCase()} to get started.`}</span></div></td></tr>}
        </tbody></table></div>
        <TablePagination page={page} pageSize={pageSize} total={visible.length} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1) }} />
      </section>
      {dialog && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><h2 id="modal-title">{dialog.mode === 'view' ? `${config.title} details` : dialog.mode === 'delete' ? `Delete ${config.title.toLowerCase()}?` : `${dialog.mode === 'edit' ? 'Edit' : 'Add'} ${config.title.toLowerCase()}`}</h2><p>{dialog.mode === 'view' ? 'Record information' : dialog.mode === 'delete' ? 'Please confirm this action' : 'Fields marked * are required'}</p></div><button className="icon-button" onClick={() => setDialog(null)} aria-label="Close dialog"><X size={19} /></button></div>
        {dialog.mode === 'view' ? <div className="detail-view-grid">{config.fields.map(([key, label]) => <div key={key}><span>{label}</span><strong>{cellValue(dialog.item, key)}</strong></div>)}</div> : dialog.mode === 'delete' ? <div className="delete-confirm"><p>Are you sure you want to delete <strong>{dialog.item.number || dialog.item.name}</strong>? This action cannot be undone.</p><div className="modal-actions"><button type="button" className="button button-soft" onClick={() => setDialog(null)}>Cancel</button><button type="button" className="button button-danger" onClick={() => deleteItem(dialog.item)}>Delete {config.title.toLowerCase()}</button></div></div> : <form onSubmit={save} noValidate><div className="form-grid">{config.fields.map(renderField)}</div><div className="modal-actions"><button type="button" className="button button-soft" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="button button-primary">{dialog.mode === 'edit' ? 'Save changes' : `Add ${config.title.toLowerCase()}`}</button></div></form>}
      </section></div>}
    </div>
  )
}
