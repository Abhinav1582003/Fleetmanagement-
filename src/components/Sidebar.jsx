import { BusFront, ChevronLeft, ChevronRight, LayoutDashboard, Map, MapPinned, Menu, Settings, GraduationCap, UsersRound, Route as RouteIcon, X, Cctv } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useState } from 'react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tracking', label: 'Live Bus Tracking', icon: MapPinned },
  { to: '/cameras', label: 'Camera Monitoring', icon: Cctv },
  { to: '/buses', label: 'Manage Buses', icon: BusFront },
  { to: '/drivers', label: 'Drivers', icon: UsersRound },
  { to: '/conductors', label: 'Conductors', icon: UsersRound },
  { to: '/routes', label: 'Routes', icon: RouteIcon },
  { to: '/students', label: 'Students', icon: GraduationCap },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <>
      <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
      {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><BusFront size={21} strokeWidth={2.2} /></div>
          {!collapsed && <div><strong>fleetly</strong><span>School transport</span></div>}
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20} /></button>
        </div>
        <div className="nav-caption">{!collapsed && 'WORKSPACE'}</div>
        <nav className="nav-links">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
              {label === 'Live Bus Tracking' && !collapsed && <i className="live-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && <div className="support-card"><div className="support-icon"><Map size={17} /></div><strong>Everything on track?</strong><span>Your fleet overview is up to date.</span></div>}
          <button className="collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />} {!collapsed && <span>Collapse menu</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
