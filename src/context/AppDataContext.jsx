import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { initialBuses, initialConductors, initialDrivers, initialRoutes, initialStudents } from '../data/mockData'
import { CameraProvider } from './CameraContext'

const BusContext = createContext(null)
const DriverContext = createContext(null)
const ConductorContext = createContext(null)
const RouteContext = createContext(null)
const StudentContext = createContext(null)
const DashboardContext = createContext(null)
const ToastContext = createContext(null)

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.error(`Unable to load ${key} from local storage`, error)
    return fallback
  }
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => readStored(key, initialValue))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Unable to save ${key} to local storage`, error)
    }
  }, [key, value])
  return [value, setValue]
}

export function AppDataProvider({ children }) {
  const [buses, setBuses] = usePersistentState('fleetly-buses', initialBuses)
  const [drivers, setDrivers] = usePersistentState('fleetly-drivers', initialDrivers)
  const [conductors, setConductors] = usePersistentState('fleetly-conductors', initialConductors)
  const [routes, setRoutes] = usePersistentState('fleetly-routes', initialRoutes)
  const [students, setStudents] = usePersistentState('fleetly-students', initialStudents)
  const [selectedBusId, setSelectedBusId] = useState(null)
  const [trackingEnabled, setTrackingEnabled] = useState(true)
  const [followSelected, setFollowSelected] = useState(false)
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
    window.setTimeout(() => setToast(null), 3200)
  }, [])
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!trackingEnabled) return undefined
    const timer = window.setInterval(() => {
      setBuses((current) => current.map((bus) => {
        if (bus.status !== 'Running' || !bus.routePath?.length) return bus
        const progress = ((bus.progress || 0) + 1) % bus.routePath.length
        return { ...bus, progress, position: bus.routePath[progress], updatedAt: new Date().toISOString() }
      }))
    }, 5000)
    return () => window.clearInterval(timer)
  }, [trackingEnabled, setBuses])

  const busValue = useMemo(() => ({
    buses, setBuses, selectedBusId, setSelectedBusId, trackingEnabled, setTrackingEnabled, followSelected, setFollowSelected,
    statusFilter, setStatusFilter, searchQuery, setSearchQuery,
  }), [buses, setBuses, selectedBusId, trackingEnabled, followSelected, statusFilter, searchQuery])
  const dashboard = useMemo(() => ({
    totalBuses: buses.length,
    activeBuses: buses.filter((bus) => bus.status !== 'Offline').length,
    inactiveBuses: buses.filter((bus) => bus.status === 'Offline').length,
    runningBuses: buses.filter((bus) => bus.status === 'Running').length,
    totalDrivers: drivers.length,
    totalConductors: conductors.length,
  }), [buses, drivers, conductors])

  return (
    <ToastContext.Provider value={{ toast, notify, dismissToast }}>
      <BusContext.Provider value={busValue}>
        <DriverContext.Provider value={{ drivers, setDrivers }}>
          <ConductorContext.Provider value={{ conductors, setConductors }}>
            <RouteContext.Provider value={{ routes, setRoutes }}>
              <StudentContext.Provider value={{ students, setStudents }}>
                <DashboardContext.Provider value={dashboard}>
                  <CameraProvider>{children}</CameraProvider>
                </DashboardContext.Provider>
              </StudentContext.Provider>
            </RouteContext.Provider>
          </ConductorContext.Provider>
        </DriverContext.Provider>
      </BusContext.Provider>
    </ToastContext.Provider>
  )
}

export const useBuses = () => useContext(BusContext)
export const useDrivers = () => useContext(DriverContext)
export const useConductors = () => useContext(ConductorContext)
export const useRoutes = () => useContext(RouteContext)
export const useStudents = () => useContext(StudentContext)
export const useDashboard = () => useContext(DashboardContext)
export const useToast = () => useContext(ToastContext)
