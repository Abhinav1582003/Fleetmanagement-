import { Bell, ChevronDown, Search } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useBuses } from '../context/AppDataContext'

const pageTitles = {
  '/': ['Dashboard', 'A quick overview of your school transport operations.'],
  '/tracking': ['Live Bus Tracking', 'Monitor your fleet as it moves along assigned routes.'],
  '/cameras': ['Camera Monitoring', 'Review camera health and manage bus camera configurations.'],
  '/buses': ['Manage Buses', 'Manage your fleet, assignments and vehicle details.'],
  '/drivers': ['Drivers', 'Manage driver profiles and employment status.'],
  '/conductors': ['Conductors', 'Manage conductor profiles and bus assignments.'],
  '/routes': ['Routes', 'Plan routes, stops and assigned buses.'],
  '/students': ['Students', 'Keep student transport and guardian details organized.'],
  '/settings': ['Settings', 'Configure your school transport workspace.'],
}

const searchPlaceholders = {
  '/': 'Search buses...',
  '/tracking': 'Search bus number...',
  '/cameras': 'Search cameras or buses...',
  '/buses': 'Search buses...',
  '/drivers': 'Search drivers...',
  '/conductors': 'Search conductors...',
  '/routes': 'Search routes...',
  '/students': 'Search students...',
  '/settings': 'Search buses...',
}

export default function Header() {
  const location = useLocation()
  const { searchQuery, setSearchQuery } = useBuses()
  const [title, subtitle] = pageTitles[location.pathname] || pageTitles['/']
  const searchPlaceholder = searchPlaceholders[location.pathname] || 'Search...'
  const showDashboardSearch = location.pathname === '/'
  return (
    <header className="topbar">
      <div className="page-heading"><h1>{title}</h1><p>{subtitle}</p></div>
      <div className="topbar-actions">
        {showDashboardSearch && <label className="header-search"><Search size={17} /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} /></label>}
        <button className="notification-button icon-button" aria-label="Notifications"><Bell size={19} /><i /></button>
        <div className="profile">
          <div className="avatar">AD</div><div className="profile-copy"><strong>Admin</strong><span>School administrator</span></div><ChevronDown size={16} className="profile-chevron" />
        </div>
      </div>
    </header>
  )
}
