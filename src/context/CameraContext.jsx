import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { initialCameras, initialRecordingEvents } from '../data/cameraData'
import { useBuses, useToast } from './AppDataContext'

const CameraContext = createContext(null)

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.error(`Unable to load ${key} from local storage`, error)
    return fallback
  }
}

function usePersistentState(key, initialValue, normalize = (value) => value) {
  const [value, setValue] = useState(() => normalize(readStored(key, initialValue)))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Unable to save ${key} to local storage`, error)
    }
  }, [key, value])
  return [value, setValue]
}

function enforceBusCameraLimit(cameraRecords) {
  if (!Array.isArray(cameraRecords)) return initialCameras
  const assignedCount = new Map()
  return cameraRecords.map((camera) => {
    if (!camera.busId) return camera
    const count = assignedCount.get(camera.busId) || 0
    assignedCount.set(camera.busId, count + 1)
    return count < 2 ? camera : { ...camera, busId: '' }
  })
}

export function CameraProvider({ children }) {
  const { buses, selectedBusId, setSelectedBusId } = useBuses()
  const { notify } = useToast()
  const [cameras, setCameras] = usePersistentState('fleetly-cameras', initialCameras, enforceBusCameraLimit)
  const [recordingEvents, setRecordingEvents] = usePersistentState('fleetly-recording-events', initialRecordingEvents)
  const [auditLog, setAuditLog] = usePersistentState('fleetly-camera-audit', [])
  const [selectedCameraId, setSelectedCameraId] = useState(null)
  const [cameraFilter, setCameraFilter] = useState('All')
  const [retentionDays, setRetentionDays] = usePersistentState('fleetly-recording-retention-days', 30)

  const recordAccess = useCallback((action, cameraId = '') => {
    const event = { id: `audit-${Date.now()}`, action, cameraId, actor: 'School administrator', at: new Date().toISOString() }
    setAuditLog((entries) => [event, ...entries].slice(0, 200))
  }, [setAuditLog])

  const selectCamera = useCallback((cameraId) => {
    setSelectedCameraId(cameraId)
    if (cameraId) recordAccess('Opened simulated camera monitor', cameraId)
  }, [recordAccess])

  const saveCamera = useCallback((camera) => {
    const duplicate = cameras.some((item) => item.cameraId.toLowerCase() === camera.cameraId.toLowerCase() && item.id !== camera.id)
    if (duplicate) {
      notify('Camera ID must be unique', 'error')
      return false
    }
    const assignedToBus = cameras.filter((item) => item.busId === camera.busId && item.id !== camera.id).length
    if (camera.busId && assignedToBus >= 2) {
      notify('Each bus can have a maximum of 2 cameras', 'error')
      return false
    }
    setCameras((items) => camera.id && items.some((item) => item.id === camera.id)
      ? items.map((item) => item.id === camera.id ? camera : item)
      : [...items, { ...camera, id: camera.id || `camera-${Date.now()}` }])
    notify(camera.id && cameras.some((item) => item.id === camera.id) ? 'Camera configuration updated' : 'Camera added')
    return true
  }, [cameras, notify, setCameras])

  const deleteCamera = useCallback((cameraId) => {
    const camera = cameras.find((item) => item.id === cameraId)
    if (!camera) return
    setCameras((items) => items.filter((item) => item.id !== cameraId))
    if (selectedCameraId === cameraId) setSelectedCameraId(null)
    recordAccess('Removed camera configuration; recording history retained', cameraId)
    notify('Camera configuration removed; history retained')
  }, [cameras, notify, recordAccess, selectedCameraId, setCameras])

  const refreshCamera = useCallback((cameraId) => {
    const camera = cameras.find((item) => item.id === cameraId)
    if (!camera) return
    recordAccess('Refreshed simulated connection status', cameraId)
    notify(camera.status === 'Online' ? `${camera.cameraId} demo status: Online` : `${camera.cameraId} is ${camera.status}; backend health check required`, camera.status === 'Online' ? 'success' : 'error')
  }, [cameras, notify, recordAccess])

  const selectBus = useCallback((busId) => {
    setSelectedBusId(busId)
    const nextCamera = cameras.find((camera) => camera.busId === busId)
    setSelectedCameraId(nextCamera?.id || null)
  }, [cameras, setSelectedBusId])

  const cameraValue = useMemo(() => ({
    cameras, setCameras, recordingEvents, setRecordingEvents, auditLog, selectedCameraId,
    setSelectedCameraId, selectCamera, cameraFilter, setCameraFilter, retentionDays,
    setRetentionDays, saveCamera, deleteCamera, refreshCamera, selectBus, buses, selectedBusId,
    selectedBusCameras: cameras.filter((camera) => camera.busId === selectedBusId),
    canViewLive: true,
    canPlayback: false,
    canExport: false,
    recordAccess,
  }), [cameras, setCameras, recordingEvents, setRecordingEvents, auditLog, selectedCameraId,
    selectCamera, cameraFilter, retentionDays, setRetentionDays, saveCamera, deleteCamera,
    refreshCamera, selectBus, buses, selectedBusId, recordAccess])

  return <CameraContext.Provider value={cameraValue}>{children}</CameraContext.Provider>
}

export const useCameras = () => {
  const context = useContext(CameraContext)
  if (!context) throw new Error('useCameras must be used within CameraProvider')
  return context
}
