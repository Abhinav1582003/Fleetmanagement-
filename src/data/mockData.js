const routeOne = [
  [12.9716, 77.5946], [12.9752, 77.6018], [12.9804, 77.6083], [12.9858, 77.6131],
  [12.9912, 77.619], [12.9971, 77.6234], [13.0034, 77.6282],
]
const routeTwo = [
  [12.9716, 77.5946], [12.9678, 77.5869], [12.9634, 77.5795], [12.9588, 77.573],
  [12.9532, 77.5666], [12.948, 77.5601], [12.9422, 77.5548],
]
const routeThree = [
  [12.9716, 77.5946], [12.9781, 77.5907], [12.9847, 77.586], [12.9913, 77.5812],
  [12.9982, 77.577], [13.0051, 77.5726], [13.0117, 77.5682],
]

export const initialRoutes = [
  { id: 'route-01', name: 'North Campus Loop', start: 'Central School', destination: 'Yelahanka', stops: ['Hebbal', 'Jakkur', 'Allalasandra'], busId: 'bus-01', path: routeOne },
  { id: 'route-02', name: 'South Garden Route', start: 'Central School', destination: 'JP Nagar', stops: ['Lalbagh', 'Jayanagar', 'Banashankari'], busId: 'bus-02', path: routeTwo },
  { id: 'route-03', name: 'Westside Express', start: 'Central School', destination: 'Rajajinagar', stops: ['Malleshwaram', 'Vijayanagar'], busId: 'bus-03', path: routeThree },
]

export const initialDrivers = [
  { id: 'driver-01', name: 'Ramesh Kumar', phone: '+91 98765 43210', license: 'KA-05-2018-004821', address: 'Indiranagar, Bengaluru', busId: 'bus-01', status: 'Active' },
  { id: 'driver-02', name: 'Suresh Babu', phone: '+91 98450 12345', license: 'KA-03-2016-009217', address: 'Jayanagar, Bengaluru', busId: 'bus-02', status: 'Active' },
  { id: 'driver-03', name: 'Anil Raj', phone: '+91 99860 77881', license: 'KA-04-2020-001648', address: 'Rajajinagar, Bengaluru', busId: 'bus-03', status: 'Active' },
  { id: 'driver-04', name: 'Mahesh Patel', phone: '+91 99002 55443', license: 'KA-01-2019-007329', address: 'Hebbal, Bengaluru', busId: 'bus-04', status: 'On leave' },
]

export const initialConductors = [
  { id: 'conductor-01', name: 'Lakshmi Devi', phone: '+91 98451 11223', address: 'Hebbal, Bengaluru', busId: 'bus-01', status: 'Active' },
  { id: 'conductor-02', name: 'Pooja Sharma', phone: '+91 99001 22334', address: 'Jayanagar, Bengaluru', busId: 'bus-02', status: 'Active' },
  { id: 'conductor-03', name: 'Kiran Rao', phone: '+91 98459 55667', address: 'Vijayanagar, Bengaluru', busId: 'bus-03', status: 'Active' },
]

export const initialBuses = [
  { id: 'bus-01', number: 'BUS 01', registration: 'KA 03 AB 4821', model: 'Tata Starbus', capacity: 42, driverId: 'driver-01', conductorId: 'conductor-01', routeId: 'route-01', gpsId: 'GPS-BLR-001', status: 'Running', speed: 32, position: routeOne[2], routePath: routeOne, progress: 2 },
  { id: 'bus-02', number: 'BUS 02', registration: 'KA 05 CD 7316', model: 'Ashok Leyland Oyster', capacity: 36, driverId: 'driver-02', conductorId: 'conductor-02', routeId: 'route-02', gpsId: 'GPS-BLR-002', status: 'Running', speed: 24, position: routeTwo[3], routePath: routeTwo, progress: 3 },
  { id: 'bus-03', number: 'BUS 03', registration: 'KA 04 EF 9205', model: 'Eicher Skyline', capacity: 40, driverId: 'driver-03', conductorId: 'conductor-03', routeId: 'route-03', gpsId: 'GPS-BLR-003', status: 'Stopped', speed: 0, position: routeThree[1], routePath: routeThree, progress: 1 },
  { id: 'bus-04', number: 'BUS 04', registration: 'KA 01 GH 1648', model: 'Tata Starbus', capacity: 32, driverId: 'driver-04', conductorId: '', routeId: '', gpsId: 'GPS-BLR-004', status: 'Offline', speed: 0, position: [12.9604, 77.6081], routePath: [], progress: 0 },
]

export const initialStudents = [
  { id: 'student-01', name: 'Aarav Mehta', grade: '5', section: 'A', guardian: 'Neha Mehta', phone: '+91 98450 10203', busId: 'bus-01', stop: 'Hebbal' },
  { id: 'student-02', name: 'Diya Nair', grade: '3', section: 'B', guardian: 'Vikram Nair', phone: '+91 98450 10204', busId: 'bus-02', stop: 'Jayanagar' },
  { id: 'student-03', name: 'Kabir Rao', grade: '7', section: 'A', guardian: 'Meera Rao', phone: '+91 98450 10205', busId: 'bus-03', stop: 'Malleshwaram' },
  { id: 'student-04', name: 'Anaya Shah', grade: '2', section: 'C', guardian: 'Raj Shah', phone: '+91 98450 10206', busId: 'bus-01', stop: 'Jakkur' },
]

export const statusColors = { Running: '#16a36a', Stopped: '#ef5b5b', Offline: '#8b95a7' }
