import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'

const TaskContext = createContext(null)
const AuthContext = createContext(null)

const daysFromNow = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const initialTasks = [
  {
    id: 'TK-1042',
    title: 'Finalize research proposal',
    description: 'Bring the literature review and methodology sections together for the first supervisor review.',
    priority: 'High',
    category: 'Academic',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    dueDate: daysFromNow(1),
    status: 'Pending',
  },
  {
    id: 'TK-1041',
    title: 'Plan the week ahead',
    description: 'Set aside time for focused work, errands, and a little time to recharge.',
    priority: 'Medium',
    category: 'Personal',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    dueDate: daysFromNow(3),
    status: 'Raised',
  },
  {
    id: 'TK-1040',
    title: 'Submit statistics assignment',
    description: 'Check the final calculations and upload the completed assignment to the course portal.',
    priority: 'High',
    category: 'Academic',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    dueDate: daysFromNow(5),
    status: 'Pending',
  },
  {
    id: 'TK-1039',
    title: 'Book a dentist appointment',
    description: 'Call the clinic to find a suitable appointment time.',
    priority: 'Low',
    category: 'Personal',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    dueDate: daysFromNow(7),
    status: 'Closed',
  },
  {
    id: 'TK-1038',
    title: 'Review lecture notes',
    description: 'Organize notes from this week and add any missing references.',
    priority: 'Low',
    category: 'Academic',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    dueDate: daysFromNow(-1),
    status: 'Raised',
  },
]

function readTasks() {
  const saved = localStorage.getItem('task-manager-tasks')
  if (!saved) return initialTasks
  try {
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed)) return parsed
    throw new Error('Saved tasks are not a list.')
  } catch (error) {
    console.error('Could not read saved tasks:', error)
    return initialTasks
  }
}

function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(readTasks)

  useEffect(() => {
    localStorage.setItem('task-manager-tasks', JSON.stringify(tasks))
  }, [tasks])

  const addTask = (task) => {
    const created = {
      ...task,
      id: `TK-${Date.now().toString().slice(-6)}`,
      raisedAt: new Date().toISOString(),
    }
    setTasks((current) => [created, ...current])
    return created
  }
  const updateTask = (id, updates) => {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, ...updates } : task)))
  }
  const deleteTask = (id) => setTasks((current) => current.filter((task) => task.id !== id))

  return <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask }}>{children}</TaskContext.Provider>
}

function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(
    () => localStorage.getItem('task-manager-auth') !== 'signed-out',
  )

  const signIn = () => {
    localStorage.setItem('task-manager-auth', 'signed-in')
    setAuthenticated(true)
  }
  const signOut = () => {
    localStorage.setItem('task-manager-auth', 'signed-out')
    setAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ authenticated, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

function Icon({ name, size = 18, className = '' }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    tasks: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M8 4.5h8M8 10h8M8 14h8M8 18h5" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    back: <><path d="m15 18-6-6 6-6" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
    edit: <><path d="m14 5 5 5M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
    filter: <><path d="M4 7h16M7 12h10M10 17h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    flag: <><path d="M5 21V5m0 0c5-4 9 4 14 0v11c-5 4-9-4-14 0" /></>,
  }

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function ProtectedRoute() {
  const { authenticated } = useContext(AuthContext)
  const location = useLocation()
  return authenticated ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />
}

function AppLayout() {
  const { signOut } = useContext(AuthContext)
  const location = useLocation()
  const pageTitle = location.pathname.startsWith('/completed')
    ? 'Completed tasks'
    : location.pathname.startsWith('/tasks/new')
      ? 'Add a task'
      : location.pathname.startsWith('/tasks/')
        ? 'Task details'
        : location.pathname.startsWith('/tasks')
          ? 'All tasks'
          : 'Dashboard'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/" aria-label="Taskflow home">
          <span className="brand-mark"><Icon name="check" size={20} /></span>
          <span>taskflow<span className="brand-period">.</span></span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon name="grid" /><span>Dashboard</span>
          </NavLink>
          <NavLink to="/tasks" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon name="tasks" /><span>All tasks</span>
            <span className="nav-count">{useContext(TaskContext).tasks.filter((task) => task.status !== 'Closed').length}</span>
          </NavLink>
          <NavLink to="/completed" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon name="check" /><span>Completed</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-spark">✦</div>
            <p className="note-title">Make room for focus</p>
            <p className="note-copy">One small step at a time. You’re doing great.</p>
          </div>
          <div className="profile-row">
            <div className="avatar">JD</div>
            <div className="profile-copy"><strong>Jamie Davis</strong><span>Personal workspace</span></div>
            <button className="icon-button signout-button" onClick={signOut} title="Sign out" aria-label="Sign out">
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><Icon name="check" size={18} /></span>
            taskflow<span className="brand-period">.</span>
          </div>
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            <span className="today-label">{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span>
            <Link to="/tasks/new" className="button button-primary top-add"><Icon name="plus" size={17} /><span>New task</span></Link>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
        <footer className="site-footer"><span>Made for a little more clarity.</span><span>© {new Date().getFullYear()} Taskflow</span></footer>
      </div>
    </div>
  )
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action}
    </div>
  )
}

function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—'
  const date = new Date(`${value.slice(0, 10)}T12:00:00`)
  return new Intl.DateTimeFormat('en', options).format(date)
}

function formatRaised(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><span className="status-dot" />{status}</span>
}

function PriorityBadge({ priority }) {
  return <span className={`priority-badge priority-${priority.toLowerCase()}`}><Icon name="flag" size={13} />{priority}</span>
}

function TaskLink({ task }) {
  const overdue = task.status !== 'Closed' && new Date(`${task.dueDate}T23:59:59`) < new Date()
  return (
    <Link to={`/tasks/${task.id}`} className="task-row">
      <div className="task-main-cell">
        <span className={`task-checkbox ${task.status === 'Closed' ? 'is-checked' : ''}`}>
          {task.status === 'Closed' && <Icon name="check" size={13} />}
        </span>
        <span className="task-title-block">
          <strong>{task.title}</strong>
          <span>{task.category}<span className="category-separator">·</span>{task.id}</span>
        </span>
      </div>
      <div className="task-priority-cell"><PriorityBadge priority={task.priority} /></div>
      <div className={`task-due-cell ${overdue ? 'is-overdue' : ''}`}>
        <Icon name="calendar" size={14} />{formatDate(task.dueDate, { month: 'short', day: 'numeric' })}
      </div>
      <div className="task-status-cell"><StatusBadge status={task.status} /></div>
      <Icon className="row-chevron" name="chevron" size={16} />
    </Link>
  )
}

function TaskList({ tasks, emptyTitle = 'Nothing here yet', emptyCopy = 'Create a task to get started.' }) {
  if (!tasks.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon"><Icon name="tasks" size={24} /></span>
        <h3>{emptyTitle}</h3>
        <p>{emptyCopy}</p>
        <Link to="/tasks/new" className="button button-primary"><Icon name="plus" size={16} />Create a task</Link>
      </div>
    )
  }
  return (
    <div className="task-list">
      <div className="task-list-head">
        <span>Task</span><span>Priority</span><span>Due date</span><span>Status</span><span />
      </div>
      {tasks.map((task) => <TaskLink key={task.id} task={task} />)}
    </div>
  )
}

function Dashboard() {
  const { tasks } = useContext(TaskContext)
  const openTasks = tasks.filter((task) => task.status !== 'Closed')
  const completedTasks = tasks.filter((task) => task.status === 'Closed')
  const highPriority = openTasks.filter((task) => task.priority === 'High')
  const upcoming = openTasks.filter((task) => new Date(`${task.dueDate}T23:59:59`) >= new Date()).length
  const firstName = 'Jamie'
  const recentTasks = [...tasks].sort((a, b) => new Date(b.raisedAt) - new Date(a.raisedAt)).slice(0, 4)

  return (
    <>
      <section className="welcome-panel">
        <div className="welcome-orb orb-one" /><div className="welcome-orb orb-two" />
        <div className="welcome-content">
          <div className="welcome-kicker"><span className="welcome-spark">✦</span> YOUR PERSONAL WORKSPACE</div>
          <h1>A little progress,<br /><span>every single day.</span></h1>
          <p>Good to see you, {firstName}. Let’s make today count.</p>
          <Link to="/tasks/new" className="button button-light"><Icon name="plus" size={17} />Create a task</Link>
        </div>
        <div className="welcome-decoration" aria-hidden="true">
          <div className="decor-card decor-card-back"><span>Today’s focus</span><i /><i /><i /></div>
          <div className="decor-card decor-card-front"><span className="decor-check"><Icon name="check" size={16} /></span><div><strong>One thing at a time</strong><small>You’ve got this</small></div></div>
          <span className="decor-star star-a">✳</span><span className="decor-star star-b">✦</span>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard label="Open tasks" value={openTasks.length} detail="Ready when you are" icon="tasks" tone="blue" />
        <StatCard label="Completed" value={completedTasks.length} detail="Look at you go" icon="check" tone="green" />
        <StatCard label="Due soon" value={upcoming} detail="Coming up this week" icon="calendar" tone="amber" />
        <StatCard label="High priority" value={highPriority.length} detail="Worth your attention" icon="flag" tone="rose" />
      </div>

      <section className="content-section">
        <div className="section-heading">
          <div><h2>Your tasks</h2><p>A quick look at what’s on your plate.</p></div>
          <Link to="/tasks" className="text-link">View all tasks <Icon name="arrow" size={15} /></Link>
        </div>
        <div className="panel"><TaskList tasks={recentTasks} /></div>
      </section>

      <div className="dashboard-bottom">
        <div className="mini-tip"><span className="tip-icon">✦</span><div><strong>A gentle reminder</strong><p>Big things happen when you take one small step at a time.</p></div></div>
        <div className="completion-note"><span className="completion-icon"><Icon name="check" size={17} /></span><span><strong>{completedTasks.length} task{completedTasks.length === 1 ? '' : 's'} completed</strong><small>Every finish is worth celebrating.</small></span><Link to="/completed" aria-label="View completed tasks"><Icon name="chevron" size={17} /></Link></div>
      </div>
    </>
  )
}

function StatCard({ label, value, detail, icon, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}><Icon name={icon} size={19} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-detail">{detail}</div>
    </div>
  )
}

function TasksPage({ completedOnly = false }) {
  const { tasks } = useContext(TaskContext)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [priority, setPriority] = useState('All priorities')
  const [status, setStatus] = useState('All statuses')

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => completedOnly ? task.status === 'Closed' : task.status !== 'Closed')
      .filter((task) => `${task.title} ${task.description} ${task.id}`.toLowerCase().includes(query.toLowerCase().trim()))
      .filter((task) => category === 'All categories' || task.category === category)
      .filter((task) => priority === 'All priorities' || task.priority === priority)
      .filter((task) => status === 'All statuses' || task.status === status)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  }, [tasks, completedOnly, query, category, priority, status])
  const clearFilters = () => {
    setQuery('')
    setCategory('All categories')
    setPriority('All priorities')
    setStatus('All statuses')
  }

  return (
    <>
      <PageHeading
        eyebrow={completedOnly ? 'YOUR WINS' : 'STAY ON TOP OF IT'}
        title={completedOnly ? 'Completed tasks' : 'All tasks'}
        description={completedOnly ? 'A little proof of all the things you’ve accomplished.' : 'The big things, the small things, and everything in between.'}
        action={!completedOnly && <Link to="/tasks/new" className="button button-primary"><Icon name="plus" size={17} />Add task</Link>}
      />
      <div className="list-toolbar">
        <label className="search-field"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks" /></label>
        <div className="filter-group"><Icon name="filter" size={16} />
          <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option><option>Academic</option><option>Personal</option></select>
          <select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select>
          {!completedOnly && <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>Raised</option><option>Pending</option></select>}
        </div>
      </div>
      <div className="results-caption"><span><strong>{filteredTasks.length}</strong> {filteredTasks.length === 1 ? 'task' : 'tasks'} {completedOnly ? 'completed' : 'to focus on'}</span>
        {(query || category !== 'All categories' || priority !== 'All priorities' || status !== 'All statuses') && <button className="clear-filters" onClick={clearFilters}>Clear filters</button>}
      </div>
      <div className="panel"><TaskList tasks={filteredTasks} emptyTitle={completedOnly ? 'Your next win is waiting' : 'A clear slate'} emptyCopy={completedOnly ? 'Finish a task and it will find its way here.' : 'No tasks match those filters. Try broadening your search.'} /></div>
    </>
  )
}

function TaskForm({ task, onSubmit, submitLabel }) {
  const [form, setForm] = useState(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: task?.priority ?? 'Medium',
    category: task?.category ?? 'Academic',
    dueDate: task?.dueDate ?? '2026-08-28',
    status: task?.status ?? 'Raised',
  }))
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  return (
    <form className="task-form" onSubmit={(event) => { event.preventDefault(); onSubmit(form) }}>
      <div className="form-section-label"><span>01</span><div><strong>Task details</strong><small>Give your task a clear name and a little context.</small></div></div>
      <label className="field-label" htmlFor="title">Task header <span className="required">*</span></label>
      <input id="title" name="title" className="text-input" value={form.title} onChange={change} maxLength={100} placeholder="e.g. Prepare for the biology exam" required autoFocus />
      <label className="field-label" htmlFor="description">Task description <span className="optional">(optional)</span></label>
      <textarea id="description" name="description" className="text-input textarea" value={form.description} onChange={change} maxLength={1000} placeholder="Add any useful notes, details, or next steps..." rows="4" />
      <div className="form-divider" />
      <div className="form-section-label"><span>02</span><div><strong>Plan your task</strong><small>Choose how this task fits into your day.</small></div></div>
      <div className="form-grid">
        <div><label className="field-label" htmlFor="priority">Priority</label><select className="text-input" id="priority" name="priority" value={form.priority} onChange={change}><option>High</option><option>Medium</option><option>Low</option></select></div>
        <div><label className="field-label" htmlFor="category">Category</label><select className="text-input" id="category" name="category" value={form.category} onChange={change}><option>Academic</option><option>Personal</option></select></div>
        <div><label className="field-label" htmlFor="dueDate">Due date <span className="required">*</span></label><input className="text-input" type="date" id="dueDate" name="dueDate" value={form.dueDate} onChange={change} required /></div>
        <div><label className="field-label" htmlFor="status">Status</label><select className="text-input" id="status" name="status" value={form.status} onChange={change}><option>Raised</option><option>Pending</option><option>Closed</option></select></div>
      </div>
      {!task && <div className="raised-hint"><Icon name="clock" size={16} />Raised date and time will be set automatically when you create this task.</div>}
      <div className="form-actions"><Link to={task ? `/tasks/${task.id}` : '/tasks'} className="button button-quiet">Cancel</Link><button type="submit" className="button button-primary"><Icon name={task ? 'check' : 'plus'} size={17} />{submitLabel}</button></div>
    </form>
  )
}

function AddTaskPage() {
  const { addTask } = useContext(TaskContext)
  const navigate = useNavigate()
  const submit = (values) => {
    const created = addTask(values)
    navigate(`/tasks/${created.id}`)
  }
  return (
    <>
      <PageHeading eyebrow="MAKE IT HAPPEN" title="Add a task" description="Get it out of your head and into a plan." />
      <div className="form-layout">
        <div className="panel form-panel"><TaskForm onSubmit={submit} submitLabel="Create task" /></div>
        <aside className="form-aside"><div className="aside-symbol">✦</div><h3>Start with the next step.</h3><p>You don’t need the whole plan. Just the first thing you can do.</p><div className="aside-rule" /><div className="aside-tip"><span>TIP</span><p>A specific task is easier to start. Try beginning with an action word.</p></div></aside>
      </div>
    </>
  )
}

function EditTaskPage() {
  const { id } = useParams()
  const { tasks, updateTask } = useContext(TaskContext)
  const navigate = useNavigate()
  const task = tasks.find((item) => item.id === id)
  if (!task) return <Navigate to="/tasks" replace />
  const submit = (values) => {
    updateTask(id, values)
    navigate(`/tasks/${id}`)
  }
  return (
    <>
      <PageHeading eyebrow={`EDITING ${task.id}`} title="Update your task" description="Plans change. Make this task work for you." />
      <div className="form-layout"><div className="panel form-panel"><TaskForm task={task} onSubmit={submit} submitLabel="Save changes" /></div></div>
    </>
  )
}

function TaskDetailsPage() {
  const { id } = useParams()
  const { tasks, updateTask, deleteTask } = useContext(TaskContext)
  const navigate = useNavigate()
  const task = tasks.find((item) => item.id === id)
  if (!task) return <Navigate to="/tasks" replace />
  const complete = () => updateTask(task.id, { status: task.status === 'Closed' ? 'Pending' : 'Closed' })
  const remove = () => {
    if (window.confirm(`Delete “${task.title}”? This can’t be undone.`)) {
      deleteTask(task.id)
      navigate('/tasks')
    }
  }
  return (
    <>
      <Link to="/tasks" className="back-link"><Icon name="back" size={17} />Back to tasks</Link>
      <div className="details-heading">
        <div><div className="eyebrow">TASK {task.id}</div><h1>{task.title}</h1><p className="details-intro">{task.description || 'No description has been added for this task.'}</p></div>
        <div className="details-actions"><Link to={`/tasks/${task.id}/edit`} className="button button-outline"><Icon name="edit" size={16} />Edit</Link><button className="button button-danger" onClick={remove}><Icon name="trash" size={16} />Delete</button></div>
      </div>
      <div className="details-grid">
        <section className="panel details-main">
          <div className="details-status-row"><div><span className="detail-label">Current status</span><StatusBadge status={task.status} /></div><button onClick={complete} className={`button ${task.status === 'Closed' ? 'button-outline' : 'button-primary'}`}><Icon name="check" size={17} />{task.status === 'Closed' ? 'Reopen task' : 'Mark as complete'}</button></div>
          <div className="detail-divider" />
          <h2>Task information</h2>
          <div className="detail-facts">
            <div className="detail-fact"><span className="fact-icon fact-purple"><Icon name="flag" size={17} /></span><div><span className="detail-label">Priority</span><PriorityBadge priority={task.priority} /></div></div>
            <div className="detail-fact"><span className="fact-icon fact-blue"><Icon name="grid" size={17} /></span><div><span className="detail-label">Category</span><strong>{task.category}</strong></div></div>
            <div className="detail-fact"><span className="fact-icon fact-amber"><Icon name="calendar" size={17} /></span><div><span className="detail-label">Due date</span><strong>{formatDate(task.dueDate)}</strong></div></div>
            <div className="detail-fact"><span className="fact-icon fact-green"><Icon name="clock" size={17} /></span><div><span className="detail-label">Raised on</span><strong>{formatRaised(task.raisedAt)}</strong></div></div>
          </div>
        </section>
        <aside className="details-aside panel"><div className="details-aside-icon"><Icon name="calendar" size={20} /></div><span className="detail-label">A little nudge</span><h3>Progress over perfect.</h3><p>Every task you move forward is a reason to feel good about today.</p><div className="aside-progress"><span style={{ width: task.status === 'Closed' ? '100%' : task.status === 'Pending' ? '45%' : '15%' }} /></div><small>{task.status === 'Closed' ? 'Nicely done — this one is complete.' : 'Keep moving at your own pace.'}</small></aside>
      </div>
    </>
  )
}

function LoginPage() {
  const { authenticated, signIn } = useContext(AuthContext)
  const location = useLocation()
  const navigate = useNavigate()
  if (authenticated) return <Navigate to="/" replace />
  const returnTo = location.state?.from?.pathname || '/'
  return (
    <div className="login-screen">
      <div className="login-card">
        <Link className="brand login-brand" to="/"><span className="brand-mark"><Icon name="check" size={20} /></span><span>taskflow<span className="brand-period">.</span></span></Link>
        <div className="eyebrow">WELCOME BACK</div><h1>Your focus,<br />right where you left it.</h1><p>Sign back in to see your tasks and keep your day moving.</p>
        <button className="button button-primary login-button" onClick={() => { signIn(); navigate(returnTo, { replace: true }) }}>Continue as Jamie <Icon name="arrow" size={16} /></button>
        <small>This demo workspace stores tasks in this browser only.</small>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <TaskProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="tasks/new" element={<AddTaskPage />} />
              <Route path="tasks/:id" element={<TaskDetailsPage />} />
              <Route path="tasks/:id/edit" element={<EditTaskPage />} />
              <Route path="completed" element={<TasksPage completedOnly />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </TaskProvider>
  )
}
