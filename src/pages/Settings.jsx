import { Bell, Database, MapPinned, ShieldCheck, Signal } from 'lucide-react'
import { useBuses } from '../context/AppDataContext'

export default function Settings() {
  const { trackingEnabled, setTrackingEnabled } = useBuses()
  return <div className="settings-page">
    <section className="settings-intro"><div className="settings-intro-icon"><ShieldCheck size={23} /></div><div><h2>Workspace settings</h2><p>Manage preferences for your school transport dashboard.</p></div></section>
    <section className="surface-card settings-card"><div className="settings-row"><div className="settings-icon"><Signal size={19} /></div><div className="settings-copy"><strong>Simulated GPS movement</strong><span>Animate running buses along their predefined route coordinates.</span></div><button role="switch" aria-checked={trackingEnabled} className={`toggle ${trackingEnabled ? 'toggle-on' : ''}`} onClick={() => setTrackingEnabled(!trackingEnabled)}><i /></button></div>
      <div className="settings-row"><div className="settings-icon"><MapPinned size={19} /></div><div className="settings-copy"><strong>Map provider</strong><span>OpenStreetMap tiles via Leaflet · centered around Bengaluru, India.</span></div><span className="setting-value">OpenStreetMap</span></div>
      <div className="settings-row"><div className="settings-icon"><Database size={19} /></div><div className="settings-copy"><strong>Data storage</strong><span>Demo records are stored in this browser using local storage.</span></div><span className="setting-value">Local only</span></div>
      <div className="settings-row"><div className="settings-icon"><Bell size={19} /></div><div className="settings-copy"><strong>Tracking disclaimer</strong><span>Displayed locations are simulated and are not connected to live GPS hardware.</span></div><span className="setting-value">Always shown</span></div>
    </section>
    <div className="settings-callout"><strong>Demo environment</strong><p>This frontend uses realistic sample records. Changes remain in this browser and are not synchronized to a server. Real-time vehicle locations require a GPS device and a connected backend location service.</p></div>
  </div>
}
