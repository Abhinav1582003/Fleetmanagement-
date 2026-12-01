const camera = (id, busId, name, position, status, offset) => ({
  id,
  cameraId: `CAM-${id.slice(-3).toUpperCase()}`,
  busId,
  name,
  position,
  type: position === 'Driver Cabin' ? 'Cabin' : 'IP Camera',
  ipAddress: '',
  streamUrl: '',
  installationDate: '2025-08-15',
  status,
  recordingEnabled: true,
  storageDevice: 'NVR — demo',
  lastMaintenanceDate: '2026-09-10',
  lastConnectedAt: status === 'Online' ? new Date(Date.now() - offset * 60000).toISOString() : null,
  lastFailedAt: status === 'Online' ? null : new Date(Date.now() - offset * 60000).toISOString(),
})

export const initialCameras = [
  camera('camera-001', 'bus-01', 'Front Camera', 'Front', 'Online', 4),
  camera('camera-002', 'bus-01', 'Driver Cabin Camera', 'Driver Cabin', 'Online', 8),
  camera('camera-005', 'bus-02', 'Front Camera', 'Front', 'Online', 6),
  camera('camera-007', 'bus-02', 'Interior Camera', 'Interior', 'Offline', 38),
  camera('camera-008', 'bus-02', 'Rear Camera', 'Rear', 'Online', 3),
  camera('camera-009', 'bus-03', 'Front Camera', 'Front', 'Online', 5),
  camera('camera-010', 'bus-03', 'Driver Cabin Camera', 'Driver Cabin', 'Fault Detected', 52),
]

export const cameraPositions = ['Front', 'Driver Cabin', 'Interior', 'Rear', 'Other']
export const cameraStatuses = ['Online', 'Offline', 'Disconnected', 'Fault Detected', 'Not Configured']

export const initialRecordingEvents = [
  { id: 'recording-demo-01', cameraId: 'camera-001', busId: 'bus-01', startedAt: '2026-12-01T08:00:00.000Z', endedAt: '2026-12-01T08:30:00.000Z', durationSeconds: 1800, source: 'Simulated demo event' },
  { id: 'recording-demo-02', cameraId: 'camera-002', busId: 'bus-01', startedAt: '2026-12-01T08:00:00.000Z', endedAt: '2026-12-01T08:30:00.000Z', durationSeconds: 1800, source: 'Simulated demo event' },
  { id: 'recording-demo-03', cameraId: 'camera-005', busId: 'bus-02', startedAt: '2026-12-01T07:30:00.000Z', endedAt: '2026-12-01T08:00:00.000Z', durationSeconds: 1800, source: 'Simulated demo event' },
]
