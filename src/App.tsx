
import api from './api'
import { useState, useEffect } from 'react'
import './App.css'
import type { User } from './services/auth'
import {
  LayoutDashboard,
  Grid3X3,
  Package,
  Truck,
  BarChart3,
  Users,
  ChevronDown,
  CalendarDays,
  Boxes,
  PackageCheck,
  CheckCircle2,
  Gauge,
  MoreHorizontal,
  type LucideIcon
} from 'lucide-react'

import {
  loginUser,
  getCurrentUser,
  logoutUser
} from './services/auth'

type ManagedUser = {
  id: number
  username: string
  email: string
  display_role: 'admin' | 'auditor' | 'technician' | null
  is_active: boolean
}

type Page =
  | 'Overview'
  | 'Warehouse Map'
  | 'Pallet Management'
  | 'Shuttle Status'
  | 'Occupancy History'
  | 'User Management'

const navigation: { name: Page; icon: LucideIcon }[] = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Warehouse Map', icon: Grid3X3 },
  { name: 'Pallet Management', icon: Package },
  { name: 'Shuttle Status', icon: Truck },
  { name: 'Occupancy History', icon: BarChart3 },
  { name: 'User Management', icon: Users },
]

const initialLocations = Array.from(
  { length: 25 },
  (_, index) => {
    const letter = String.fromCharCode(65 + Math.floor(index / 5))
    const number = (index % 5) + 1
    return {
      code: `${letter}${number}`,
      transfer: index === 0,
      occupied: false,
    }
  }
)

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [activePage, setActivePage] = useState<Page>('Overview')
  const [locations, setLocations] = useState(initialLocations)
  const [selectedLocation, setSelectedLocation] = useState('A1')
  const [pallets, setPallets] = useState<any[]>([])
  const [palletLoading, setPalletLoading] = useState(false)
  const [palletError, setPalletError] = useState('')
  const [palletSuccess, setPalletSuccess] = useState('')
  const [palletForm, setPalletForm] = useState({
    pallet_number: '',
    barcode: '',
    product_name: '',
    quantity: 1,
    destination_code: ''
  })
  const [shuttle, setShuttle] = useState<any>(null)
  const [shuttleLoading, setShuttleLoading] = useState(false)
  const [shuttleError, setShuttleError] = useState('')
  const [occupancyHistory, setOccupancyHistory] = useState<any[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [historyTotalLocations, setHistoryTotalLocations] = useState(24)
  const [managedUsers, setManagedUsers] = useState<ManagedUser[]>([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState('')
  const [usersSuccess, setUsersSuccess] = useState('')
  const [userForm, setUserForm] = useState({ username: '', email: '', password: '', role: 'technician' as 'admin' | 'auditor' | 'technician' })
  const [creatingUser, setCreatingUser] = useState(false)
  const [sidebarMenuOpen, setSidebarMenuOpen] = useState(false)
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false) 
    // Add this here
  const canManagePallets =
    user?.role === 'admin' || user?.role === 'technician'

  const [unloadLocation, setUnloadLocation] = useState('')

  const handleLoadPallet = async (e: React.FormEvent) => {
    e.preventDefault()

    setPalletError('')
    setPalletSuccess('')

    try {
      await api.post('/api/load-pallet/', {
        ...palletForm,
        quantity: Number(palletForm.quantity)
      })

      setPalletSuccess('Pallet loaded successfully!')

      setPalletForm({
        pallet_number: '',
        barcode: '',
        product_name: '',
        quantity: 1,
        destination_code: ''
      })

      await Promise.all([
        fetchPallets(),
        fetchLocations(),
        fetchOccupancyStats()
      ])

    } catch (error: any) {
      setPalletError(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'Unable to load pallet. Check the details and destination.'
      )
    }
  }

  const handleUnloadPallet = async () => {
    if (!unloadLocation) {
      setPalletError('Please select a location.')
      return
    }

    setPalletError('')
    setPalletSuccess('')

    try {
      await api.post('/api/unload-pallet/', {
        location_code: unloadLocation
      })

      setPalletSuccess('Pallet unloaded successfully!')
      setUnloadLocation('')

      await Promise.all([
        fetchPallets(),
        fetchLocations(),
        fetchOccupancyStats()
      ])

    } catch (error: any) {
      setPalletError(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'Unable to unload pallet. Please check the selected location.'
      )
    }
  }
  const [occupancyStats, setOccupancyStats] = useState({
    total_locations: 24,
    occupied_locations: 0,
    free_locations: 24,
    occupancy_percentage: 0
  })

  const fetchOccupancyStats = async () => {
    try {
      const response = await api.get('/api/current-occupancy/')

      setOccupancyStats(response.data)

    } catch (error) {
      console.error('Failed to fetch occupancy statistics:', error)
    }
  }

  const fetchPallets = async () => {
    setPalletLoading(true)

    try {
      const response = await api.get('/api/pallets/')
      setPallets(response.data)
      setPalletError('')
    } catch (error) {
      console.error('Failed to fetch pallets:', error)
      setPalletError('Unable to load pallet inventory.')
    } finally {
      setPalletLoading(false)
    }
  }

  const fetchShuttle = async () => {
    setShuttleLoading(true)
    try {
      const response = await api.get('/api/shuttle/')
      const record = Array.isArray(response.data) ? response.data[0] : response.data
      setShuttle(record ?? null)
      setShuttleError('')
    } catch (error) {
      console.error('Failed to fetch shuttle status:', error)
      setShuttleError('Unable to load shuttle status. Please try again.')
    } finally {
      setShuttleLoading(false)
    }
  }

  const fetchManagedUsers = async () => {
    if (user?.role !== 'admin') return
    setUsersLoading(true)
    try {
      const response = await api.get('/api/auth/users/')
      setManagedUsers(Array.isArray(response.data) ? response.data : [])
      setUsersError('')
    } catch (error: any) {
      setUsersError(error.response?.data?.detail || 'Unable to load users.')
    } finally {
      setUsersLoading(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setUsersError('')
    setUsersSuccess('')
    setCreatingUser(true)
    try {
      await api.post('/api/auth/users/', userForm)
      setUsersSuccess(`User ${userForm.username} created successfully.`)
      setUserForm({ username: '', email: '', password: '', role: 'technician' })
      await fetchManagedUsers()
    } catch (error: any) {
      const data = error.response?.data
      setUsersError(data?.username?.[0] || data?.password?.[0] || data?.detail || 'Unable to create user. Check the entered details.')
    } finally {
      setCreatingUser(false)
    }
  }

  const handleUpdateUserRole = async (managedUser: ManagedUser, role: 'admin' | 'auditor' | 'technician') => {
    setUsersError('')
    setUsersSuccess('')
    try {
      await api.patch(`/api/auth/users/${managedUser.id}/`, { role })
      setUsersSuccess(`Role updated for ${managedUser.username}.`)
      await fetchManagedUsers()
    } catch (error: any) {
      setUsersError(error.response?.data?.detail || 'Unable to update user role.')
    }
  }

  const handleToggleUser = async (managedUser: ManagedUser) => {
    if (managedUser.id === user?.id) return
    setUsersError('')
    setUsersSuccess('')
    try {
      await api.patch(`/api/auth/users/${managedUser.id}/`, { is_active: !managedUser.is_active })
      setUsersSuccess(`${managedUser.username} ${managedUser.is_active ? 'deactivated' : 'activated'} successfully.`)
      await fetchManagedUsers()
    } catch (error: any) {
      setUsersError(error.response?.data?.detail || 'Unable to update account status.')
    }
  }

  const handleDeleteUser = async (managedUser: ManagedUser) => {
    if (managedUser.id === user?.id) return
    if (!window.confirm(`Delete user ${managedUser.username}? This cannot be undone.`)) return
    setUsersError('')
    setUsersSuccess('')
    try {
      await api.delete(`/api/auth/users/${managedUser.id}/`)
      setUsersSuccess(`User ${managedUser.username} deleted.`)
      await fetchManagedUsers()
    } catch (error: any) {
      setUsersError(error.response?.data?.detail || 'Unable to delete user.')
    }
  }

  const fetchOccupancyHistory = async () => {
    setHistoryLoading(true)
    try {
      const response = await api.get('/api/seven-day-occupancy/')
      setOccupancyHistory(Array.isArray(response.data.history) ? response.data.history : [])
      setHistoryTotalLocations(response.data.total_storage_locations ?? 24)
      setHistoryError('')
    } catch (error) {
      console.error('Failed to fetch occupancy history:', error)
      setHistoryError('Unable to load occupancy history. Please try again.')
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [])

  const fetchLocations = async () => {
    try {
      const response = await api.get('/api/locations/')

      const updatedLocations = response.data.map((item: any) => ({
        code: item.code,
        transfer: item.is_transfer_point,
        occupied: item.is_occupied
      }))

      setLocations(updatedLocations)

    } catch (error) {
      console.error('Failed to fetch warehouse locations:', error)
    }
  }

  useEffect(() => {
    if (!user) return

    fetchLocations()
    fetchOccupancyStats()
    fetchPallets()
    fetchShuttle()
    fetchOccupancyHistory()
    const interval = setInterval(() => {
      fetchLocations()
      fetchOccupancyStats()
      fetchPallets()
      fetchShuttle()
      fetchOccupancyHistory()
    }, 5000)

    return () => clearInterval(interval)

  }, [user])

  useEffect(() => {
    if (activePage === 'User Management' && user?.role === 'admin') {
      fetchManagedUsers()
    }
  }, [activePage, user])

  const occupiedCount = occupancyStats.occupied_locations
  const freeCount = occupancyStats.free_locations
  const occupancy = occupancyStats.occupancy_percentage 

  const selected = locations.find(
    (location) => location.code === selectedLocation
  )

  // Match the selected warehouse location with its stored pallet, if any.
  const selectedPallet = pallets.find(
    (pallet) => pallet.location_code === selectedLocation
  )

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoginError('')
    setLoginLoading(true)

    try {
      await loginUser(username, password)

      const currentUser = await getCurrentUser()
      setUser(currentUser)

      setPassword('')
    } catch (error: any) {
      setLoginError(
        error.response?.data?.error ||
        'Unable to login. Please try again.'
      )
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logoutUser()
      setUser(null)
      setActivePage('Overview')
    } catch {
      setLoginError('Logout failed. Please try again.')
    }
  }

  // Check whether the session is still loading
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#f4f7fb',
        color: '#26364a',
        fontFamily: 'Arial, sans-serif'
      }}>
        Checking your session...
      </div>
    )
  }

  // Show login page if the user is not authenticated
  if (!user) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#f4f7fb',
        padding: '20px',
        fontFamily: 'Arial, sans-serif'
      }}>
        <form
          onSubmit={handleLogin}
          style={{
            width: '100%',
            maxWidth: '420px',
            padding: '40px',
            background: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 12px 40px rgba(20,40,70,0.10)',
            boxSizing: 'border-box'
          }}
        >
          <h1 style={{ color: '#172b4d', marginTop: 0 }}>
            WAREHOUSE<span style={{ color: '#168a9a' }}>OS</span>
          </h1>
          <h2 style={{ color: '#172b4d' }}>Welcome Back</h2>
          <p style={{ color: '#64748b', marginBottom: '28px' }}>
            Sign in to access your warehouse dashboard.
          </p>

          <label htmlFor="login-username">Username</label>
          <input
            id="login-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{
              display: 'block',
              width: '100%',
              padding: '13px',
              margin: '8px 0 18px',
              border: '1px solid #d8e0ea',
              borderRadius: '8px',
              boxSizing: 'border-box'
            }}
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              display: 'block',
              width: '100%',
              padding: '13px',
              margin: '8px 0 18px',
              border: '1px solid #d8e0ea',
              borderRadius: '8px',
              boxSizing: 'border-box'
            }}
          />

          {loginError && (
            <p role="alert" style={{ color: '#dc3545', fontSize: '14px' }}>
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loginLoading}
            style={{
              width: '100%',
              padding: '14px',
              background: '#168a9a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              cursor: loginLoading ? 'wait' : 'pointer',
              fontWeight: 600
            }}
          >
            {loginLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    )
  }

  // Show dashboard after successful login
  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-symbol">W</div>
          <div>
            <h2>WAREHOUSE<span>OS</span></h2>
            <small>MANAGEMENT PLATFORM</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.filter((item) =>
            (item.name !== 'User Management' || user.role === 'admin') &&
            (item.name !== 'Occupancy History' || user.role === 'admin' || user.role === 'auditor')
          ).map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? 'nav-item active'
                  : 'nav-item'
              }
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon"><item.icon size={17} strokeWidth={1.8} /></span>
              <span>{item.name}</span>
              {activePage === item.name && (
                <span className="active-indicator" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">A</div>
            <div className="profile-info">
              <strong>{user.username}</strong>
              <small>{user.role ?? 'User'}</small>
            </div>
            <button
              type="button"
              className="profile-dropdown-button"
              title="Account menu"
              aria-label="Open sidebar account menu"
              aria-expanded={sidebarMenuOpen}
              onClick={() => setSidebarMenuOpen((open) => !open)}
            >
              <ChevronDown size={16} strokeWidth={1.8} />
            </button>
            {sidebarMenuOpen && (
              <div className="profile-dropdown">
                <button type="button" onClick={handleLogout}>Logout</button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}

      <main className="main-area">

        <header className="top-header">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="header-actions">
            <div className="header-user">
              <div className="profile-avatar">A</div>
              <div className="profile-info">
                <strong>{user.username}</strong>
                <small>{user.role ?? 'User'} Account</small>
              </div>
              <button
                type="button"
                className="profile-dropdown-button"
                title="Account menu"
                aria-label="Open header account menu"
                aria-expanded={headerMenuOpen}
                onClick={() => setHeaderMenuOpen((open) => !open)}
              >
                <ChevronDown size={16} strokeWidth={1.8} />
              </button>
              {headerMenuOpen && (
                <div className="profile-dropdown">
                  <button type="button" onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">

          {activePage === 'Overview' && (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">OPERATIONS OVERVIEW</div>
                  <h1>Warehouse Dashboard</h1>
                  <p>Monitor your warehouse operations and inventory performance.</p>
                </div>
                <div className="date-label">
                  <CalendarDays size={14} strokeWidth={1.8} /> {new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </section>

              {/* KPI CARDS */}

              <section className="stats-grid">

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Capacity</span>
                    <div className="stat-icon blue"><Boxes size={18} strokeWidth={1.8} /></div>
                  </div>
                  <h2>{occupancyStats.total_locations}</h2>
                  <div className="stat-footer">
                    <span className="neutral-tag">Storage locations</span>
                    <span className="stat-description">A1 excluded</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Occupied Locations</span>
                    <div className="stat-icon red"><PackageCheck size={18} strokeWidth={1.8} /></div>
                  </div>
                  <h2>{occupiedCount}</h2>
                  <div className="stat-footer">
                    <span className="neutral-tag">Current stock</span>
                    <span className="stat-description">Live count</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Available Locations</span>
                    <div className="stat-icon green"><CheckCircle2 size={18} strokeWidth={1.8} /></div>
                  </div>
                  <h2>{freeCount}</h2>
                  <div className="stat-footer">
                    <span className="success-tag">Available</span>
                    <span className="stat-description">Ready for storage</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Occupancy Rate</span>
                    <div className="stat-icon purple"><Gauge size={18} strokeWidth={1.8} /></div>
                  </div>
                  <h2>{occupancy}%</h2>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${occupancy}%` }}
                    />
                  </div>
                  <div className="stat-description">Storage utilization</div>
                </div>

              </section>

              {/* MAP */}

              <section className="content-card warehouse-card">

                <div className="card-heading">
                  <div>
                    <h3>Warehouse Layout</h3>
                    <p>Real-time storage location overview</p>
                  </div>

                  <button
                    className="secondary-button"
                    onClick={() => setActivePage('Warehouse Map')}
                  >
                    View full map ↗
                  </button>
                </div>

                <div className="map-layout">

                  <div className="map-main">

                    <div className="map-labels">
                      <span>LOCATION</span>
                      <div className="map-legend">
                        <span><i className="legend-green" /> Available</span>
                        <span><i className="legend-red" /> Occupied</span>
                        <span><i className="legend-blue" /> Transfer</span>
                      </div>
                    </div>

                    <div className="warehouse-grid">
                      {locations.map((location) => (
                        <button
                          key={location.code}
                          onClick={() => setSelectedLocation(location.code)}
                          className={[
                            'location-tile',
                            location.transfer
                              ? 'transfer-tile'
                              : location.occupied
                                ? 'occupied-tile'
                                : 'available-tile',
                            selectedLocation === location.code
                              ? 'selected-tile'
                              : '',
                          ].join(' ')}
                        >
                          <strong>{location.code}</strong>
                          <small>
                            {location.transfer
                              ? 'TRANSFER'
                              : location.occupied
                                ? 'OCCUPIED'
                                : 'AVAILABLE'}
                          </small>
                        </button>
                      ))}
                    </div>

                  </div>

                  <aside className="location-details">
                    <div className="details-heading">
                      <span>LOCATION DETAILS</span>
                      <span className="details-menu"><MoreHorizontal size={17} /></span>
                    </div>

                    <div className="location-code">
                      {selectedLocation}
                    </div>

                    <div className="detail-row">
                      <span>Location Type</span>
                      <strong>
                        {selected?.transfer ? 'Transfer Point' : 'Storage'}
                      </strong>
                    </div>

                    <div className="detail-row">
                      <span>Current Status</span>
                      <strong className="detail-status">
                        {selected?.transfer
                          ? 'Transfer'
                          : selected?.occupied
                            ? 'Occupied'
                            : 'Available'}
                      </strong>
                    </div>

                    <div className="detail-row">
                      <span>Capacity</span>
                      <strong>{selected?.transfer ? 'N/A' : '1 Pallet'}</strong>
                    </div>

                    {selected?.occupied && (
                      <div className="location-pallet-details">
                        <div className="details-heading">
                          <span>PALLET INFORMATION</span>
                          <PackageCheck size={16} />
                        </div>
                        {selectedPallet ? (
                          <>
                            <div className="detail-row">
                              <span>Pallet Number</span>
                              <strong>{selectedPallet.pallet_number || '—'}</strong>
                            </div>
                            <div className="detail-row">
                              <span>Barcode</span>
                              <strong>{selectedPallet.barcode || '—'}</strong>
                            </div>
                            <div className="detail-row">
                              <span>Product Name</span>
                              <strong>{selectedPallet.product_name || '—'}</strong>
                            </div>
                            <div className="detail-row">
                              <span>Quantity</span>
                              <strong>{selectedPallet.quantity ?? '—'}</strong>
                            </div>
                          </>
                        ) : (
                          <div className="details-note">
                            Pallet details are not available for this location yet.
                          </div>
                        )}
                      </div>
                    )}

                    <div className="details-note">
                      {selected?.transfer
                        ? 'A1 is the warehouse transfer point.'
                        : selected?.occupied
                          ? 'Pallet information is shown for this occupied location.'
                          : 'This location is free and ready for storage.'}
                    </div>
                  </aside>

                </div>
              </section>

            </>
          )}

          {activePage === 'Warehouse Map' && (
            <section className="page-section">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">STORAGE MANAGEMENT</div>
                  <h1>Warehouse Map</h1>
                  <p>Inspect individual warehouse locations.</p>
                </div>
              </div>
              <div className="content-card full-map">
                <div className="map-layout">
                  <div className="map-main">
                    <div className="warehouse-grid">
                      {locations.map((location) => (
                        <button
                          key={location.code}
                          className={`location-tile ${location.transfer ? 'transfer-tile' : location.occupied ? 'occupied-tile' : 'available-tile'} ${selectedLocation === location.code ? 'selected-tile' : ''}`}
                          onClick={() => setSelectedLocation(location.code)}
                        >
                          <strong>{location.code}</strong>
                          <small>{location.transfer ? 'TRANSFER' : location.occupied ? 'OCCUPIED' : 'AVAILABLE'}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  <aside className="location-details">
                    <div className="details-heading">
                      <span>LOCATION DETAILS</span>
                      <MoreHorizontal size={17} />
                    </div>
                    <div className="location-code">{selectedLocation}</div>
                    <div className="detail-row">
                      <span>Location Type</span>
                      <strong>{selected?.transfer ? 'Transfer Point' : 'Storage'}</strong>
                    </div>
                    <div className="detail-row">
                      <span>Current Status</span>
                      <strong className="detail-status">
                        {selected?.transfer ? 'Transfer' : selected?.occupied ? 'Occupied' : 'Available'}
                      </strong>
                    </div>
                    <div className="detail-row">
                      <span>Capacity</span>
                      <strong>{selected?.transfer ? 'N/A' : '1 Pallet'}</strong>
                    </div>
                    {selected?.occupied && (
                      <div className="location-pallet-details">
                        <div className="details-heading">
                          <span>PALLET INFORMATION</span>
                          <PackageCheck size={16} />
                        </div>
                        {selectedPallet ? (
                          <>
                            <div className="detail-row"><span>Pallet Number</span><strong>{selectedPallet.pallet_number || '—'}</strong></div>
                            <div className="detail-row"><span>Barcode</span><strong>{selectedPallet.barcode || '—'}</strong></div>
                            <div className="detail-row"><span>Product Name</span><strong>{selectedPallet.product_name || '—'}</strong></div>
                            <div className="detail-row"><span>Quantity</span><strong>{selectedPallet.quantity ?? '—'}</strong></div>
                          </>
                        ) : (
                          <div className="details-note">Pallet details are not available for this location yet.</div>
                        )}
                      </div>
                    )}
                    <div className="details-note">
                      {selected?.transfer ? 'A1 is the warehouse transfer point.' : selected?.occupied ? 'Pallet information is shown for this occupied location.' : 'This location is free and ready for storage.'}
                    </div>
                  </aside>
                </div>
              </div>
            </section>
          )}

          {activePage === 'Pallet Management' && (
            <section className="page-section">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">INVENTORY OPERATIONS</div>
                  <h1>Pallet Management</h1>
                  <p>Load, unload and monitor warehouse pallets.</p>
                </div>
              </div>

              {palletError && (
                <div
                  className="content-card"
                  role="alert"
                  style={{ padding: 16, marginBottom: 16, color: '#b42318', borderLeft: '4px solid #dc5555' }}
                >
                  {palletError}
                </div>
              )}

              {palletSuccess && (
                <div
                  className="content-card"
                  role="status"
                  style={{ padding: 16, marginBottom: 16, color: '#137a52', borderLeft: '4px solid #16a36a' }}
                >
                  {palletSuccess}
                </div>
              )}

              {canManagePallets && (
                <div className="content-card" style={{ padding: 24, marginBottom: 20 }}>
                  <div className="card-heading">
                    <div>
                      <h3>Load New Pallet</h3>
                      <p>Enter pallet details and choose an available storage location.</p>
                    </div>
                  </div>

                  <form onSubmit={handleLoadPallet}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                        gap: 16,
                        marginBottom: 18
                      }}
                    >
                      <label style={{ display: 'grid', gap: 7 }}>
                        <span>Pallet Number</span>
                        <input
                          value={palletForm.pallet_number}
                          onChange={(e) => setPalletForm({ ...palletForm, pallet_number: e.target.value })}
                          placeholder="e.g. PALLET-001"
                          maxLength={50}
                          required
                        />
                      </label>

                      <label style={{ display: 'grid', gap: 7 }}>
                        <span>Barcode</span>
                        <input
                          value={palletForm.barcode}
                          onChange={(e) => setPalletForm({ ...palletForm, barcode: e.target.value })}
                          placeholder="Enter barcode"
                          maxLength={100}
                          required
                        />
                      </label>

                      <label style={{ display: 'grid', gap: 7 }}>
                        <span>Product Name</span>
                        <input
                          value={palletForm.product_name}
                          onChange={(e) => setPalletForm({ ...palletForm, product_name: e.target.value })}
                          placeholder="Enter product name"
                          maxLength={200}
                          required
                        />
                      </label>

                      <label style={{ display: 'grid', gap: 7 }}>
                        <span>Quantity</span>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={palletForm.quantity}
                          onChange={(e) => setPalletForm({ ...palletForm, quantity: Number(e.target.value) })}
                          required
                        />
                      </label>

                      <label style={{ display: 'grid', gap: 7 }}>
                        <span>Destination Location</span>
                        <select
                          value={palletForm.destination_code}
                          onChange={(e) => setPalletForm({ ...palletForm, destination_code: e.target.value })}
                          required
                        >
                          <option value="">Select an available location</option>
                          {locations
                            .filter((location) => !location.transfer && !location.occupied)
                            .map((location) => (
                              <option key={location.code} value={location.code}>
                                {location.code}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>

                    <button className="primary-button" type="submit">
                      Load Pallet
                    </button>
                  </form>
                </div>
              )}

              {canManagePallets && (
                <div className="content-card" style={{ padding: 24, marginBottom: 20 }}>
                  <div className="card-heading">
                    <div>
                      <h3>Unload Pallet</h3>
                      <p>Select an occupied location to remove its pallet from storage.</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                    <select
                      value={unloadLocation}
                      onChange={(e) => setUnloadLocation(e.target.value)}
                      style={{ minWidth: 240 }}
                    >
                      <option value="">Select an occupied location</option>
                      {pallets.map((pallet) => (
                        <option key={pallet.id} value={pallet.location_code}>
                          {pallet.location_code} — {pallet.pallet_number}
                        </option>
                      ))}
                    </select>

                    <button
                      className="primary-button"
                      type="button"
                      disabled={!unloadLocation}
                      onClick={handleUnloadPallet}
                    >
                      Unload Selected Pallet
                    </button>
                  </div>
                </div>
              )}

              {!canManagePallets && (
                <div className="content-card" style={{ padding: 18, marginBottom: 20 }}>
                  <strong>Read-only access</strong>
                  <p>You can view pallet inventory, but your account cannot load or unload pallets.</p>
                </div>
              )}

              <div className="content-card" style={{ padding: 24 }}>
                <div className="card-heading">
                  <div>
                    <h3>Pallet Inventory</h3>
                    <p>Currently stored pallets</p>
                  </div>
                  <span className="neutral-tag">{pallets.length} Pallets</span>
                </div>

                {palletLoading ? (
                  <p>Loading pallet inventory...</p>
                ) : pallets.length === 0 ? (
                  <p>No pallets are currently stored.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr>
                          <th style={{ padding: '12px 10px' }}>Pallet Number</th>
                          <th style={{ padding: '12px 10px' }}>Barcode</th>
                          <th style={{ padding: '12px 10px' }}>Product</th>
                          <th style={{ padding: '12px 10px' }}>Quantity</th>
                          <th style={{ padding: '12px 10px' }}>Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pallets.map((pallet) => (
                          <tr key={pallet.id}>
                            <td style={{ padding: '12px 10px' }}>{pallet.pallet_number}</td>
                            <td style={{ padding: '12px 10px' }}>{pallet.barcode}</td>
                            <td style={{ padding: '12px 10px' }}>{pallet.product_name}</td>
                            <td style={{ padding: '12px 10px' }}>{pallet.quantity}</td>
                            <td style={{ padding: '12px 10px' }}>{pallet.location_code}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {activePage === 'Occupancy History' && (
            <section className="page-section">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">WAREHOUSE ANALYTICS</div>
                  <h1>Occupancy History</h1>
                  <p>Daily storage utilization based on recorded warehouse history.</p>
                </div>
              </div>

              {historyError && (
                <div className="content-card" role="alert" style={{ padding: 16, marginBottom: 16, color: '#b42318', borderLeft: '4px solid #dc5555' }}>
                  {historyError}
                </div>
              )}

              <div className="stats-grid" style={{ marginBottom: 20 }}>
                <div className="stat-card">
                  <div className="stat-top"><span>Total Capacity</span><div className="stat-icon blue"><Boxes size={18} strokeWidth={1.8} /></div></div>
                  <h2>{historyTotalLocations}</h2>
                  <div className="stat-description">Storage locations</div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Days Returned</span><div className="stat-icon purple"><CalendarDays size={18} strokeWidth={1.8} /></div></div>
                  <h2>{occupancyHistory.length}</h2>
                  <div className="stat-description">Records returned by API</div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Latest Occupancy</span><div className="stat-icon red"><PackageCheck size={18} strokeWidth={1.8} /></div></div>
                  <h2>{occupancyHistory.length ? `${occupancyHistory[occupancyHistory.length - 1].occupancy_percentage}%` : '—'}</h2>
                  <div className="stat-description">Most recent returned record</div>
                </div>
              </div>

              <div className="content-card" style={{ padding: 24, marginBottom: 20 }}>
                <div className="card-heading">
                  <div><h3>Seven-Day Occupancy and Free Capacity</h3><p>Daily occupied and available storage locations (stacked to total capacity)</p></div>
                  <span className="neutral-tag">{occupancyHistory.length} records</span>
                </div>
                <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', margin: '12px 0 4px', fontSize: 13, color: '#526174' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><i style={{ width: 11, height: 11, borderRadius: 3, background: '#315f8a', display: 'inline-block' }} /> Occupied</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><i style={{ width: 11, height: 11, borderRadius: 3, background: '#55ad88', display: 'inline-block' }} /> Free capacity</span>
                </div>

                {historyLoading && occupancyHistory.length === 0 ? (
                  <p>Loading occupancy history...</p>
                ) : occupancyHistory.length === 0 ? (
                  <p>No occupancy history records are available.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${occupancyHistory.length}, minmax(70px, 1fr))`, gap: 14, alignItems: 'end', minHeight: 260, overflowX: 'auto', paddingTop: 18 }}>
                    {occupancyHistory.map((item) => {
                      const total = Math.max(1, Number(historyTotalLocations) || 24)
                      const occupied = Math.max(0, Math.min(total, Number(item.occupied_count) || 0))
                      const free = Math.max(0, Math.min(total - occupied, Number(item.free_count) || 0))
                      const occupiedHeight = occupied / total * 100
                      const freeHeight = free / total * 100
                      const percentage = occupied / total * 100
                      const dateLabel = new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
                      return (
                        <div key={item.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, minWidth: 65 }}>
                          <strong style={{ fontSize: 13 }}>{occupied} / {free}</strong>
                          <div style={{ height: 170, width: '100%', background: '#edf2f7', borderRadius: 8, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden' }} title={`${occupied} occupied · ${free} free`}>
                            <div style={{ width: '100%', height: `${freeHeight}%`, background: '#55ad88', transition: 'height 0.3s ease' }} />
                            <div style={{ width: '100%', height: `${occupiedHeight}%`, background: '#315f8a', transition: 'height 0.3s ease' }} />
                          </div>
                          <strong style={{ fontSize: 12 }}>{percentage.toFixed(2)}% occupied</strong>
                          <small style={{ color: '#718096' }}>{dateLabel}</small>
                        </div>
                      )
                    })}
                  </div>
                )}
                <p style={{ color: '#718096', fontSize: 12, marginTop: 16 }}>Each column represents the full storage capacity. Blue shows occupied locations; green shows free capacity. Values are taken from the backend history API and refresh every 5 seconds.</p>
              </div>

              <div className="content-card" style={{ padding: 24 }}>
                <div className="card-heading">
                  <div><h3>Daily Occupancy Details</h3><p>Occupied and available storage locations</p></div>
                </div>
                {occupancyHistory.length === 0 ? (
                  <p>No daily records to display.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead><tr>
                        <th style={{ padding: 12 }}>Date</th>
                        <th style={{ padding: 12 }}>Occupied</th>
                        <th style={{ padding: 12 }}>Available</th>
                        <th style={{ padding: 12 }}>Occupancy</th>
                      </tr></thead>
                      <tbody>
                        {occupancyHistory.map((item) => (
                          <tr key={item.date}>
                            <td style={{ padding: 12 }}>{new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                            <td style={{ padding: 12 }}>{item.occupied_count}</td>
                            <td style={{ padding: 12 }}>{item.free_count}</td>
                            <td style={{ padding: 12 }}>{Number(item.occupancy_percentage).toFixed(2)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {activePage === 'Shuttle Status' && (
            <section className="page-section">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">WAREHOUSE OPERATIONS</div>
                  <h1>Shuttle Status</h1>
                  <p>Live equipment status and battery monitoring.</p>
                </div>
              </div>

              {shuttleError && (
                <div className="content-card" role="alert" style={{ padding: 16, marginBottom: 16, color: '#b42318', borderLeft: '4px solid #dc5555' }}>
                  {shuttleError}
                </div>
              )}

              {shuttleLoading && !shuttle ? (
                <div className="content-card" style={{ padding: 24 }}>Loading shuttle information...</div>
              ) : shuttle ? (
                <div className="content-card" style={{ padding: 28 }}>
                  <div className="card-heading">
                    <div>
                      <h3>Shuttle Overview</h3>
                      <p>Equipment monitoring · Automatically refreshes every 5 seconds</p>
                    </div>
                    <span className="online-badge">● Connected</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginTop: 24 }}>
                    <div style={{ padding: 20, background: '#f5f8fc', borderRadius: 12 }}>
                      <div className="eyebrow">SHUTTLE ID</div>
                      <h2 style={{ margin: '12px 0 0' }}>{shuttle.shuttle_id}</h2>
                    </div>
                    <div style={{ padding: 20, background: '#f5f8fc', borderRadius: 12 }}>
                      <div className="eyebrow">CURRENT STATUS</div>
                      <h2 style={{ margin: '12px 0 0', textTransform: 'capitalize' }}>{shuttle.status}</h2>
                    </div>
                    <div style={{ padding: 20, background: '#f5f8fc', borderRadius: 12 }}>
                      <div className="eyebrow">BATTERY LEVEL</div>
                      <h2 style={{ margin: '12px 0 10px' }}>{shuttle.battery_level}%</h2>
                      <div style={{ height: 10, background: '#dce5ef', borderRadius: 20, overflow: 'hidden' }}>
                        <div style={{
                          width: `${Math.max(0, Math.min(100, Number(shuttle.battery_level) || 0))}%`,
                          height: '100%',
                          background: Number(shuttle.battery_level) <= 20 ? '#dc5555' : '#16a36a',
                          borderRadius: 20,
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: 24, color: '#718096', fontSize: 13 }}>
                    Last updated: {shuttle.updated_at ? new Date(shuttle.updated_at).toLocaleString() : 'Not available'}
                  </div>
                </div>
              ) : (
                <div className="content-card" style={{ padding: 24 }}>No shuttle record is currently available.</div>
              )}
            </section>
          )}

          {activePage === 'User Management' && user.role === 'admin' && (
            <section className="page-section">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">ADMINISTRATION</div>
                  <h1>User Management</h1>
                  <p>Create accounts, assign roles and manage account access.</p>
                </div>
                <span className="neutral-tag">{managedUsers.length} registered users</span>
              </div>

              {usersError && <div className="content-card" role="alert" style={{ padding: 16, marginBottom: 16, color: '#b42318', borderLeft: '4px solid #dc5555' }}>{usersError}</div>}
              {usersSuccess && <div className="content-card" role="status" style={{ padding: 16, marginBottom: 16, color: '#137a52', borderLeft: '4px solid #16a36a' }}>{usersSuccess}</div>}

              <div className="content-card" style={{ padding: 24, marginBottom: 20 }}>
                <div className="card-heading"><div><h3>Create New User</h3><p>New accounts receive the selected warehouse role.</p></div></div>
                <form onSubmit={handleCreateUser}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 18 }}>
                    <label style={{ display: 'grid', gap: 7 }}>Username
                      <input value={userForm.username} onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} autoComplete="off" required />
                    </label>
                    <label style={{ display: 'grid', gap: 7 }}>Email
                      <input type="email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
                    </label>
                    <label style={{ display: 'grid', gap: 7 }}>Temporary password
                      <input type="password" minLength={8} value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} autoComplete="new-password" required />
                    </label>
                    <label style={{ display: 'grid', gap: 7 }}>Role
                      <select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value as 'admin' | 'auditor' | 'technician' })}>
                        <option value="admin">Admin</option>
                        <option value="auditor">Auditor</option>
                        <option value="technician">Technician</option>
                      </select>
                    </label>
                  </div>
                  <button className="primary-button" type="submit" disabled={creatingUser}>{creatingUser ? 'Creating...' : 'Create User'}</button>
                </form>
              </div>

              <div className="content-card" style={{ padding: 24 }}>
                <div className="card-heading"><div><h3>Registered Users</h3><p>Update roles, activate or deactivate accounts, or remove users.</p></div><button className="secondary-button" type="button" onClick={fetchManagedUsers}>Refresh</button></div>
                {usersLoading && managedUsers.length === 0 ? <p>Loading users...</p> : managedUsers.length === 0 ? <p>No users found.</p> : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead><tr><th style={{ padding: 12 }}>Username</th><th style={{ padding: 12 }}>Email</th><th style={{ padding: 12 }}>Role</th><th style={{ padding: 12 }}>Status</th><th style={{ padding: 12 }}>Actions</th></tr></thead>
                      <tbody>{managedUsers.map((managedUser) => (
                        <tr key={managedUser.id}>
                          <td style={{ padding: 12, fontWeight: 600 }}>{managedUser.username}{managedUser.id === user.id ? ' (You)' : ''}</td>
                          <td style={{ padding: 12 }}>{managedUser.email || '—'}</td>
                          <td style={{ padding: 12 }}>
                            <select aria-label={`Role for ${managedUser.username}`} value={managedUser.display_role || 'technician'} disabled={managedUser.id === user.id} onChange={(e) => handleUpdateUserRole(managedUser, e.target.value as 'admin' | 'auditor' | 'technician')}>
                              <option value="admin">Admin</option><option value="auditor">Auditor</option><option value="technician">Technician</option>
                            </select>
                          </td>
                          <td style={{ padding: 12 }}>{managedUser.is_active ? 'Active' : 'Inactive'}</td>
                          <td style={{ padding: 12, whiteSpace: 'nowrap' }}>
                            <button className="secondary-button" type="button" disabled={managedUser.id === user.id} onClick={() => handleToggleUser(managedUser)}>{managedUser.is_active ? 'Deactivate' : 'Activate'}</button>{' '}
                            <button className="secondary-button" type="button" disabled={managedUser.id === user.id} onClick={() => handleDeleteUser(managedUser)}>Delete</button>
                          </td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {activePage !== 'Overview' &&
            activePage !== 'Warehouse Map' &&
            activePage !== 'Pallet Management' &&
            activePage !== 'Shuttle Status' &&
            activePage !== 'Occupancy History' &&
            activePage !== 'User Management' && (
              <section className="page-section">
                <div className="page-heading">
                  <div>
                    <div className="eyebrow">WAREHOUSE OPERATIONS</div>
                    <h1>{activePage}</h1>
                  </div>
                </div>
                <div className="content-card placeholder-card">
                  <div className="placeholder-icon"></div>
                  <h3>{activePage}</h3>
                  <p>This workspace will be connected to your Django API in the next development step.</p>
                  <button className="primary-button" onClick={() => setActivePage('Overview')}>
                    Return to Overview
                  </button>
                </div>
              </section>
            )}

          <footer className="page-footer">
            <span>WAREHOUSEOS · MANAGEMENT PLATFORM</span>
            <span>Version 1.0.0 · Interview Project</span>
          </footer>

        </div>
      </main>
    </div>
  )
}

export default App
