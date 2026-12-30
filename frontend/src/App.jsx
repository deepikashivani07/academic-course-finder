import { useState, useEffect } from 'react'

import AdminDashboard from './AdminDashboard.jsx'
import StudentDashboard from './StudentDashboard.jsx'
import InstructorDashboard from './InstructorDashboard.jsx'
import {
  Search,
  GraduationCap,
  Bookmark,
  ArrowRight,
  Star,
  Clock3,
  Heart,
  Code,
  Brain,
  Briefcase,
  Palette,
  BarChart3,
  Menu,
  X,
  SlidersHorizontal,
  Globe,
} from 'lucide-react'

const courses = [
  {
    id: 1,
    title: 'Machine Learning Specialization',
    university: 'Stanford University',
    instructor: 'Andrew Ng',
    category: 'Artificial Intelligence',
    duration: '3 Months',
    price: 49,
    rating: 4.9,
    students: '24k',
    level: 'Beginner',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    color: 'bg-violet-100',
  },
  {
    id: 2,
    title: 'The Complete Web Development Bootcamp',
    university: 'Udemy',
    instructor: 'Dr. Angela Yu',
    category: 'Web Development',
    duration: '12 Weeks',
    price: 79,
    rating: 4.8,
    students: '18k',
    level: 'Beginner',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
    color: 'bg-blue-100',
  },
  {
    id: 3,
    title: 'Data Science Professional Certificate',
    university: 'Harvard University',
    instructor: 'Rafael Irizarry',
    category: 'Data Science',
    duration: '6 Months',
    price: 99,
    rating: 4.9,
    students: '12k',
    level: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
    color: 'bg-emerald-100',
  },
  {
    id: 4,
    title: 'Introduction to Cybersecurity',
    university: 'Google',
    instructor: 'Google Career Team',
    category: 'Cybersecurity',
    duration: '4 Months',
    price: 39,
    rating: 4.7,
    students: '9k',
    level: 'Beginner',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800',
    color: 'bg-orange-100',
  },
  {
    id: 5,
    title: 'Business Analytics Fundamentals',
    university: 'University of Pennsylvania',
    instructor: 'Wharton Faculty',
    category: 'Business',
    duration: '8 Weeks',
    price: 59,
    rating: 4.8,
    students: '7k',
    level: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
    color: 'bg-pink-100',
  },
  {
    id: 6,
    title: 'UI/UX Design Fundamentals',
    university: 'Google',
    instructor: 'Google Design Team',
    category: 'Design',
    duration: '2 Months',
    price: 45,
    rating: 4.6,
    students: '6k',
    level: 'Beginner',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
    color: 'bg-amber-100',
  },
]

const categories = [
  { name: 'All Courses', icon: Globe },
  { name: 'Artificial Intelligence', icon: Brain },
  { name: 'Web Development', icon: Code },
  { name: 'Data Science', icon: BarChart3 },
  { name: 'Business', icon: Briefcase },
  { name: 'Design', icon: Palette },
]



function App() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All Courses')
  const [databaseCourses, setDatabaseCourses] = useState([])

  const allCourses = [...courses, ...databaseCourses]
  const [favorites, setFavorites] = useState([])
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [authMode, setAuthMode] = useState(null)
  const [authMessage, setAuthMessage] = useState('')
  const [accountType, setAccountType] = useState('student')
  const [currentUser, setCurrentUser] = useState(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)


  const [showAdminPreview, setShowAdminPreview] = useState(false)
  const [showStudentPreview, setShowStudentPreview] = useState(false)
  const [showInstructorPreview, setShowInstructorPreview] = useState(false)
  useEffect(() => {
  const restoreSession = async () => {
    const token = localStorage.getItem('coursefinder_token')

    if (!token) {
      setIsCheckingSession(false)
      return
    }

    try {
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
        localStorage.removeItem('coursefinder_token')
        return
      }

      const user = data.user

      setCurrentUser(user)

      if (user.role === 'admin') {
        setShowAdminPreview(true)
      } else if (user.role === 'student') {
        setShowStudentPreview(true)
      } else if (user.role === 'instructor') {
        setShowInstructorPreview(true)
      } else {
        localStorage.removeItem('coursefinder_token')
        setCurrentUser(null)
      }

    } catch (error) {
      console.error('Session restoration error:', error)
    } finally {
      setIsCheckingSession(false)
    }
  }

  restoreSession()
}, [])

useEffect(() => {
  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/courses')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch courses.')
      }

      setDatabaseCourses(data.courses || [])
    } catch (error) {
      console.error('Course fetching error:', error)
    }
  }

  fetchCourses()
}, [])

  const filteredCourses = allCourses.filter((course) => {
    const matchesSearch =
  (course.title || '').toLowerCase().includes(search.toLowerCase()) ||
  (course.university || '').toLowerCase().includes(search.toLowerCase()) ||
  (course.category || '').toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      activeCategory === 'All Courses' ||
      course.category === activeCategory

    return matchesSearch && matchesCategory
  })

  const toggleFavorite = (id) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }


  
const handleAuthSubmit = async (event) => {
  event.preventDefault()

  const formData = new FormData(event.currentTarget)

  const email = formData.get('email').trim().toLowerCase()
  const password = formData.get('password')

  try {
    if (authMode === 'signup') {
      const name = formData.get('name').trim()
      const confirmPassword = formData.get('confirmPassword')

      if (password !== confirmPassword) {
        setAuthMessage('Passwords do not match.')
        return
      }

      const response = await fetch(
        'http://localhost:5000/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            password,
            role: accountType,
            institution: formData.get('institution') || '',
            qualification: formData.get('qualification') || '',
            expertise: formData.get('expertise') || '',
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setAuthMessage(data.message || 'Registration failed.')
        return
      }

      setAuthMessage(
        data.message || 'Account created successfully! You can now log in.'
      )

      return
    }

    const response = await fetch(
      'http://localhost:5000/api/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      setAuthMessage(data.message || 'Login failed.')
      return
    }

    localStorage.setItem('coursefinder_token', data.token)
    localStorage.setItem('coursefinder_user', JSON.stringify(data.user))
    
    const user = data.user

    setCurrentUser(user)
    setAuthMode(null)
    setAuthMessage('')

    if (user.role === 'admin') {
      setShowAdminPreview(true)
    } else if (user.role === 'student') {
      setShowStudentPreview(true)
    } else if (user.role === 'instructor') {
      setShowInstructorPreview(true)
    }
  } catch (error) {
    console.error('Authentication error:', error)

    setAuthMessage(
      'Unable to connect to the server. Please make sure the backend is running.'
    )
  }
}

if (isCheckingSession) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-lg font-semibold text-violet-600">
        Loading CourseFinder...
      </p>
    </div>
  )
}

 if (showAdminPreview && currentUser?.role === 'admin') {
  return (
    <AdminDashboard
      onBack={() => {
        localStorage.removeItem('coursefinder_token')
        setShowAdminPreview(false)
        setCurrentUser(null)
      }}
    />
  )
}

if (showStudentPreview && currentUser?.role === 'student') {
  return (
    <StudentDashboard
      onBack={() => {
        localStorage.removeItem('coursefinder_token')
        setShowStudentPreview(false)
        setCurrentUser(null)
      }}
    />
  )
}

if (showInstructorPreview && currentUser?.role === 'instructor') {
  return (
    <InstructorDashboard
      onBack={() => {
        localStorage.removeItem('coursefinder_token')
        setShowInstructorPreview(false)
        setCurrentUser(null)
      }}
      currentUser={currentUser}
    />
  )
}

  return (
    <div className="min-h-screen bg-white text-slate-800">

      {/* NAVIGATION */}
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <a href="#" className="flex items-center gap-2">
            <div className="rounded-xl bg-violet-600 p-2 text-white">
              <GraduationCap size={25} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Course<span className="text-violet-600">Finder</span>
            </span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#" className="font-medium text-violet-600">Home</a>
            <a href="#courses" className="text-slate-600 hover:text-violet-600">Explore Courses</a>
            <a href="#categories" className="text-slate-600 hover:text-violet-600">Categories</a>
            <a href="#about" className="text-slate-600 hover:text-violet-600">About</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => {
                setAuthMode('login')
                setAuthMessage('')
              }}
              className="rounded-lg px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Log in
            </button>

            <button
              onClick={() => {
                setAuthMode('signup')
                setAuthMessage('')
              }}
              className="rounded-lg bg-violet-600 px-5 py-2.5 font-semibold text-white transition hover:bg-violet-700"
            >
              Sign up
            </button>

          </div>

          <button
            className="md:hidden"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>

        {mobileMenu && (
          <div className="flex flex-col gap-4 border-t px-6 py-5 md:hidden">
            <a href="#" onClick={() => setMobileMenu(false)}>Home</a>
            <a href="#courses" onClick={() => setMobileMenu(false)}>Explore Courses</a>
            <a href="#categories" onClick={() => setMobileMenu(false)}>Categories</a>
            <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setAuthMode('login')
                  setAuthMessage('')
                  setMobileMenu(false)
                }}
                className="rounded-lg border border-slate-200 py-3 font-semibold"
              >
                Log in
              </button>

              <button
                onClick={() => {
                  setAuthMode('signup')
                  setAuthMessage('')
                  setMobileMenu(false)
                }}
                className="rounded-lg bg-violet-600 py-3 text-white"
              >
                Sign up
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-violet-50 via-white to-indigo-50">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center md:py-28">

          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700">
            <GraduationCap size={17} />
            Discover your next opportunity
          </span>

          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-6xl">
            Find the right course.
            <span className="block text-violet-600">
              Build your future.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-500">
            Explore thousands of courses from top universities and
            learning platforms. Discover skills that move your career forward.
          </p>

          <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-violet-100/60 sm:flex-row">

            <div className="flex flex-1 items-center gap-3 px-3">
              <Search className="shrink-0 text-violet-500" size={22} />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })
                }}
                placeholder="Search courses, universities, skills..."
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3 font-semibold text-white transition hover:bg-violet-700"
            >
              Search Courses <ArrowRight size={18} />
            </button>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm text-slate-500">
            <span>Popular searches:</span>
            {['Machine Learning', 'Python', 'Data Science', 'Web Development'].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setSearch(item)
                  document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="font-medium text-violet-600 hover:underline"
              >
                {item}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-9 text-center md:grid-cols-4">
          {[
            ['10,000+', 'Courses available'],
            ['500+', 'Universities'],
            ['50,000+', 'Active learners'],
            ['4.8/5', 'Average rating'],
          ].map(([number, label]) => (
            <div key={label}>
              <h3 className="text-2xl font-bold text-slate-900">{number}</h3>
              <p className="mt-1 text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-violet-600">
              Browse by interest
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Explore Categories
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {categories.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => {
                setActiveCategory(name)
                document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className={`flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition ${
                activeCategory === name
                  ? 'border-violet-500 bg-violet-50 text-violet-700'
                  : 'border-slate-100 bg-white text-slate-600 hover:border-violet-200 hover:bg-violet-50'
              }`}
            >
              <Icon size={27} />
              <span className="text-sm font-semibold">{name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section id="courses" className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-violet-600">
                Learn something new
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Explore Courses
              </h2>
              <p className="mt-2 text-slate-500">
                Find courses that match your interests and goals.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <SlidersHorizontal size={17} />
              {filteredCourses.length} courses found
            </div>
          </div>

          <div className="mb-7 flex flex-wrap gap-2">
            {categories.map(({ name }) => (
              <button
                key={name}
                onClick={() => setActiveCategory(name)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  activeCategory === name
                    ? 'bg-violet-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-violet-300'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          {filteredCourses.length === 0 ? (
            <div className="rounded-2xl bg-white py-20 text-center">
              <Search className="mx-auto text-slate-300" size={40} />
              <h3 className="mt-4 text-xl font-bold">No courses found</h3>
              <p className="mt-2 text-slate-500">
                Try a different search term or category.
              </p>
              <button
                onClick={() => {
                  setSearch('')
                  setActiveCategory('All Courses')
                }}
                className="mt-5 font-semibold text-violet-600"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <article
                  key={course.id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={
                        course.image ||
                        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
                      }
                      alt={course.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-violet-700">
                      {course.category}
                    </span>

                    <button
                      onClick={() => toggleFavorite(course.id)}
                      aria-label="Toggle favourite"
                      className="absolute right-4 top-4 rounded-full bg-white p-2 shadow transition hover:scale-110"
                    >
                      <Heart
                        size={19}
                        className={
                          favorites.includes(course.id)
                            ? 'fill-red-500 text-red-500'
                            : 'text-slate-500'
                        }
                      />
                    </button>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
                      {course.university}
                    </p>

                    <h3 className="mt-2 min-h-14 text-lg font-bold leading-snug text-slate-900">
                      {course.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Instructor: {course.instructor}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock3 size={15} /> {course.duration}
                      </span>
                      <span>{course.level}</span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <div className="flex items-center gap-1">
                          <Star size={16} className="fill-amber-400 text-amber-400" />
                          <span className="font-bold text-slate-800">
                            {course.rating}
                          </span>
                          <span className="text-xs text-slate-400">
                            ({course.students} learners)
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          Course fee
                        </p>
                        <p className="text-xl font-bold text-slate-900">
                          {course.currency === 'INR' ? '₹' : '$'}{course.price}
                        </p>
                      </div>

                      <button
                        onClick={() => setSelectedCourse(course)}
                        className="flex items-center gap-1 rounded-lg bg-violet-50 px-4 py-2.5 text-sm font-bold text-violet-700 transition hover:bg-violet-600 hover:text-white"
                      >
                        View Details <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      
      {/* COURSE DETAILS MODAL */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-details-title"
          >
            <div className="relative">
              <img
                src={
                  selectedCourse.image ||
                  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
                }
                alt={selectedCourse.title}
                className="h-56 w-full object-cover"
              />

              <button
                onClick={() => setSelectedCourse(null)}
                aria-label="Close course details"
                className="absolute right-4 top-4 rounded-full bg-white p-2 shadow hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-semibold text-violet-700">
                {selectedCourse.category}
              </span>

              <h2
                id="course-details-title"
                className="mt-4 text-2xl font-bold text-slate-900"
              >
                {selectedCourse.title}
              </h2>

              <p className="mt-2 text-slate-500">
                Offered by {selectedCourse.university}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Instructor</p>
                  <p className="mt-1 font-semibold">{selectedCourse.instructor}</p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Duration</p>
                  <p className="mt-1 font-semibold">{selectedCourse.duration}</p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Level</p>
                  <p className="mt-1 font-semibold">{selectedCourse.level}</p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Rating</p>
                  <p className="mt-1 flex items-center gap-1 font-semibold">
                    <Star size={16} className="fill-amber-400 text-amber-400" />
                    {selectedCourse.rating}/5
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Learners</p>
                  <p className="mt-1 font-semibold">{selectedCourse.students}</p>
                </div>

                <div className="rounded-xl bg-violet-50 p-4">
                  <p className="text-sm text-violet-600">Course fee</p>
                  <p className="mt-1 text-xl font-bold text-violet-700">
                    ${selectedCourse.price}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCourse(null)}
                className="mt-6 w-full rounded-xl bg-violet-600 py-3 font-semibold text-white transition hover:bg-violet-700"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}


      {/* LOGIN AND SIGNUP MODAL */}
      {authMode && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setAuthMode(null)}
        >
          <div
            className="relative my-auto max-h-none w-full max-w-md shrink-0 rounded-2xl bg-white p-8"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2
                  id="auth-title"
                  className="text-2xl font-bold text-slate-900"
                >
                  {authMode === 'signup' ? 'Create an account' : 'Welcome back'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {authMode === 'signup'
                    ? 'Join CourseFinder and discover your next opportunity.'
                    : 'Log in to continue your learning journey.'}
                </p>
              </div>

              <button
                onClick={() => setAuthMode(null)}
                aria-label="Close"
                className="rounded-full p-2 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form
              onSubmit={handleAuthSubmit}
              className="space-y-4"
            >
              {authMode === 'signup' && (
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>
              )}

              {authMode === 'signup' && (
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Register As
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                  </select>
                </div>
              )}

              {authMode === 'signup' && accountType === 'instructor' && (
              <>
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Institution
                  </label>
                  <input
                    type="text"
                    name="institution"
                    placeholder="Your university or organization"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Qualification
                  </label>
                  <input
                    type="text"
                    name="qualification"
                    placeholder="e.g. Master's in Computer Science"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Areas of Expertise
                  </label>
                  <input
                    type="text"
                    name="expertise"
                    placeholder="e.g. Python, Machine Learning, AI"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>
              </>
            )}

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    required
                    minLength={6}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>
              )}

              {authMessage && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {authMessage}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-violet-600 py-3 font-semibold text-white transition hover:bg-violet-700"
              >
                {authMode === 'signup' ? 'Create Account' : 'Log In'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              {authMode === 'signup'
                ? 'Already have an account?'
                : "Don't have an account?"}

              <button
                onClick={() => {
                  setAuthMode(authMode === 'signup' ? 'login' : 'signup')
                  setAuthMessage('')
                }}
                className="ml-1 font-semibold text-violet-600 hover:underline"
              >
                {authMode === 'signup' ? 'Log in' : 'Sign up'}
              </button>
            </p>
          </div>
        </div>
      )}


      {/* CALL TO ACTION */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-20">
        <div className="rounded-3xl bg-gradient-to-r from-violet-700 to-indigo-700 px-8 py-14 text-center text-white md:px-20">
          <Bookmark className="mx-auto mb-5" size={35} />
          <h2 className="text-3xl font-bold md:text-4xl">
            Your learning journey starts here.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-violet-100">
            Discover new opportunities, develop valuable skills and
            take the next step towards your dream career.
          </p>
          <button
            onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })}
            className="mt-8 rounded-xl bg-white px-7 py-3 font-bold text-violet-700 transition hover:bg-violet-50"
          >
            Explore Courses <ArrowRight className="ml-2 inline" size={18} />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-100 bg-slate-950 px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row">
          <div>
            <div className="flex items-center gap-2 text-xl font-bold">
              <GraduationCap className="text-violet-400" />
              CourseFinder
            </div>
            <p className="mt-3 text-sm text-slate-400">
              Discover courses. Develop skills. Build your future.
            </p>
          </div>
          <p className="text-sm text-slate-500">
            © 2026 CourseFinder. Academic Course Discovery Platform.
          </p>
        </div>
      </footer>

    </div>
  )
}

export default App
