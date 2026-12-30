
import { useState, useEffect } from 'react'
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  BookOpen,
  UserCheck,
  CheckCircle,
  XCircle,
  Clock,
  LogOut,
  Search,
  Menu,
  X,
  ChartNoAxesCombined,
  Bell,
  Trash2,
  Star,
} from 'lucide-react'



function AdminDashboard({ onBack }) {
  
 

const [applications, setApplications] = useState([])
const [applicationError, setApplicationError] = useState('')

const [analytics, setAnalytics] = useState(null)
const [analyticsError, setAnalyticsError] = useState('')
const [analyticsLoading, setAnalyticsLoading] = useState(false)

const [adminCourses, setAdminCourses] = useState([])
const [coursesLoading, setCoursesLoading] = useState(false)
const [coursesError, setCoursesError] = useState('')

useEffect(() => {
  const fetchAdminCourses = async () => {
    setCoursesLoading(true)
    setCoursesError('')

    try {
      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch(
        'http://localhost:5000/api/admin/courses',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch courses.')
      }

      setAdminCourses(data.courses || [])
    } catch (error) {
      setCoursesError(error.message)
    } finally {
      setCoursesLoading(false)
    }
  }

  fetchAdminCourses()
}, [])

const allApplications = applications

useEffect(() => {
  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch(
        'http://localhost:5000/api/admin/instructors',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setApplicationError(
          data.message || 'Unable to load instructor applications.'
        )
        return
      }

      const formattedApplications = data.applications.map((user) => ({
        ...user,
        status:
          user.status.charAt(0).toUpperCase() +
          user.status.slice(1),
        institution: user.institution || '',
        qualification: user.qualification || '',
        expertise: user.expertise || '',
      }))

      setApplications(formattedApplications)
      setApplicationError('')
    } catch (error) {
      console.error('Fetch applications error:', error)
      setApplicationError('Unable to connect to the backend.')
    }
  }

  fetchApplications()
}, [])

useEffect(() => {
  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true)
      setAnalyticsError('')

      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch(
        'http://localhost:5000/api/analytics/admin',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch analytics.')
      }

      setAnalytics(data.analytics || null)
    } catch (error) {
      setAnalyticsError(error.message)
    } finally {
      setAnalyticsLoading(false)
    }
  }

  fetchAnalytics()
}, [])

  const [activeTab, setActiveTab] = useState('Applications')
  const [search, setSearch] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notificationError, setNotificationError] = useState('')
  const [notificationsLoading, setNotificationsLoading] = useState(false)

useEffect(() => {
  const fetchNotifications = async () => {
    setNotificationsLoading(true)
    setNotificationError('')

    try {
      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch(
        'http://localhost:5000/api/notifications',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch notifications.')
      }

      const formattedNotifications = (data.notifications || []).map(
        (notification) => ({
          ...notification,
          read: notification.is_read,
          time: new Date(notification.created_at).toLocaleString(),
        })
      )

      setNotifications(formattedNotifications)
    } catch (error) {
      setNotificationError(error.message)
    } finally {
      setNotificationsLoading(false)
    }
  }

fetchNotifications()

const notificationInterval = setInterval(
  fetchNotifications,
  15000
)

return () => clearInterval(notificationInterval)
}, [])

const unreadNotificationCount = notifications.filter(
  (notification) => !notification.read
).length

const markNotificationAsRead = async (id) => {
  try {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(
      `http://localhost:5000/api/notifications/${id}/read`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to mark notification as read.')
    }

    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    )
  } catch (error) {
    setNotificationError(error.message)
  }
}

const markAllNotificationsAsRead = async () => {
  try {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(
      'http://localhost:5000/api/notifications/mark-all-read',
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update notifications.')
    }

    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    )
  } catch (error) {
    setNotificationError(error.message)
  }
}

// DELETE A NOTIFICATION
const deleteNotification = async (id) => {
  try {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(
      `http://localhost:5000/api/notifications/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to delete notification.')
    }

    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    )
  } catch (error) {
    setNotificationError(error.message)
  }
}

  const pendingCount = allApplications.filter(
    (app) => app.status === 'Pending'
  ).length

  const approvedCount = allApplications.filter(
    (app) => app.status === 'Approved'
  ).length

  const rejectedCount = allApplications.filter(
    (app) => app.status === 'Rejected'
  ).length

  
const updateApplication = async (id, status) => {
  try {
    const token = localStorage.getItem('coursefinder_token')

    const action = status === 'Approved' ? 'approve' : 'reject'

    const response = await fetch(
      `http://localhost:5000/api/admin/instructors/${id}/${action}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      setApplicationError(
        data.message || `Unable to ${action} instructor.`
      )
      return
    }

    setApplications((previous) =>
      previous.map((app) =>
        app.id === id ? { ...app, status } : app
      )
    )

    setApplicationError('')
  } catch (error) {
    console.error('Update application error:', error)
    setApplicationError('Unable to connect to the backend.')
  }
}


  const filteredApplications = allApplications.filter((app) => {
    const matchesSearch =
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.email.toLowerCase().includes(search.toLowerCase()) ||
      app.institution.toLowerCase().includes(search.toLowerCase())

    const matchesTab =
      activeTab === 'Applications' ||
      (activeTab === 'Approved Instructors' && app.status === 'Approved') ||
      (activeTab === 'Rejected Applications' && app.status === 'Rejected')

    return matchesSearch && matchesTab
  })

  const navigationItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Applications', icon: UserCheck },
  { name: 'Approved Instructors', icon: Users },
  { name: 'Rejected Applications', icon: XCircle },
  { name: 'Courses', icon: BookOpen },
  { name: 'Analytics', icon: ChartNoAxesCombined },
  { name: 'Notifications', icon: Bell },
]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* TOP BAR */}
      <header className="flex items-center justify-between border-b bg-white px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-600 p-2 text-white">
            <GraduationCap size={25} />
          </div>
          <span className="text-xl font-bold">
            Course<span className="text-violet-600">Finder</span>
            <span className="ml-2 text-sm font-medium text-slate-400">
              Admin
            </span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-semibold sm:block">
            Administrator
          </span>
          <button
            onClick={onBack}
            className="rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-100"
          >
            <LogOut size={16} className="mr-1 inline" />
            Back to Website
          </button>
          <button
            className="md:hidden"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <div className="flex">

        {/* SIDEBAR */}
        <aside className={`${mobileMenu ? 'block' : 'hidden'} w-64 shrink-0 border-r bg-white p-5 md:block`}>
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            Administration
          </p>

          <nav className="space-y-2">
            {navigationItems.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => {
                  setActiveTab(name)
                  setMobileMenu(false)
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeTab === name
                    ? 'bg-violet-100 text-violet-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon size={19} />

                <span className="flex-1">{name}</span>

                {name === 'Notifications' && unreadNotificationCount > 0 && (
                  <span className="rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 p-5 md:p-8">

          <div className="mb-8">
            <p className="text-sm font-semibold text-violet-600">
              ADMINISTRATION
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {activeTab === 'Overview' ? 'Dashboard Overview' : activeTab}
            </h1>
            <p className="mt-2 text-slate-500">
              Manage instructor applications and CourseFinder activities.
            </p>
          </div>

          {/* STATISTICS */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Applications',
                value: allApplications.length,
                icon: Users,
              },
              {
                label: 'Pending Applications',
                value: analytics?.pending_instructors ?? pendingCount,
                icon: Clock,
              },
              {
                label: 'Approved Instructors',
                value: analytics?.total_instructors ?? approvedCount,
                icon: CheckCircle,
              },
              {
                label: 'Rejected Applications',
                value: rejectedCount,
                icon: XCircle,
              },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-2xl border bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-slate-500">{label}</p>
                  <Icon className="text-violet-600" size={21} />
                </div>
                <p className="text-3xl font-bold text-slate-900">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {/* APPLICATIONS */}
          {activeTab === 'Overview' && (
            <div className="mb-6 rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-bold">Welcome, Administrator</h2>
              <p className="mt-2 text-sm text-slate-500">
                Use the Applications section to review instructor
                registrations and approve or reject applicants.
              </p>
              <button
                onClick={() => setActiveTab('Applications')}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
              >
                Review Applications
              </button>
            </div>
          )}

          
{activeTab === 'Courses' && (
  <div className="space-y-6">
      {coursesLoading && (
        <p className="text-sm text-slate-500">
          Loading courses...
        </p>
      )}

      {coursesError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {coursesError}
        </p>
      )}
    <div>
      <h2 className="text-2xl font-bold text-slate-800">
        Course Management
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        View and manage instructor-created courses on the platform.
      </p>
    </div>

    {adminCourses.length === 0 ? (
      <div className="rounded-2xl border bg-white p-8 text-center">
        <BookOpen className="mx-auto text-violet-500" size={35} />
        <h3 className="mt-4 text-lg font-bold text-slate-800">
          No instructor courses yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Courses created by instructors will appear here.
        </p>
      </div>
    ) : (
      <div className="grid gap-4">
        {adminCourses.map((course) => (
          <div
            key={course.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 sm:flex-row sm:items-center"
          >
            <div>
              <h3 className="font-bold text-slate-800">
                {course.title}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {course.category} · {course.duration}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Instructor: {course.instructor}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Institution: {course.university}
              </p>
            </div>

          </div>
        ))}
      </div>
    )}
  </div>
)}



{/* ADMIN ANALYTICS */}
{activeTab === 'Analytics' && (
  <div className="space-y-6">
    <div>
      <h2 className="text-2xl font-bold text-slate-800">
        Platform Analytics
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Live overview of platform activity and performance.
      </p>
    </div>

    {analyticsLoading && (
      <p className="text-sm text-slate-500">
        Loading platform analytics...
      </p>
    )}

    {analyticsError && (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
        {analyticsError}
      </div>
    )}

    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {[
        {
          title: 'Total Students',
          value: analytics?.total_students ?? 0,
          color: 'bg-blue-100 text-blue-700',
          icon: Users,
        },
        {
          title: 'Total Instructors',
          value: analytics?.total_instructors ?? 0,
          color: 'bg-violet-100 text-violet-700',
          icon: GraduationCap,
        },
        {
          title: 'Total Courses',
          value: analytics?.total_courses ?? 0,
          color: 'bg-green-100 text-green-700',
          icon: BookOpen,
        },
        {
          title: 'Published Courses',
          value: analytics?.published_courses ?? 0,
          color: 'bg-amber-100 text-amber-700',
          icon: CheckCircle,
        },
        {
          title: 'Pending Applications',
          value: analytics?.pending_instructors ?? 0,
          color: 'bg-orange-100 text-orange-700',
          icon: Clock,
        },
        {
          title: 'Total Enrollments',
          value: analytics?.total_enrollments ?? 0,
          color: 'bg-cyan-100 text-cyan-700',
          icon: Users,
        },
        {
          title: 'Successful Payments',
          value: analytics?.successful_payments ?? 0,
          color: 'bg-emerald-100 text-emerald-700',
          icon: CheckCircle,
        },
        {
          title: 'Total Revenue',
          value: `₹${Number(analytics?.total_revenue || 0).toLocaleString('en-IN')}`,
          color: 'bg-pink-100 text-pink-700',
          icon: ChartNoAxesCombined,
        },
      ].map((item) => {
        const Icon = item.icon

        return (
          <div
            key={item.title}
            className="rounded-2xl border bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {item.title}
              </p>
              <div className={`rounded-xl p-3 ${item.color}`}>
                <Icon size={21} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-slate-800">
              {item.value}
            </p>
          </div>
        )
      })}
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border bg-white p-6">
        <h3 className="text-lg font-bold text-slate-800">
          Instructor Application Statistics
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Current application status breakdown.
        </p>

        {[
          {
            label: 'Approved',
            value: approvedCount,
            color: 'bg-green-500',
          },
          {
            label: 'Pending',
            value: pendingCount,
            color: 'bg-amber-500',
          },
          {
            label: 'Rejected',
            value: rejectedCount,
            color: 'bg-red-500',
          },
        ].map((item) => {
          const percentage =
            allApplications.length > 0
              ? (item.value / allApplications.length) * 100
              : 0

          return (
            <div key={item.label} className="mt-6">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-600">
                  {item.label}
                </span>
                <span className="font-bold text-slate-800">
                  {item.value}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl border bg-white p-6">
        <h3 className="text-lg font-bold text-slate-800">
          Course Overview
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Course and application statistics from the database.
        </p>

        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <span className="text-sm text-slate-600">
              Total courses
            </span>
            <span className="text-xl font-bold text-violet-700">
              {analytics?.total_courses ?? 0}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <span className="text-sm text-slate-600">
              Published courses
            </span>
            <span className="text-xl font-bold text-green-700">
              {analytics?.published_courses ?? 0}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <span className="text-sm text-slate-600">
              Rejected applications
            </span>
            <span className="text-xl font-bold text-red-600">
              {rejectedCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
)}



{/* ADMIN NOTIFICATIONS */}
{activeTab === 'Notifications' && (
  <div className="space-y-6">
    {notificationsLoading && (
      <p className="text-sm text-slate-500">
        Loading notifications...
      </p>
    )}

    {notificationError && (
      <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
        {notificationError}
      </p>
    )}
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Notifications
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Stay updated on instructor applications and course activity.
        </p>
      </div>

      <button
        onClick={markAllNotificationsAsRead}
        disabled={unreadNotificationCount === 0}
        className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Mark All as Read
      </button>
    </div>

    <div className="rounded-2xl border bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-bold text-slate-800">
          Recent Notifications
        </h3>

        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
          {unreadNotificationCount} unread
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="py-12 text-center">
          <Bell size={35} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">
            No notifications yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            New updates will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                notification.read
                  ? 'border-slate-100 bg-white'
                  : 'border-violet-100 bg-violet-50/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-1 rounded-full bg-violet-100 p-2 text-violet-700">
                  {notification.type === 'registration' ||
                  notification.type === 'application' ? (
                    <UserCheck className="h-5 w-5 text-blue-600" />
                  ) : notification.type === 'course' ? (
                    <BookOpen className="h-5 w-5 text-purple-600" />
                  ) : notification.type === 'enrollment' ? (
                    <GraduationCap className="h-5 w-5 text-green-600" />
                  ) : notification.type === 'review' ? (
                    <Star className="h-5 w-5 text-yellow-500" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-gray-500" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-semibold text-slate-800">
                      {notification.title}
                    </h4>

                    {!notification.read && (
                      <span className="h-2 w-2 rounded-full bg-violet-600" />
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {notification.time}
                  </p>
                </div>
              </div>

              {!notification.read && (
                <button
                  onClick={() =>
                    markNotificationAsRead(notification.id)
                  }
                  className="self-start whitespace-nowrap rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100 sm:self-center"
                >
                  Mark as Read
                </button>
              )}

              {notification.read && (
                <span className="self-start text-xs font-medium text-green-600 sm:self-center">
                  Read
                </span>
              )}

              <button
                onClick={() => deleteNotification(notification.id)}
                className="self-start whitespace-nowrap rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 sm:self-center"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
)}


          {!['Overview', 'Courses', 'Analytics', 'Notifications'].includes(activeTab) && (
            <>
            {applicationError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {applicationError}
              </div>
            )}
            
            <div className="overflow-hidden rounded-2xl border bg-white">

              <div className="flex flex-col justify-between gap-4 border-b p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold">
                    {activeTab}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review instructor registration details.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
                  <Search size={18} className="text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search applicants..."
                    className="w-full outline-none sm:w-48"
                  />
                </div>
              </div>

              <div className="divide-y">
                {filteredApplications.length === 0 ? (
                  <div className="p-10 text-center text-slate-500">
                    No applications found.
                  </div>
                ) : (
                  filteredApplications.map((app) => (
                    <div key={app.id} className="p-5 md:p-6">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row">
                        <div>
                          <h3 className="text-lg font-bold">
                            {app.name}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {app.email}
                          </p>
                        </div>

                        <span className={`h-fit w-fit rounded-full px-3 py-1 text-xs font-bold ${
                          app.status === 'Pending'
                            ? 'bg-amber-100 text-amber-700'
                            : app.status === 'Approved'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                        }`}>
                          {app.status}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                          <p className="text-slate-400">Institution</p>
                          <p className="mt-1 font-semibold">{app.institution}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Qualification</p>
                          <p className="mt-1 font-semibold">{app.qualification}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-slate-400">Areas of Expertise</p>
                          <p className="mt-1 font-semibold">{app.expertise}</p>
                        </div>
                      </div>

                      {app.status === 'Pending' && (
                        <div className="mt-5 flex flex-wrap gap-3">
                          <button
                            onClick={() => updateApplication(app.id, 'Approved')}
                            className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                          >
                            <CheckCircle size={16} className="mr-2 inline" />
                            Approve
                          </button>

                          <button
                            onClick={() => updateApplication(app.id, 'Rejected')}
                            className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                          >
                            <XCircle size={16} className="mr-2 inline" />
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
            </>
          )}

        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
