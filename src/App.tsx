import { useEffect, useState, type FormEvent } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  BarChart3, Bell, GraduationCap, LayoutDashboard, LogOut, Menu, Search,
  Settings, School, UserRoundCheck, UsersRound, X,
} from 'lucide-react'
import { db, seedDatabase, type Role, type Student, type Teacher, type User } from './data'
import './App.css'

type SessionUser = Pick<User, 'id' | 'name' | 'email' | 'role'>

function getSession(): SessionUser | null {
  const value = localStorage.getItem('school-session')
  return value ? JSON.parse(value) : null
}

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@school.demo')
  const [password, setPassword] = useState('Admin@123')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    await seedDatabase()
    const user = await db.users.where('email').equals(email.trim().toLowerCase()).first()
    if (!user || user.password !== password || !user.active) {
      setError('Invalid email or password.')
      return
    }
    const session: SessionUser = { id: user.id, name: user.name, email: user.email, role: user.role }
    localStorage.setItem('school-session', JSON.stringify(session))
    navigate('/dashboard')
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-mark"><GraduationCap size={28} /></div>
        <div>
          <span>School Management</span>
          <small>Administration Portal</small>
        </div>
      </section>
      <section className="login-card">
        <div className="login-heading">
          <div className="login-icon"><School size={24} /></div>
          <div>
            <p>Welcome back</p>
            <h1>Sign in to your account</h1>
          </div>
        </div>
        <form onSubmit={submit}>
          <label>Email address
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" required />
          </label>
          <label>Password
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" required />
          </label>
          {error && <div className="form-error">{error}</div>}
          <button className="primary-button login-button" type="submit">Sign in</button>
        </form>
        <div className="demo-accounts">
          <b>Demo accounts</b>
          <button type="button" onClick={() => { setEmail('admin@school.demo'); setPassword('Admin@123') }}>Administrator</button>
          <button type="button" onClick={() => { setEmail('principal@school.demo'); setPassword('Principal@123') }}>Principal</button>
          <button type="button" onClick={() => { setEmail('teacher@school.demo'); setPassword('Teacher@123') }}>Teacher</button>
        </div>
      </section>
      <p className="login-footer">Secure access for authorized school staff</p>
    </main>
  )
}

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Students', path: '/students', icon: UsersRound },
  { label: 'Teachers', path: '/teachers', icon: UserRoundCheck },
  { label: 'Classes', path: '/classes', icon: GraduationCap },
  { label: 'School Setup', path: '/school-setup', icon: Settings, adminOnly: true },
] as const

function AppLayout({ session, onLogout }: { session: SessionUser; onLogout: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const allowed = rolePages[session.role]
  const visibleItems = navItems.filter(item => allowed.includes(item.label) && (!('adminOnly' in item) || session.role === 'Administrator'))

  return (
    <div className="app-shell">
      <aside className={mobileOpen ? 'sidebar open' : 'sidebar'}>
        <div className="sidebar-head">
          <div className="brand-mark"><GraduationCap size={23} /></div>
          <div><strong>Green Valley</strong><small>School Portal</small></div>
          <button className="icon-button close-sidebar" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <nav>
          {visibleItems.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="avatar">{session.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</div>
          <div className="user-copy"><strong>{session.name}</strong><small>{session.role}</small></div>
          <button className="icon-button" onClick={onLogout} title="Sign out"><LogOut size={17} /></button>
        </div>
      </aside>
      {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <div className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
          <div className="topbar-search"><Search size={17} /><input placeholder="Search students, teachers..." /></div>
          <div className="topbar-actions">
            <div className="online-status"><span />Offline ready</div>
            <button className="icon-button notification"><Bell size={19} /><span /></button>
            <div className="top-avatar">{session.name[0]}</div>
          </div>
        </header>
        <main className="page-content"><Routes>
          <Route path="/dashboard" element={<Dashboard session={session} />} />
          <Route path="/students" element={<Students />} />
          <Route path="/teachers" element={<Teachers />} />
          <Route path="/classes" element={<Classes session={session} />} />
          <Route path="/school-setup" element={session.role === 'Administrator' ? <SchoolSetup /> : <Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes></main>
      </div>
    </div>
  )
}

const rolePages: Record<Role, string[]> = {
  Administrator: ['Dashboard', 'Students', 'Teachers', 'Classes', 'School Setup'],
  Principal: ['Dashboard', 'Students', 'Teachers', 'Classes'],
  Teacher: ['Dashboard', 'Students', 'Classes'],
}

function Dashboard({ session }: { session: SessionUser }) {
  const [counts, setCounts] = useState({ students: 0, teachers: 0, classes: 0, sections: 0 })
  useEffect(() => {
    Promise.all([db.students.count(), db.teachers.count(), db.classes.count(), db.sections.count()])
      .then(([students, teachers, classes, sections]) => setCounts({ students, teachers, classes, sections }))
  }, [])

  const cards = [
    { label: 'Total Students', value: counts.students, note: '+8 this month', icon: UsersRound, tone: 'blue' },
    { label: 'Teaching Staff', value: counts.teachers, note: 'All active', icon: UserRoundCheck, tone: 'green' },
    { label: 'Classes', value: counts.classes, note: `${counts.sections} sections`, icon: GraduationCap, tone: 'purple' },
    { label: 'Attendance Today', value: '94%', note: 'Updated 10:30 AM', icon: BarChart3, tone: 'orange' },
  ]

  return (
    <>
      <div className="page-heading">
        <div><p>Monday, 18 December 2026</p><h1>Good morning, {session.name.split(' ')[0]}</h1></div>
        <button className="secondary-button"><Bell size={16} />View notices</button>
      </div>
      <div className="stat-grid">
        {cards.map(card => (
          <article className="stat-card" key={card.label}>
            <div className={`stat-icon ${card.tone}`}><card.icon size={21} /></div>
            <div><p>{card.label}</p><strong>{card.value}</strong><small>{card.note}</small></div>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <article className="panel attendance-panel">
          <div className="panel-head"><div><h2>Attendance Overview</h2><p>Current week</p></div><select><option>This week</option></select></div>
          <div className="chart">
            {[82, 91, 88, 94, 90].map((height, i) => (
              <div className="chart-column" key={i}><span style={{ height: `${height}%` }} /><small>{['Mon','Tue','Wed','Thu','Fri'][i]}</small></div>
            ))}
          </div>
        </article>
        <article className="panel">
          <div className="panel-head"><div><h2>Today’s Activity</h2><p>Recent system updates</p></div></div>
          <div className="activity-list">
            <div><span className="activity-dot green" /><p><b>Attendance submitted</b><small>Grade 8-A · 08:42 AM</small></p></div>
            <div><span className="activity-dot blue" /><p><b>New student registered</b><small>Ali Hassan · 08:15 AM</small></p></div>
            <div><span className="activity-dot purple" /><p><b>Student record updated</b><small>Grade 9-B · Yesterday</small></p></div>
          </div>
        </article>
      </div>
    </>
  )
}

function Students() {
  const [students, setStudents] = useState<Student[]>([])
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([])
  const [sections, setSections] = useState<{ id: number; name: string; classId: number }[]>([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', admissionNumber: '', rollNumber: '', classId: 1, sectionId: 1, gender: 'Male' as Student['gender'], guardianName: '', guardianPhone: '' })

  async function refresh() {
    setStudents(await db.students.toArray())
    setClasses(await db.classes.toArray())
    setSections(await db.sections.toArray())
  }
  useEffect(() => { refresh() }, [])

  async function addStudent(event: FormEvent) {
    event.preventDefault()
    await db.students.add({ ...form, status: 'Active' })
    setModal(false)
    setForm({ name: '', admissionNumber: '', rollNumber: '', classId: 1, sectionId: 1, gender: 'Male', guardianName: '', guardianPhone: '' })
    refresh()
  }

  const filtered = students.filter(student =>
    `${student.name} ${student.admissionNumber} ${student.rollNumber}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <>
      <div className="page-heading">
        <div><p>Student Management</p><h1>Students</h1></div>
        <button className="primary-button" onClick={() => setModal(true)}>+ Add Student</button>
      </div>
      <article className="panel table-panel">
        <div className="table-toolbar">
          <div className="table-search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or admission number" /></div>
          <select><option>All classes</option>{classes.map(item => <option key={item.id}>{item.name}</option>)}</select>
        </div>
        <div className="table-wrap">
          <table><thead><tr><th>Student</th><th>Admission No.</th><th>Class</th><th>Section</th><th>Guardian</th><th>Status</th></tr></thead>
            <tbody>{filtered.map(student => {
              const cls = classes.find(item => item.id === student.classId)
              const section = sections.find(item => item.id === student.sectionId)
              return <tr key={student.id}>
                <td><div className="student-cell"><span>{student.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</span><b>{student.name}</b></div></td>
                <td>{student.admissionNumber}</td><td>{cls?.name}</td><td>{section?.name}</td><td>{student.guardianName}</td>
                <td><span className="status-badge">{student.status}</span></td>
              </tr>
            })}</tbody>
          </table>
        </div>
      </article>
      {modal && <div className="modal-backdrop"><form className="modal" onSubmit={addStudent}>
        <div className="modal-head"><div><p>Student registration</p><h2>Add new student</h2></div><button type="button" className="icon-button" onClick={() => setModal(false)}><X size={18} /></button></div>
        <div className="form-grid">
          <label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Admission number<input required value={form.admissionNumber} onChange={e => setForm({ ...form, admissionNumber: e.target.value })} /></label>
          <label>Roll number<input required value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} /></label>
          <label>Gender<select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value as Student['gender'] })}><option>Male</option><option>Female</option></select></label>
          <label>Class<select value={form.classId} onChange={e => setForm({ ...form, classId: Number(e.target.value), sectionId: sections.find(s => s.classId === Number(e.target.value))?.id ?? 1 })}>{classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Section<select value={form.sectionId} onChange={e => setForm({ ...form, sectionId: Number(e.target.value) })}>{sections.filter(s => s.classId === form.classId).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Guardian name<input required value={form.guardianName} onChange={e => setForm({ ...form, guardianName: e.target.value })} /></label>
          <label>Guardian phone<input required value={form.guardianPhone} onChange={e => setForm({ ...form, guardianPhone: e.target.value })} /></label>
        </div>
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" type="submit">Save student</button></div>
      </form></div>}
    </>
  )
}

function Teachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [search, setSearch] = useState('')
  useEffect(() => { db.teachers.toArray().then(setTeachers) }, [])
  const filtered = teachers.filter(t =>
    `${t.name} ${t.employeeNumber} ${t.subject}`.toLowerCase().includes(search.toLowerCase()),
  )
  return (
    <>
      <div className="page-heading"><div><p>Staff Management</p><h1>Teachers</h1></div><button className="primary-button">+ Add Teacher</button></div>
      <article className="panel table-panel">
        <div className="table-toolbar"><div className="table-search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search teachers" /></div></div>
        <div className="table-wrap"><table><thead><tr><th>Teacher</th><th>Employee No.</th><th>Subject</th><th>Phone</th><th>Status</th></tr></thead>
          <tbody>{filtered.map(t => <tr key={t.id}><td><div className="student-cell"><span>{t.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</span><b>{t.name}</b></div></td><td>{t.employeeNumber}</td><td>{t.subject}</td><td>{t.phone}</td><td><span className="status-badge">{t.status}</span></td></tr>)}</tbody>
        </table></div>
      </article>
    </>
  )
}

function Classes({ session }: { session: SessionUser }) {
  const [classes, setClasses] = useState<{ id: number; name: string; numericLevel: number }[]>([])
  const [sections, setSections] = useState<{ id: number; name: string; classId: number; capacity: number }[]>([])
  useEffect(() => { Promise.all([db.classes.toArray(), db.sections.toArray()]).then(([c, s]) => { setClasses(c); setSections(s) }) }, [])
  return (
    <>
      <div className="page-heading"><div><p>Academic Structure</p><h1>Classes & Sections</h1></div>{session.role === 'Administrator' && <button className="primary-button">+ Add Class</button>}</div>
      <div className="class-grid">{classes.map(cls => {
        const clsSections = sections.filter(s => s.classId === cls.id)
        return <article className="panel class-card" key={cls.id}><div className="class-card-head"><div className="stat-icon purple"><GraduationCap size={20} /></div><h2>{cls.name}</h2></div>
          <div className="section-list">{clsSections.map(section => <div key={section.id}><span>Section {section.name}</span><small>{section.capacity} capacity</small></div>)}</div>
        </article>
      })}</div>
    </>
  )
}

function SchoolSetup() {
  const [profile, setProfile] = useState({ id: 1, name: '', address: '', phone: '', email: '', academicYear: '' })
  const [saved, setSaved] = useState(false)
  useEffect(() => { db.schoolProfile.get(1).then(value => value && setProfile(value)) }, [])
  async function save(event: FormEvent) {
    event.preventDefault()
    await db.schoolProfile.put(profile)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }
  return (
    <>
      <div className="page-heading"><div><p>Administration</p><h1>School Setup</h1></div></div>
      <article className="panel setup-panel">
        <form onSubmit={save}>
          <div className="panel-head"><div><h2>Institution Profile</h2><p>Basic school information and academic year</p></div></div>
          <div className="form-grid">
            <label>School name<input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} /></label>
            <label>Academic year<input value={profile.academicYear} onChange={e => setProfile({ ...profile, academicYear: e.target.value })} /></label>
            <label>Phone<input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} /></label>
            <label>Email<input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} /></label>
            <label className="full-field">Address<input value={profile.address} onChange={e => setProfile({ ...profile, address: e.target.value })} /></label>
          </div>
          <div className="modal-actions">{saved && <span className="saved-message">Changes saved</span>}<button className="primary-button" type="submit">Save changes</button></div>
        </form>
      </article>
    </>
  )
}

export default function App() {
  const [session, setSession] = useState<SessionUser | null>(getSession())

  useEffect(() => { seedDatabase() }, [])

  if (!session) return <BrowserRouter><Routes><Route path="*" element={<Login />} /></Routes></BrowserRouter>

  function logout() {
    localStorage.removeItem('school-session')
    setSession(null)
  }

  return <BrowserRouter><AppLayout session={session} onLogout={logout} /></BrowserRouter>
}
