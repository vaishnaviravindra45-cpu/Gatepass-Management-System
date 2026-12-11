
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import {
  ShieldCheck, Users, UserPlus, LogOut, Search, RefreshCw,
  Trash2, Edit3, Clock3, LayoutDashboard, FileDown,
  CheckCircle2, Building2, Activity, BarChart3,
  Settings, HelpCircle, MapPin, Phone, Mail, Camera, X
} from 'lucide-react'
import { request, API } from './api'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'

const EMPTY_FORM = {
  name: '', email: '', phone: '',
  purpose: 'Meeting', personToMeet: ''
}

const NAV_GROUPS = [
  {
    label: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'visitors', label: 'Visitors', icon: Users },
      { id: 'register', label: 'Register Visitor', icon: UserPlus }
    ]
  },
  {
    label: 'CAMPUS OPERATIONS',
    items: [
      { id: 'activity', label: 'Activity Log', icon: Activity },
      { id: 'departments', label: 'Departments', icon: Building2 },
      { id: 'security', label: 'Gate Security', icon: ShieldCheck }
    ]
  },
  {
    label: 'INSIGHTS',
    items: [
      { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 }
    ]
  },
  {
    label: 'PREFERENCES',
    items: [
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'help', label: 'Help & Support', icon: HelpCircle }
    ]
  }
]

function Auth({ mode, onAuth }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'staff'
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)

    try {
      const data = await request(
        mode === 'login' ? '/api/auth/login' : '/api/auth/register',
        { method: 'POST', body: JSON.stringify(form) }
      )

      localStorage.setItem('gatepass_token', data.token)
      localStorage.setItem('gatepass_user', JSON.stringify(data.user))
      onAuth(data.user)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Unable to continue.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-layout">
        <section className="auth-visual">
          <div className="auth-visual-overlay">
            <div className="auth-visual-brand">
              <ShieldCheck size={30} />
              <span>GatePass</span>
            </div>

            <div className="auth-visual-content">
              <p className="eyebrow">SMART CAMPUS SECURITY</p>
              <h1>Welcome to a smarter way to manage visitors.</h1>
              <p>
                A secure, organized and modern visitor management
                experience for your campus.
              </p>
              <div className="auth-feature">
                <ShieldCheck size={18} />
                Secure visitor registration and tracking
              </div>
              <div className="auth-feature">
                <Users size={18} />
                Simple campus visitor management
              </div>
            </div>

            <small>GATEPASS · CAMPUS VISITOR MANAGEMENT</small>
          </div>
        </section>

        <section className="auth-card">
          <div className="brand-mark">
            <ShieldCheck size={30} />
          </div>

          <p className="eyebrow">GATEPASS MANAGEMENT</p>

          <h1>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>

          <p className="muted">
            {mode === 'login'
              ? 'Sign in to manage campus visitors.'
              : 'Register an Admin or Staff account.'}
          </p>

          <form onSubmit={submit}>
            {mode === 'register' && (
              <label>
                Full name
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                />
              </label>
            )}

            <label>
              Email address
              <input
                required
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
              />
            </label>

            <label>
              Password
              <input
                required
                minLength={6}
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
              />
            </label>

            {mode === 'register' && (
              <label>
                Account role
                <select
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            )}

            {error && <div className="error">{error}</div>}

            <button className="primary full" disabled={busy}>
              {busy
                ? 'Please wait...'
                : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="switch">
            {mode === 'login'
              ? "Don't have an account?"
              : 'Already registered?'}
            {' '}
            <button
              type="button"
              className="text-btn"
              onClick={() => navigate(mode === 'login' ? '/register' : '/login')}
            >
              {mode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>

          <p className="tiny">GatePass · Campus Visitor Management</p>
        </section>
      </div>
    </div>
  )
}

function Protected({ user, children }) {
  return user ? children : <Navigate to="/login" replace />
}

function PageHeading({ title, description }) {
  return (
    <div className="page-heading">
      <p className="eyebrow">GATEPASS MANAGEMENT</p>
      <h1>{title}</h1>
      <p className="muted">{description}</p>
    </div>
  )
}

function Dashboard({ user, onLogout }) {
  const [section, setSection] = useState('dashboard')
  const [visitors, setVisitors] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editing, setEditing] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [cameraStream, setCameraStream] = useState(null)
  const videoRef = useRef(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Report date filters
  const [reportStart, setReportStart] = useState('')
  const [reportEnd, setReportEnd] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await request('/api/visitors')
      setVisitors(data.visitors || [])
    } catch (err) {
      setError(err.message || 'Unable to load visitors.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream
    }
  }, [cameraStream])

  useEffect(() => {
    return () => {
      cameraStream?.getTracks().forEach(track => track.stop())
    }
  }, [cameraStream])

  const filtered = useMemo(() => {
    return visitors.filter(visitor => {
      const matchesStatus =
        filter === 'All' || visitor.status === filter

      const searchText = [
        visitor.name, visitor.email, visitor.phone, visitor.personToMeet
      ].join(' ').toLowerCase()

      return matchesStatus && searchText.includes(query.toLowerCase())
    })
  }, [visitors, filter, query])

  const active = visitors.filter(v => v.status === 'Checked In').length
  const checkedOut = visitors.filter(v => v.status === 'Checked Out').length
  const expected = visitors.filter(v => v.status === 'Expected').length

  // Convert a date into local YYYY-MM-DD format.
  function localDateKey(value) {
    if (!value) return ''

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return ''

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  // Filter actual visitor records using the selected date range.
  const reportVisitors = visitors.filter(visitor => {
    const dateKey = localDateKey(
      visitor.createdAt || visitor.updatedAt
    )

    if (!dateKey) return !reportStart && !reportEnd

    return (
      (!reportStart || dateKey >= reportStart) &&
      (!reportEnd || dateKey <= reportEnd)
    )
  })

  const reportActive = reportVisitors.filter(
    visitor => visitor.status === 'Checked In'
  ).length

  const reportExpected = reportVisitors.filter(
    visitor => visitor.status === 'Expected'
  ).length

  const reportCheckedOut = reportVisitors.filter(
    visitor => visitor.status === 'Checked Out'
  ).length

  // Visitor purpose chart data.
  const purposeData = Object.entries(
    reportVisitors.reduce((counts, visitor) => {
      const purpose = visitor.purpose || 'Other'
      counts[purpose] = (counts[purpose] || 0) + 1
      return counts
    }, {})
  ).map(([name, value]) => ({ name, value }))

  // Most frequently visited people / departments.
  const departmentData = Object.entries(
    reportVisitors.reduce((counts, visitor) => {
      const person = visitor.personToMeet || 'Not specified'
      counts[person] = (counts[person] || 0) + 1
      return counts
    }, {})
  )
    .map(([name, visitorsCount]) => ({
      name,
      visitors: visitorsCount
    }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 5)

  // Registrations during the last seven days.
  const dailyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (6 - index))

    const dateKey = localDateKey(date)

    const count = reportVisitors.filter(visitor =>
      localDateKey(visitor.createdAt || visitor.updatedAt) === dateKey
    ).length

    return {
      day: date.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric'
      }),
      visitors: count
    }
  })

  const chartColors = [
    '#8065D8',
    '#35B99A',
    '#F5A64A',
    '#E66B8B',
    '#4E9DE6',
    '#9B8AFB'
  ]

  // Print the current Reports & Analytics page.
  function printReport() {
    window.print()
  }

  // Download the actual filtered visitor records as CSV.
  function exportReportCsv() {
    const rows = [
      [
        'Name',
        'Email',
        'Phone',
        'Purpose',
        'Person to Meet',
        'Status',
        'Registration Date'
      ],
      ...reportVisitors.map(visitor => [
        visitor.name,
        visitor.email,
        visitor.phone,
        visitor.purpose,
        visitor.personToMeet,
        visitor.status,
        visitor.createdAt
          ? new Date(visitor.createdAt).toLocaleString()
          : ''
      ])
    ]

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value ?? '').replaceAll('"', '""')}"`
      ).join(',')
    ).join('\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'gatepass-analytics-report.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  function stopCamera() {
    cameraStream?.getTracks().forEach(track => track.stop())
    setCameraStream(null)
  }

  async function startCamera() {
    setError('')

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera is unavailable. Use localhost or HTTPS.')
      }

      stopCamera()

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      })

      setCameraStream(stream)
    } catch (err) {
      setError(err.message || 'Camera permission denied or camera unavailable.')
    }
  }

  function capturePhoto() {
    const video = videoRef.current

    if (!video || !video.videoWidth) {
      setError('Please wait for the camera preview to load.')
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')
    context.drawImage(video, 0, 0)

    canvas.toBlob(blob => {
      if (!blob) {
        setError('Unable to capture photo.')
        return
      }

      const file = new File([blob], 'visitor-photo.jpg', {
        type: 'image/jpeg'
      })

      setPhotoFile(file)
      setPhotoPreview(URL.createObjectURL(file))
      stopCamera()
      setError('')
    }, 'image/jpeg', 0.9)
  }

  function selectPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be smaller than 5 MB.')
      e.target.value = ''
      return
    }

    setError('')
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    stopCamera()
  }

  async function save(e) {
    e.preventDefault()
    setError('')

    try {
      const formData = new FormData()

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value)
      })

      if (photoFile) formData.append('photo', photoFile)

      await request(
        editing ? `/api/visitors/${editing}` : '/api/visitors',
        {
          method: editing ? 'PUT' : 'POST',
          body: formData
        }
      )

      resetForm()
      await load()
      setSection('visitors')
    } catch (err) {
      setError(err.message || 'Unable to save visitor.')
    }
  }

  function resetForm() {
    stopCamera()
    setEditing(null)
    setForm(EMPTY_FORM)
    setPhotoFile(null)
    setPhotoPreview('')
  }

  async function action(id, kind) {
    setError('')

    try {
      await request(`/api/visitors/${id}/${kind}`, {
        method: 'PATCH'
      })

      await load()
    } catch (err) {
      setError(err.message || 'Unable to update visitor status.')
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this visitor record?')) return

    setError('')

    try {
      await request(`/api/visitors/${id}`, {
        method: 'DELETE'
      })

      await load()
    } catch (err) {
      setError(err.message || 'Unable to delete visitor.')
    }
  }

  function edit(visitor) {
    stopCamera()
    setEditing(visitor._id)

    setForm({
      name: visitor.name || '',
      email: visitor.email || '',
      phone: visitor.phone || '',
      purpose: visitor.purpose || 'Meeting',
      personToMeet: visitor.personToMeet || ''
    })

    setPhotoFile(null)
    setPhotoPreview(visitor.photo ? `${API}${visitor.photo}` : '')
    setSection('register')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  function exportCsv() {
    const rows = [
      ['Name', 'Email', 'Phone', 'Purpose', 'Person to meet', 'Status'],
      ...filtered.map(visitor => [
        visitor.name,
        visitor.email,
        visitor.phone,
        visitor.purpose,
        visitor.personToMeet,
        visitor.status
      ])
    ]

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value || '').replaceAll('"', '""')}"`
      ).join(',')
    ).join('\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'gatepass-visitors.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  function StatCard({ icon: Icon, label, value, color }) {
    return (
      <div className="stat">
        <span className={`stat-icon ${color}`}>
          <Icon size={22} />
        </span>
        <div>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      </div>
    )
  }

  function renderVisitorForm() {
    return (
      <section className="panel form-panel">
        <div className="panel-head">
          <div>
            <h3>{editing ? 'Edit visitor' : 'Register a visitor'}</h3>
            <p className="muted">Enter visitor details below.</p>
          </div>
          <UserPlus />
        </div>

        <form onSubmit={save} className="visitor-form">
          <label>
            Visitor name
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Full name"
            />
          </label>

          <label>
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="visitor@email.com"
            />
          </label>

          <label>
            Phone
            <input
              required
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone number"
            />
          </label>

          <label>
            Purpose
            <select
              value={form.purpose}
              onChange={e => setForm({ ...form, purpose: e.target.value })}
            >
              <option>Meeting</option>
              <option>Interview</option>
              <option>Delivery</option>
              <option>Personal visit</option>
              <option>Other</option>
            </select>
          </label>

          <label className="wide">
            Person to meet
            <input
              value={form.personToMeet}
              onChange={e => setForm({
                ...form,
                personToMeet: e.target.value
              })}
              placeholder="Staff / department name"
            />
          </label>

          <div className="wide photo-upload">
            <label>Visitor Profile Photo</label>

            <div className="photo-upload-area">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Visitor preview"
                  className="photo-preview"
                />
              ) : (
                <div className="photo-placeholder">
                  <Camera size={28} />
                  <span>No photo selected</span>
                </div>
              )}

              <div className="photo-controls">
                <label className="secondary upload-button">
                  <Camera size={16} />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={selectPhoto}
                  />
                </label>

                <button
                  type="button"
                  className="secondary upload-button"
                  onClick={startCamera}
                >
                  <Camera size={16} />
                  Take Photo
                </button>

                {photoPreview && (
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => {
                      setPhotoFile(null)
                      setPhotoPreview('')
                    }}
                    title="Clear photo preview"
                  >
                    <X size={16} />
                  </button>
                )}

                <small>JPG or PNG · Maximum 5 MB</small>
              </div>
            </div>

            {cameraStream && (
              <div className="camera-box">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="camera-video"
                />

                <div className="camera-actions">
                  <button
                    type="button"
                    className="primary"
                    onClick={capturePhoto}
                  >
                    <Camera size={16} />
                    Capture Photo
                  </button>

                  <button
                    type="button"
                    className="secondary"
                    onClick={stopCamera}
                  >
                    Close Camera
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button className="primary" type="submit">
              {editing ? 'Save changes' : 'Register visitor'}
            </button>

            {editing && (
              <button
                type="button"
                className="secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>
    )
  }

  function renderVisitorTable() {
    return (
      <section className="panel table-panel">
        <div className="table-heading">
          <div>
            <h3>Visitor records</h3>
            <p className="muted">Manage registered visitor records.</p>
          </div>

          <button className="secondary" onClick={exportCsv}>
            <FileDown size={16} />
            Export CSV
          </button>
        </div>

        <div className="toolbar">
          <div className="search">
            <Search size={17} />
            <input
              placeholder="Search visitors..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option>All</option>
            <option>Expected</option>
            <option>Checked In</option>
            <option>Checked Out</option>
          </select>

          <button
            className="icon-btn"
            onClick={load}
            title="Refresh"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {loading ? (
          <p className="muted pad">Loading visitors...</p>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <Users size={30} />
            <b>No visitor records found</b>
            <span>Register a visitor to get started.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>VISITOR</th>
                  <th>PURPOSE</th>
                  <th>PERSON TO MEET</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(visitor => (
                  <tr key={visitor._id}>
                    <td>
                      <div className="visitor-profile">
                        {visitor.photo ? (
                          <img
                            src={`${API}${visitor.photo}`}
                            alt={visitor.name}
                            className="visitor-avatar"
                          />
                        ) : (
                          <div className="visitor-avatar fallback-avatar">
                            {visitor.name?.charAt(0)?.toUpperCase() || 'V'}
                          </div>
                        )}

                        <div>
                          <b>{visitor.name}</b>
                          <small>
                            {visitor.email} · {visitor.phone}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{visitor.purpose}</td>
                    <td>{visitor.personToMeet || '—'}</td>

                    <td>
                      <span className={`status ${
                        String(visitor.status || '')
                          .toLowerCase().replace(' ', '-')
                      }`}>
                        {visitor.status}
                      </span>
                    </td>

                    <td>
                      <div className="actions">
                        {visitor.status !== 'Checked In' && (
                          <button
                            className="mini"
                            onClick={() => action(visitor._id, 'checkin')}
                          >
                            Check in
                          </button>
                        )}

                        {visitor.status === 'Checked In' && (
                          <button
                            className="mini"
                            onClick={() => action(visitor._id, 'checkout')}
                          >
                            Check out
                          </button>
                        )}

                        <button
                          className="icon-btn"
                          onClick={() => edit(visitor)}
                          title="Edit"
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          className="icon-btn danger"
                          onClick={() => remove(visitor._id)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    )
  }

  const currentPage =
    NAV_GROUPS.flatMap(group => group.items)
      .find(item => item.id === section)?.label || 'Dashboard'

  return (
    <div className={`app-shell ${section === 'reports' ? 'printing-reports' : ''}`}>
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 14mm;
          }

          body {
            background: #ffffff !important;
            color: #111827 !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .printing-reports {
            display: block !important;
            min-height: 0 !important;
            background: #ffffff !important;
          }

          .printing-reports .sidebar,
          .printing-reports .topbar,
          .printing-reports footer,
          .printing-reports .report-actions {
            display: none !important;
          }

          .printing-reports .main {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
          }

          .printing-reports .page-heading {
            margin: 0 0 18px !important;
          }

          .printing-reports .page-heading h1 {
            color: #111827 !important;
            font-size: 25px !important;
          }

          .printing-reports .page-heading p,
          .printing-reports .muted {
            color: #4b5563 !important;
          }

          .printing-reports .page-card,
          .printing-reports .stat,
          .printing-reports .stats,
          .printing-reports .content-grid {
            break-inside: avoid;
            box-shadow: none !important;
          }

          .printing-reports .page-card {
            border: 1px solid #d1d5db !important;
            background: #ffffff !important;
          }

          .printing-reports table {
            width: 100% !important;
            border-collapse: collapse !important;
          }

          .printing-reports th,
          .printing-reports td {
            color: #111827 !important;
            border-bottom: 1px solid #d1d5db !important;
            padding: 8px !important;
          }

          .printing-reports .status,
          .printing-reports .role-pill {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .printing-reports .recharts-responsive-container {
            min-height: 220px;
          }
        }
      `}</style>

      <aside className="sidebar">
        <div className="logo">
          <ShieldCheck />
          <span>GatePass</span>
        </div>

        <nav>
          {NAV_GROUPS.map(group => (
            <div className="nav-group" key={group.label}>
              <div className="nav-caption">{group.label}</div>

              {group.items.map(item => {
                const Icon = item.icon

                return (
                  <button
                    key={item.id}
                    className={`nav-link ${
                      section === item.id ? 'active' : ''
                    }`}
                    onClick={() => {
                      setSection(item.id)
                      setError('')
                    }}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>

                    {item.id === 'visitors' && (
                      <span className="nav-count">
                        {visitors.length}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="avatar">
            {user.name?.[0]?.toUpperCase() || 'U'}
          </div>

          <div className="user-meta">
            <b>{user.name}</b>
            <small>{user.role}</small>
          </div>

          <button
            className="icon-btn"
            onClick={onLogout}
            title="Logout"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">CAMPUS SECURITY</p>
            <h2>{currentPage}</h2>
          </div>

          <div className="top-user">
            <span className="online-dot"></span>
            {user.name}
            <span className="role-pill">{user.role}</span>
          </div>
        </header>

        {error && <div className="error page-error">{error}</div>}

        {/* DASHBOARD */}
        {section === 'dashboard' && (
          <>
            <section className="dashboard-hero campus-image-hero">
              <img
                src="/images/campus-banner.jpg"
                alt="Modern university campus"
                className="campus-hero-image"
              />

              <div className="dashboard-hero-content campus-hero-content">
                <p className="eyebrow">SMART CAMPUS SECURITY</p>
                <h1>Your campus. Safer. Smarter. Connected.</h1>
                <p>
                  Monitor visitor activity, manage campus entries and
                  keep every visit organized with GatePass.
                </p>

                <div className="campus-hero-tag">
                  <ShieldCheck size={17} />
                  Secure Campus Management
                </div>
              </div>
            </section>

            <section className="welcome">
              <div>
                <p className="eyebrow">OVERVIEW</p>
                <h1>
                  Good to see you, {user.name?.split(' ')[0]} 👋
                </h1>
                <p className="muted">
                  Track visitors, manage entries and keep your campus secure.
                </p>
              </div>

              <div className="welcome-icon">
                <Building2 size={42} />
              </div>
            </section>

            <section className="stats">
              <StatCard
                icon={Users}
                label="Total visitors"
                value={visitors.length}
                color="purple"
              />
              <StatCard
                icon={CheckCircle2}
                label="Currently inside"
                value={active}
                color="green"
              />
              <StatCard
                icon={Clock3}
                label="Expected / other"
                value={visitors.length - active}
                color="orange"
              />
            </section>

            <section className="content-grid">
              {renderVisitorForm()}

              <div className="panel info-panel">
                <h3>Quick guide</h3>

                {[
                  ['01', 'Register visitor', 'Add visitor information using the form.'],
                  ['02', 'Check in / out', 'Update a visitor campus entry status.'],
                  ['03', 'Review records', 'Search, filter and export visitor data.']
                ].map(([number, title, description]) => (
                  <div className="guide-item" key={number}>
                    <span className="guide-number">{number}</span>
                    <div>
                      <b>{title}</b>
                      <p>{description}</p>
                    </div>
                  </div>
                ))}

                <div className="note">
                  <ShieldCheck size={18} />
                  Visitor records are stored in your connected database.
                </div>
              </div>
            </section>

            {renderVisitorTable()}
          </>
        )}

        {/* VISITORS */}
        {section === 'visitors' && (
          <>
            <PageHeading
              title="Visitor Management"
              description="Search, filter and manage all campus visitors."
            />
            {renderVisitorTable()}
          </>
        )}

        {/* REGISTER */}
        {section === 'register' && (
          <>
            <PageHeading
              title="Register Visitor"
              description="Add a new visitor to the campus."
            />
            {renderVisitorForm()}
          </>
        )}

        {/* ACTIVITY LOG */}
        {section === 'activity' && (
          <>
            <PageHeading
              title="Activity Log"
              description="View recent activity from visitor records."
            />

            <div className="page-card">
              <h3>Recent activity</h3>

              {visitors.length === 0 ? (
                <p>No visitor activity available yet.</p>
              ) : (
                [...visitors]
                  .sort((a, b) =>
                    new Date(b.updatedAt || b.createdAt || 0) -
                    new Date(a.updatedAt || a.createdAt || 0)
                  )
                  .map(visitor => (
                    <div className="activity-item" key={visitor._id}>
                      <b>{visitor.name}</b>
                      <p>
                        Visitor status: <strong>{visitor.status}</strong>
                      </p>
                      <small>
                        Purpose: {visitor.purpose} · {
                          visitor.personToMeet || 'No contact specified'
                        }
                      </small>
                    </div>
                  ))
              )}

              <p className="muted">
                This view is based on current visitor records, not a
                separate permanent audit log.
              </p>
            </div>
          </>
        )}

        {/* DEPARTMENTS */}
        {section === 'departments' && (
          <>
            <PageHeading
              title="Campus Departments"
              description="Quick directory of campus offices and departments."
            />

            <div className="directory-grid">
              {[
                ['Administration Office', 'General campus administration and management.'],
                ['Admissions Office', 'Student admission and enquiry support.'],
                ['Faculty & Departments', 'Academic staff and department offices.'],
                ['IT & Infrastructure', 'Technical support and campus systems.'],
                ['Library', 'Library services and resource assistance.'],
                ['Facilities & Security', 'Campus maintenance and security services.']
              ].map(([name, description]) => (
                <div className="directory-card" key={name}>
                  <Building2 size={25} />
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* GATE SECURITY */}
        {section === 'security' && (
          <>
            <PageHeading
              title="Gate Security"
              description="Campus entry verification and student enquiry checkpoint."
            />

            <section
              className="page-card"
              style={{ padding: 0, overflow: 'hidden' }}
            >
              <img
                src="/images/security-gate.png"
                alt="Security guard checking a student's college ID at the campus entrance"
                style={{
                  display: 'block',
                  width: '100%',
                  height: 'auto',
                  maxHeight: '460px',
                  objectFit: 'cover'
                }}
              />

              <div style={{ padding: '24px 28px' }}>
                <p className="eyebrow">CAMPUS ENTRY VERIFICATION</p>

                <h2 style={{ margin: '8px 0 10px' }}>
                  A safer entry for every student and visitor
                </h2>

                <p className="muted" style={{ lineHeight: 1.7 }}>
                  Security personnel can enquire about the purpose of a visit,
                  verify college identity cards, confirm the person or department
                  being visited, and guide students and visitors through the
                  campus entry process.
                </p>

                <div className="note" style={{ marginTop: '18px' }}>
                  <ShieldCheck size={18} />
                  Verify identity and visit details before allowing campus access.
                </div>
              </div>
            </section>
          </>
        )}

        {/* REPORTS AND ANALYTICS */}
        {section === 'reports' && (
          <>
            <PageHeading
              title="Reports & Analytics"
              description="Live insights generated from your actual campus visitor records."
            />

            <div
              className="page-card report-toolbar"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '16px',
                alignItems: 'end',
                justifyContent: 'space-between',
                marginBottom: '22px'
              }}
            >
              <div>
                <h3 style={{ marginBottom: '12px' }}>
                  Report date range
                </h3>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                    alignItems: 'end'
                  }}
                >
                  <label>
                    From
                    <input
                      type="date"
                      value={reportStart}
                      onChange={event => setReportStart(event.target.value)}
                    />
                  </label>

                  <label>
                    To
                    <input
                      type="date"
                      value={reportEnd}
                      onChange={event => setReportEnd(event.target.value)}
                    />
                  </label>

                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      setReportStart('')
                      setReportEnd('')
                    }}
                  >
                    Clear dates
                  </button>
                </div>
              </div>

              <div
                className="report-actions"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px'
                }}
              >
                <button
                  type="button"
                  className="secondary"
                  onClick={printReport}
                >
                  <FileDown size={17} />
                  Print / Save PDF
                </button>

                <button
                  type="button"
                  className="primary report-button"
                  onClick={exportReportCsv}
                >
                  <FileDown size={17} />
                  Download CSV
                </button>
              </div>
            </div>

            <section className="stats">
              <StatCard
                icon={Users}
                label="Total visitors"
                value={reportVisitors.length}
                color="purple"
              />

              <StatCard
                icon={CheckCircle2}
                label="Currently inside"
                value={reportActive}
                color="green"
              />

              <StatCard
                icon={Clock3}
                label="Expected"
                value={reportExpected}
                color="orange"
              />

              <StatCard
                icon={LogOut}
                label="Checked out"
                value={reportCheckedOut}
                color="purple"
              />
            </section>

            {/* DAILY VISITOR BAR CHART */}
            <div className="page-card" style={{ marginTop: '22px' }}>
              <div className="panel-head">
                <div>
                  <h3>Visitor activity</h3>
                  <p className="muted">
                    Daily visitor registrations over the last seven days.
                  </p>
                </div>
                <BarChart3 size={24} />
              </div>

              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="day" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />

                    <Bar
                      dataKey="visitors"
                      name="Visitors"
                      fill="#8065D8"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* PURPOSE AND CONTACT ANALYTICS */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px',
                marginTop: '20px'
              }}
            >
              <div className="page-card">
                <h3>Visit purpose breakdown</h3>
                <p className="muted">
                  Reasons visitors came to campus.
                </p>

                {purposeData.length === 0 ? (
                  <p className="muted">
                    No visitor data available for this period.
                  </p>
                ) : (
                  <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={purposeData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="45%"
                          outerRadius={85}
                          label
                        >
                          {purposeData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={chartColors[index % chartColors.length]}
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="page-card">
                <h3>Top persons / departments</h3>
                <p className="muted">
                  Most frequently visited contacts.
                </p>

                {departmentData.length === 0 ? (
                  <p className="muted">
                    No visitor data available for this period.
                  </p>
                ) : (
                  departmentData.map((item, index) => (
                    <div
                      className="settings-row"
                      key={item.name}
                      style={{ padding: '14px 0' }}
                    >
                      <span>
                        <b>{index + 1}.</b> {item.name}
                      </span>
                      <b>{item.visitors}</b>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* REPORT TABLE */}
            <div className="page-card" style={{ marginTop: '20px' }}>
              <div className="table-heading">
                <div>
                  <h3>Report summary</h3>
                  <p className="muted">
                    Actual visitor records matching your selected date range.
                  </p>
                </div>

                <span className="role-pill">
                  {reportVisitors.length} records
                </span>
              </div>

              {reportVisitors.length === 0 ? (
                <div className="empty">
                  <Users size={30} />
                  <b>No records for this period</b>
                  <span>
                    Register visitors or clear the date filters.
                  </span>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>VISITOR</th>
                        <th>PURPOSE</th>
                        <th>PERSON TO MEET</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {reportVisitors.map(visitor => (
                        <tr key={visitor._id}>
                          <td>
                            <b>{visitor.name}</b>
                            <small>{visitor.email}</small>
                          </td>

                          <td>{visitor.purpose}</td>
                          <td>{visitor.personToMeet || '—'}</td>

                          <td>
                            <span
                              className={`status ${
                                String(visitor.status || '')
                                  .toLowerCase().replace(' ', '-')
                              }`}
                            >
                              {visitor.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* SETTINGS */}
        {section === 'settings' && (
          <>
            <PageHeading
              title="Settings"
              description="View your GatePass account information."
            />

            <div className="settings-grid">
              <div className="settings-panel">
                <h3>Account information</h3>
                <div className="settings-row">
                  <span>Name</span>
                  <b>{user.name}</b>
                </div>
                <div className="settings-row">
                  <span>Email</span>
                  <b>{user.email}</b>
                </div>
                <div className="settings-row">
                  <span>Role</span>
                  <b>{user.role}</b>
                </div>
              </div>

              <div className="settings-panel">
                <h3>Application information</h3>
                <div className="settings-row">
                  <span>Application</span>
                  <b>GatePass</b>
                </div>
                <div className="settings-row">
                  <span>Frontend</span>
                  <b>React + Vite</b>
                </div>
                <div className="settings-row">
                  <span>Backend</span>
                  <b>Node.js</b>
                </div>
                <div className="settings-row">
                  <span>Database</span>
                  <b>MongoDB</b>
                </div>
              </div>
            </div>
          </>
        )}

        {/* HELP AND SUPPORT */}
        {section === 'help' && (
          <>
            <PageHeading
              title="Help & Support"
              description="Helpful information about using GatePass."
            />

            <div className="help-grid">
              {[
                [
                  Users,
                  'How do I register a visitor?',
                  'Open Register Visitor, enter the visitor details and click Register Visitor.'
                ],
                [
                  CheckCircle2,
                  'How do I check in a visitor?',
                  'Open Visitors and click Check in beside the visitor record.'
                ],
                [
                  Clock3,
                  'How do I check out?',
                  'Find a checked-in visitor and click Check out.'
                ],
                [
                  FileDown,
                  'How do I download reports?',
                  'Open Reports & Analytics and select Print / Save PDF or Download CSV.'
                ]
              ].map(([Icon, title, description]) => (
                <div className="faq-card" key={title}>
                  <Icon size={24} />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>

            <div className="page-card support-card">
              <h3>Support information</h3>
              <p>
                <Mail size={15} />
                Contact your campus administrator for account assistance.
              </p>
              <p>
                <Phone size={15} />
                Contact campus security for visitor entry issues.
              </p>
              <p>
                <MapPin size={15} />
                GatePass Campus Visitor Management System.
              </p>
            </div>
          </>
        )}

        <footer>
          © 2026 GatePass · Smart Visitor Management System
        </footer>
      </main>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gatepass_user'))
    } catch {
      return null
    }
  })

  function logout() {
    localStorage.removeItem('gatepass_token')
    localStorage.removeItem('gatepass_user')
    setUser(null)
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user
            ? <Navigate to="/" replace />
            : <Auth mode="login" onAuth={setUser} />
        }
      />

      <Route
        path="/register"
        element={
          user
            ? <Navigate to="/" replace />
            : <Auth mode="register" onAuth={setUser} />
        }
      />

      <Route
        path="/"
        element={
          <Protected user={user}>
            <Dashboard user={user} onLogout={logout} />
          </Protected>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  )
}
