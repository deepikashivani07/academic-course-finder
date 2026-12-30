
import { useState, useEffect } from 'react'
import { useCourses } from './context/CourseContext.jsx'
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Eye,
  PlusCircle,
  Users,
  UserRound,
  Star,
  Clock3,
  Edit,
  Trash2,
  Search,
  ArrowLeft,
  X,
  CheckCircle,
  IndianRupee,
} from 'lucide-react'


function InstructorDashboard({ onBack, currentUser }) {
  const [activeTab, setActiveTab] = useState('Overview')
    const {
    instructorCourses: courses,
    refreshCourses,
    addCourse,
    updateCourse,
    deleteCourse: removeCourse,
  } = useCourses()

  useEffect(() => {
    refreshCourses().catch((error) => {
      setMessage(error.message)
    })
  }, [])

// Fetch students enrolled in this instructor's courses
useEffect(() => {
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('coursefinder_token')

      const studentResults = await Promise.all(
        courses.map(async (course) => {
          const response = await fetch(
            `http://localhost:5000/api/enrollments/course/${course.id}/students`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          )

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.message || 'Unable to fetch students.')
          }

          return (data.students || []).map((student) => ({
            ...student,
            course: course.title,
          }))
        })
      )

      setStudents(studentResults.flat())
    } catch (error) {
      console.error('Fetch students error:', error)
      setMessage(error.message)
    }
  }

  fetchStudents()
}, [courses])  

useEffect(() => {
  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true)
      setAnalyticsError('')

      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch(
        'http://localhost:5000/api/analytics/instructor',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch instructor analytics.')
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

  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [editingCourse, setEditingCourse] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [message, setMessage] = useState('')
  const [analytics, setAnalytics] = useState(null)
const [analyticsError, setAnalyticsError] = useState('')
const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [lessonCourse, setLessonCourse] = useState(null)
const [lessons, setLessons] = useState([])
const [lessonTitle, setLessonTitle] = useState('')
const [lessonDescription, setLessonDescription] = useState('')
const [lessonVideoUrl, setLessonVideoUrl] = useState('')
const [lessonsLoading, setLessonsLoading] = useState(false)
const fetchLessons = async (courseId) => {
  const token = localStorage.getItem('coursefinder_token')

  setLessonsLoading(true)
  setMessage('')

  try {
    const response = await fetch(
      `http://localhost:5000/api/lessons/course/${courseId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to fetch lessons.')
    }

    setLessons(data.lessons || [])
  } catch (error) {
    setMessage(error.message)
    setLessons([])
  } finally {
    setLessonsLoading(false)
  }
}
const handleAddLesson = async (e) => {
  e.preventDefault()

  if (!lessonCourse) return

  const token = localStorage.getItem('coursefinder_token')

  try {
    const response = await fetch(
      `http://localhost:5000/api/lessons/course/${lessonCourse.id}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: lessonTitle,
          description: lessonDescription,
          video_url: lessonVideoUrl,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to add lesson.')
    }

    setLessonTitle('')
    setLessonDescription('')
    setLessonVideoUrl('')
    setMessage('Lesson added successfully!')

    await fetchLessons(lessonCourse.id)
  } catch (error) {
    setMessage(error.message)
  }
}

const [profile, setProfile] = useState({
  name: currentUser?.name || '',
  email: currentUser?.email || '',
  institution: currentUser?.institution || '',
  qualification: currentUser?.qualification || '',
  expertise: currentUser?.expertise || '',
})

useEffect(() => {
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch(
        'http://localhost:5000/api/auth/me',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch profile.')
      }

      setProfile({
        name: data.user.name || '',
        email: data.user.email || '',
        institution: data.user.institution || '',
        qualification: data.user.qualification || '',
        expertise: data.user.expertise || '',
      })

    } catch (error) {
      console.error('Fetch instructor profile error:', error)
    }
  }

  fetchProfile()
}, [])

  const emptyForm = {
  title: '',
  category: '',
  duration: '',
  level: 'Beginner',
  price: '',
  description: '',
  image: '',
}

  const [form, setForm] = useState(emptyForm)

  const myCourses = courses

  const totalStudents = myCourses.reduce(
    (total, course) => total + course.students,
    0
  )

  const averageRating = myCourses.length
    ? (
        myCourses.reduce((total, course) => total + course.rating, 0) /
        myCourses.length
      ).toFixed(1)
    : '0.0'


const filteredCourses = myCourses.filter((course) =>
  course.title.toLowerCase().includes(search.toLowerCase())
)

  const tabs = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'My Courses', icon: BookOpen },
    {name: 'Add Course',label: editingCourse ? 'Edit Course' : 'Add Course',icon: PlusCircle,},
    { name: 'Students', icon: Users },
    { name: 'My Profile', icon: UserRound },
  ]

  const openAddCourse = () => {
    setEditingCourse(null)
    setForm(emptyForm)
    setMessage('')
    setActiveTab('Add Course')
  }

const editCourse = (course) => {
  setEditingCourse(course.id)
  setForm({
    title: course.title,
    category: course.category,
    duration: course.duration,
    level: course.level,
    price: course.price,
    description: course.description,
    image: course.image || '',
  })
  setMessage('')
  setActiveTab('Add Course')
}

  
const saveCourse = async (event) => {
  event.preventDefault()
  setMessage('')

  const courseData = {
    ...form,
    currency: 'INR',
  }

  try {
    if (editingCourse) {
      await updateCourse(editingCourse, courseData)
      setMessage('Course updated successfully!')
    } else {
      await addCourse(courseData)
      setMessage('New course created successfully!')
    }

    setForm(emptyForm)
    setEditingCourse(null)
    setActiveTab('My Courses')
  } catch (error) {
    setMessage(error.message || 'Unable to save course.')
  }
}

const deleteCourse = async (id) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this course?'
  )

  if (!confirmed) return

  try {
    await removeCourse(id)
    setMessage('Course deleted successfully.')
  } catch (error) {
    setMessage(error.message || 'Unable to delete course.')
  }
}


  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* TOP NAVIGATION */}
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-violet-600 p-2 text-white">
              <GraduationCap size={24} />
            </div>
            <span className="text-xl font-bold">
              Course<span className="text-violet-600">Finder</span>
            </span>
          </div>

          <button
            onClick={onBack}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-100"
          >
            <ArrowLeft size={17} />
            Back to Home
          </button>
        </div>
      </nav>

      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 md:flex-row">
        {/* SIDEBAR */}
        <aside className="w-full shrink-0 rounded-2xl border border-slate-200 bg-white p-5 md:w-64 md:self-start">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-lg font-bold text-violet-700">
              {profile.name
  .split(' ')
  .map((word) => word[0])
  .slice(0, 2)
  .join('')
  .toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold">{profile.name}</h2>
              <p className="text-xs text-slate-500">Instructor Account</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Instructor Menu
          </p>

          <div className="space-y-2">
            {tabs.map(({ name, label, icon: Icon }) => (
              <button
                key={name}
                onClick={() => {
                  setActiveTab(name)
                  setMessage('')
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeTab === name
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                }`}
              >
                <Icon size={19} />
                {label || name}
              </button>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-violet-50 p-4">
            <GraduationCap className="mb-2 text-violet-600" size={25} />
            <h3 className="font-bold text-violet-900">
              Inspire learners!
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-violet-700">
              Share your knowledge and help students achieve their goals.
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">

          {/* OVERVIEW */}
          {activeTab === 'Overview' && (
            <div className="space-y-8">
              <div>
                <p className="text-sm font-semibold text-violet-600">
                  INSTRUCTOR DASHBOARD
                </p>
                <h1 className="mt-2 text-3xl font-bold text-slate-900">
                  Welcome back, {profile.name.split(' ')[0]}!
                </h1>
                <p className="mt-2 text-slate-500">
                  Manage your courses and track your teaching performance.
                </p>
              </div>

              
<div className="space-y-3">
  {analyticsLoading && (
    <p className="text-sm text-slate-500">
      Loading instructor analytics...
    </p>
  )}

  {analyticsError && (
    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
      {analyticsError}
    </p>
  )}

  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {[
      {
        label: 'Total Courses',
        value: analytics?.total_courses ?? 0,
        icon: BookOpen,
        color: 'bg-blue-100 text-blue-700',
      },
      {
        label: 'Average Rating',
        value: `${Number(analytics?.average_rating || 0).toFixed(1)} / 5`,
        icon: Star,
        color: 'bg-amber-100 text-amber-700',
      },
      {
        label: 'Total Enrollments',
        value: analytics?.total_enrollments ?? 0,
        icon: GraduationCap,
        color: 'bg-violet-100 text-violet-700',
      },
      {
        label: 'Completed Courses',
        value: analytics?.completed_enrollments ?? 0,
        icon: CheckCircle,
        color: 'bg-emerald-100 text-emerald-700',
      },
    ].map(({ label, value, icon: Icon, color }) => (
      <div
        key={label}
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className={`mb-4 inline-flex rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
        <p className="text-sm text-slate-500">{label}</p>
        <h2 className="mt-1 text-2xl font-bold">{value}</h2>
      </div>
    ))}
  </div>
</div>


              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-bold">Your Courses</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage the courses you currently offer.
                    </p>
                  </div>
                  <button
                    onClick={openAddCourse}
                    className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                  >
                    <PlusCircle size={18} />
                    Add New Course
                  </button>
                </div>

                <div className="mt-6 space-y-4">
                  {myCourses.slice(0, 3).map((course) => (
                    <div
                      key={course.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-bold">{course.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {course.category} · {course.duration}
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                          {course.students} students
                        </p>
                      </div>
                      <button
                        onClick={() => editCourse(course)}
                        className="flex items-center justify-center gap-2 rounded-lg border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50"
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                    </div>
                  ))}

                  {myCourses.length === 0 && (
                    <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
                      You haven't created any courses yet.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* MY COURSES */}
          {activeTab === 'My Courses' && (
            <section>
              <h1 className="text-3xl font-bold text-slate-900">
                My Courses
              </h1>
              <p className="mt-2 text-slate-500">
                Create, edit and manage your courses.
              </p>

              <div className="relative mt-6">
                <Search
                  className="absolute left-4 top-3.5 text-slate-400"
                  size={19}
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search your courses..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 outline-none focus:border-violet-500"
                />
              </div>

              <div className="mt-6 space-y-5">
                {filteredCourses.map((course) => (
                  <div
                    key={course.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div>
                        <h3 className="text-lg font-bold">{course.title}</h3>
                        <p className="mt-2 text-sm text-violet-600">
                          {course.category}
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                          {course.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-start gap-2">

                        <button
                            onClick={() => setSelectedCourse(course)}
                            className="rounded-lg border border-blue-200 p-2 text-blue-700 hover:bg-blue-50"
                            aria-label="View course details"
                        >
                            <Eye size={18} />
                        </button>

                        <button
                            onClick={() => editCourse(course)}
                            className="rounded-lg border border-violet-200 p-2 text-violet-700 hover:bg-violet-50"
                            aria-label="Edit course"
                        >
                            <Edit size={18} />
                        </button>

                        <button
                          onClick={() => {
                            setLessonCourse(course)
                            setLessonTitle('')
                            setLessonDescription('')
                            setLessonVideoUrl('')
                            fetchLessons(course.id)
                          }}
                          className="rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
                        >
                          Manage Lessons
                        </button>

                        <button
                            onClick={() => deleteCourse(course.id)}
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                            aria-label="Delete course"
                        >
                            <Trash2 size={18} />
                        </button>

                        </div>
                    </div>

                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
                      <p className="flex items-center gap-2 text-sm text-slate-600">
                        <Users size={17} />
                        {course.students} Students
                      </p>
                      <p className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock3 size={17} />
                        {course.duration}
                      </p>
                      <p className="flex items-center gap-2 text-sm text-slate-600">
                        <Star size={17} className="text-amber-500" />
                        {course.rating ? course.rating : 'No ratings yet'}
                      </p>
                    </div>
                  </div>
                ))}

                {filteredCourses.length === 0 && (
                  <p className="rounded-xl bg-white p-8 text-center text-slate-500">
                    No matching courses found.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* LESSON MANAGER */}
{lessonCourse && (
  <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Manage Lessons
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {lessonCourse.title}
        </p>
      </div>

      <button
        onClick={() => {
          setLessonCourse(null)
          setLessons([])
          setMessage('')
        }}
        className="rounded-lg border border-slate-200 p-2 hover:bg-slate-100"
      >
        <X size={20} />
      </button>
    </div>

    <form onSubmit={handleAddLesson} className="mt-6 space-y-4">
      <h3 className="text-lg font-semibold">Add a new lesson</h3>

      <input
        type="text"
        value={lessonTitle}
        onChange={(event) => setLessonTitle(event.target.value)}
        placeholder="Lesson title"
        required
        className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-violet-500"
      />

      <textarea
        value={lessonDescription}
        onChange={(event) => setLessonDescription(event.target.value)}
        placeholder="Lesson description"
        rows={3}
        className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-violet-500"
      />

      <input
        type="url"
        value={lessonVideoUrl}
        onChange={(event) => setLessonVideoUrl(event.target.value)}
        placeholder="Video URL (optional)"
        className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-violet-500"
      />

      <button
        type="submit"
        className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
      >
        Add Lesson
      </button>
    </form>

    {message && (
      <p className="mt-4 text-sm text-violet-600">{message}</p>
    )}

    <div className="mt-8 border-t border-slate-100 pt-6">
      <h3 className="text-lg font-semibold">Existing Lessons</h3>

      {lessonsLoading ? (
        <p className="mt-4 text-slate-500">Loading lessons...</p>
      ) : lessons.length === 0 ? (
        <p className="mt-4 text-slate-500">
          No lessons added yet.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <h4 className="font-semibold text-slate-900">
                {lesson.title}
              </h4>

              <p className="mt-1 text-sm text-slate-500">
                {lesson.description}
              </p>

              {lesson.video_url && (
                <a
                  href={lesson.video_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-sm font-medium text-violet-600 hover:underline"
                >
                  Open lesson video
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
)}

          {/* ADD / EDIT COURSE */}
          {activeTab === 'Add Course' && (
            <section>
              <h1 className="text-3xl font-bold text-slate-900">
                {editingCourse ? 'Edit Course' : 'Create a New Course'}
              </h1>
              <p className="mt-2 text-slate-500">
                Provide the details students will see in the course catalog.
              </p>

              <form
                onSubmit={saveCourse}
                className="mt-6 max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Course Title
                  </label>
                  <input
                    value={form.title}
                    onChange={(event) =>
                      setForm({ ...form, title: event.target.value })
                    }
                    placeholder="Enter course title"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Category / Subject
                  </label>
                  <input
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    placeholder="e.g. Artificial Intelligence"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Duration
                    </label>
                    <input
                      value={form.duration}
                      onChange={(event) =>
                        setForm({ ...form, duration: event.target.value })
                      }
                      placeholder="e.g. 8 Weeks"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Course Level
                    </label>
                    <select
                      value={form.level}
                      onChange={(event) =>
                        setForm({ ...form, level: event.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Course Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(event) =>
                      setForm({ ...form, price: event.target.value })
                    }
                    placeholder="Enter course fee"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Course Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      setForm({ ...form, description: event.target.value })
                    }
                    placeholder="Describe what students will learn..."
                    rows={5}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>


                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Course Thumbnail
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files[0]

                      if (!file) return

                      if (file.size > 2 * 1024 * 1024) {
                        setMessage('Image must be smaller than 2 MB.')
                        event.target.value = ''
                        return
                      }

                      const reader = new FileReader()

                      reader.onloadend = () => {
                        setForm((previous) => ({
                          ...previous,
                          image: reader.result,
                        }))
                        setMessage('')
                      }

                      reader.readAsDataURL(file)
                    }}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                  />

                  {form.image && (
                    <img
                      src={form.image}
                      alt="Course thumbnail preview"
                      className="mt-4 h-40 w-full rounded-xl object-cover"
                    />
                  )}

                  <p className="mt-2 text-xs text-slate-500">
                    Upload a JPG, PNG or other image (maximum 2 MB).
                  </p>
                </div>


                {message && (
                  <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {message}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700"
                  >
                    {editingCourse ? 'Save Changes' : 'Create Course'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setForm(emptyForm)
                      setEditingCourse(null)
                      setMessage('')
                      setActiveTab('My Courses')
                    }}
                    className="rounded-xl border border-slate-200 px-6 py-3 font-semibold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* STUDENTS */}
          {activeTab === 'Students' && (
            <section>
              <h1 className="text-3xl font-bold text-slate-900">
                Enrolled Students
              </h1>
              <p className="mt-2 text-slate-500">
                View students enrolled in your courses and their progress.
              </p>

              <div className="mt-6 space-y-4">
                {students.map((student) => (
                  <div
                    key={student.enrollment_id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row">
                      <div>
                        <h3 className="font-bold">{student.student_name}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {student.student_email}
                        </p>
                        <p className="mt-2 text-sm font-semibold text-violet-600">
                          {student.course}
                        </p>
                        <div className="mt-4">
                          <div className="mb-2 flex justify-between">
                            <span className="text-sm text-slate-500">
                              Learning Progress
                            </span>
                            <span className="text-sm font-bold text-slate-700">
                              {student.progress}% completed
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-violet-600"
                              style={{ width: `${student.progress}%` }}
                            />
                          </div>

                          <p className="mt-2 text-xs text-slate-500">
                            {student.completed_lessons} of {student.total_lessons} lessons completed
                          </p>
                        </div>
                      </div>
                     
                    </div>

                  </div>
                ))}
              </div>
            </section>
          )}

          {/* PROFILE */}
          {activeTab === 'My Profile' && (
            <section>
              <h1 className="text-3xl font-bold text-slate-900">
                Instructor Profile
              </h1>
              <p className="mt-2 text-slate-500">
                Manage your professional and academic information.
              </p>

              <form
                onSubmit={async (event) => {
  event.preventDefault()

  try {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(
      'http://localhost:5000/api/auth/profile',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          institution: profile.institution,
          expertise: profile.expertise,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update profile.')
    }

    setProfile({
      ...profile,
      ...data.user,
    })

    localStorage.setItem(
      'coursefinder_user',
      JSON.stringify(data.user)
    )

    setMessage('Profile updated successfully!')
  } catch (error) {
    setMessage(error.message)
  }
}}
                className="mt-6 max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
              >
                {[
                  { label: 'Full Name', key: 'name', type: 'text' },
                  { label: 'Email Address', key: 'email', type: 'email' },
                  { label: 'Institution', key: 'institution', type: 'text' },
                  { label: 'Qualification', key: 'qualification', type: 'text' },
                  { label: 'Areas of Expertise', key: 'expertise', type: 'text' },
                ].map(({ label, key, type }) => (
                  <div key={key}>
                    <label className="mb-2 block text-sm font-semibold">
                      {label}
                    </label>
                    <input
                      type={type}
                      value={profile[key]}
                      onChange={(event) => {
                        setProfile({
                          ...profile,
                          [key]: event.target.value,
                        })
                        setMessage('')
                      }}
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>
                ))}

                {message && (
                  <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700"
                >
                  Save Profile
                </button>
              </form>
            </section>
          )}
        </main>
      </div>
            {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-violet-600">
                  COURSE DETAILS
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {selectedCourse.title}
                </h2>

                <p className="mt-1 text-sm text-violet-600">
                  {selectedCourse.category}
                </p>
              </div>

              <button
                onClick={() => setSelectedCourse(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close course details"
              >
                <X size={22} />
              </button>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-slate-800">
                Course Description
              </h3>

              <p className="mt-2 leading-relaxed text-slate-600">
                {selectedCourse.description}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Duration</p>
                <p className="mt-1 font-bold">
                  {selectedCourse.duration}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Level</p>
                <p className="mt-1 font-bold">
                  {selectedCourse.level}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Course Fee</p>
                <p className="mt-1 font-bold">
                  ₹{selectedCourse.price}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Enrolled Students</p>
                <p className="mt-1 font-bold">
                  {selectedCourse.students}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Rating</p>
                <p className="mt-1 flex items-center gap-1 font-bold">
                  <Star size={16} className="text-amber-500" />
                  {selectedCourse.rating || 'No ratings yet'}
                </p>
              </div>

            </div>

            <div className="mt-7 flex flex-wrap justify-end gap-3">
              <button
                onClick={() => setSelectedCourse(null)}
                className="rounded-xl border border-slate-200 px-5 py-3 font-semibold hover:bg-slate-50"
              >
                Close
              </button>

              <button
                onClick={() => {
                  const course = selectedCourse
                  setSelectedCourse(null)
                  editCourse(course)
                }}
                className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
              >
                Edit Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default InstructorDashboard
