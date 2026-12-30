
import { useState, useEffect } from 'react'
import {
  GraduationCap,
  BookOpen,
  Bookmark,
  Bell,
  ChartNoAxesCombined,
  UserRound,
  Search,
  Star,
  Clock3,
  ArrowLeft,
  ArrowRight,
  PlayCircle,
  Heart,
  Settings,
  LogOut,
  CheckCircle,
} from 'lucide-react'

const initialCourses = [
  {
    id: 1,
    title: 'Machine Learning Specialization',
    provider: 'Stanford University',
    instructor: 'Andrew Ng',
    category: 'Artificial Intelligence',
    duration: '3 Months',
    progress: 65,
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
  },
  {
    id: 2,
    title: 'The Complete Web Development Bootcamp',
    provider: 'Udemy',
    instructor: 'Dr. Angela Yu',
    category: 'Web Development',
    duration: '12 Weeks',
    progress: 30,
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
  },
  {
    id: 3,
    title: 'Data Science Professional Certificate',
    provider: 'Harvard University',
    instructor: 'Rafael Irizarry',
    category: 'Data Science',
    duration: '6 Months',
    progress: 100,
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
  },
]

const recommendedCourses = [
  {
    id: 4,
    title: 'Introduction to Cybersecurity',
    provider: 'Google',
    category: 'Cybersecurity',
    rating: 4.7,
    duration: '4 Months',
    image:
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800',
  },
  {
    id: 5,
    title: 'Business Analytics Fundamentals',
    provider: 'University of Pennsylvania',
    category: 'Business',
    rating: 4.8,
    duration: '8 Weeks',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
  },
]

function StudentDashboard({ onBack }) {
    const [availableCourses, setAvailableCourses] = useState(recommendedCourses)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/courses')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch courses.')
        }

        setAvailableCourses(data.courses || [])
      } catch (error) {
        console.error('Student course fetching error:', error)
      }
    }

    fetchCourses()
  }, [])
  
  const [activeTab, setActiveTab] = useState('Overview')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [courseLessons, setCourseLessons] = useState([])
const [lessonsLoading, setLessonsLoading] = useState(false)
const [lessonMessage, setLessonMessage] = useState('')
const [lessonProgress, setLessonProgress] = useState({})
const [courseReviews, setCourseReviews] = useState([])
const [reviewRating, setReviewRating] = useState(5)
const [reviewComment, setReviewComment] = useState('')
const [reviewLoading, setReviewLoading] = useState(false)
const [reviewMessage, setReviewMessage] = useState('')
const [editingReviewId, setEditingReviewId] = useState(null)
useEffect(() => {
  if (!selectedCourse) return

  const fetchCourseLessons = async () => {
    setLessonsLoading(true)
    setLessonMessage('')

    try {
      const token = localStorage.getItem('coursefinder_token')

      const [lessonsResponse, progressResponse] = await Promise.all([
        fetch(`http://localhost:5000/api/lessons/course/${selectedCourse.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`http://localhost:5000/api/lessons/progress/course/${selectedCourse.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ])

      const lessonsData = await lessonsResponse.json()
      const progressData = await progressResponse.json()

      if (!lessonsResponse.ok) {
        throw new Error(lessonsData.message || 'Unable to load lessons.')
      }

      setCourseLessons(lessonsData.lessons || [])

      const progressMap = {}

      ;(progressData.lessons || []).forEach((lesson) => {
        progressMap[lesson.lesson_id ?? lesson.id] = lesson.completed
      })

      setLessonProgress(progressMap)
    } catch (error) {
      setLessonMessage(error.message)
    } finally {
      setLessonsLoading(false)
    }
  }

  fetchCourseLessons()
}, [selectedCourse])

useEffect(() => {
  if (!selectedCourse) return

  const fetchReviews = async () => {
    try {
      setReviewLoading(true)
      setReviewMessage('')

      const response = await fetch(
        `http://localhost:5000/api/reviews/course/${selectedCourse.id}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch reviews.')
      }

      setCourseReviews(data.reviews || [])
      const currentUser = JSON.parse(
  localStorage.getItem('coursefinder_user') || '{}'
)

const myReview = (data.reviews || []).find(
  (review) => String(review.student_id) === String(currentUser.id)
)

if (myReview) {
  setEditingReviewId(myReview.id)
  setReviewRating(myReview.rating)
  setReviewComment(myReview.comment || '')
} else {
  setEditingReviewId(null)
  setReviewRating(5)
  setReviewComment('')
}
    } catch (error) {
      setReviewMessage(error.message)
    } finally {
      setReviewLoading(false)
    }
  }

  fetchReviews()
}, [selectedCourse])

const handleLessonProgress = async (lessonId, completed) => {
  try {
    setLessonMessage('')

    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(
      `http://localhost:5000/api/lessons/progress/${lessonId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update lesson progress.')
    }

    const progressResponse = await fetch(
      `http://localhost:5000/api/lessons/progress/course/${selectedCourse.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const progressData = await progressResponse.json()

    if (!progressResponse.ok) {
      throw new Error(progressData.message || 'Unable to refresh progress.')
    }

    setLessonProgress((previous) => ({
      ...previous,
      [lessonId]: completed,
    }))

    setMyCourses((previous) =>
      previous.map((course) =>
        course.id === selectedCourse.id
          ? { ...course, progress: progressData.progressPercentage }
          : course
      )
    )

    setSelectedCourse((previous) => ({
      ...previous,
      progress: progressData.progressPercentage,
    }))
  } catch (error) {
    setLessonMessage(error.message)
  }
}

const handleReviewSubmit = async (event) => {
  event.preventDefault()

  try {
    setReviewLoading(true)
    setReviewMessage('')

    const token = localStorage.getItem('coursefinder_token')

    const url = editingReviewId
      ? `http://localhost:5000/api/reviews/${editingReviewId}`
      : 'http://localhost:5000/api/reviews'

    const response = await fetch(url, {
      method: editingReviewId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courseId: selectedCourse.id,
        rating: reviewRating,
        comment: reviewComment,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to submit review.')
    }

    setReviewMessage(data.message || 'Review saved successfully.')
    setReviewComment('')
    setReviewRating(5)
    setEditingReviewId(null)

    const reviewsResponse = await fetch(
      `http://localhost:5000/api/reviews/course/${selectedCourse.id}`
    )

    const reviewsData = await reviewsResponse.json()

    if (reviewsResponse.ok) {
      setCourseReviews(reviewsData.reviews || [])
    }
  } catch (error) {
    setReviewMessage(error.message)
  } finally {
    setReviewLoading(false)
  }
}

const handleMarkNotificationRead = async (id) => {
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
          ? { ...notification, is_read: true }
          : notification
      )
    )
  } catch (error) {
    setNotificationMessage(error.message)
  }
}

const handleMarkAllNotificationsRead = async () => {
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
      throw new Error(data.message || 'Unable to mark all as read.')
    }

    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        is_read: true,
      }))
    )

    setNotificationMessage('All notifications marked as read.')
  } catch (error) {
    setNotificationMessage(error.message)
  }
}

const handleDeleteNotification = async (id) => {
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
    setNotificationMessage(error.message)
  }
}

  const [myCourses, setMyCourses] = useState([])
  const [wishlist, setWishlist] = useState([4, 5])
  const [search, setSearch] = useState('')
  const [profile, setProfile] = useState({
  name: '',
  email: '',
  institution: '',
  interests: '',
})
const [profileSaved, setProfileSaved] = useState(false)

const [analytics, setAnalytics] = useState(null)
const [analyticsError, setAnalyticsError] = useState('')
const [analyticsLoading, setAnalyticsLoading] = useState(false)

const [notifications, setNotifications] = useState([])
const [notificationMessage, setNotificationMessage] = useState('')
const [notificationsLoading, setNotificationsLoading] = useState(false)

useEffect(() => {
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true)
      setNotificationMessage('')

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

      setNotifications(data.notifications || [])
    } catch (error) {
      setNotificationMessage(error.message)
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

useEffect(() => {
const fetchStudentAnalytics = async () => {
  try {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(
      'http://localhost:5000/api/analytics/student',
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to fetch student analytics.')
    }

    setAnalytics(data.analytics || null)
    setAnalyticsError('')
  } catch (error) {
    setAnalyticsError(error.message)
  }
}

  fetchStudentAnalytics()
}, [])

  useEffect(() => {
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch('http://localhost:5000/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch profile.')
      }

      setProfile({
        name: data.user.name || '',
        email: data.user.email || '',
        institution: data.user.institution || '',
        interests: data.user.expertise || '',
      })
    } catch (error) {
      console.error('Student profile error:', error)
    }
  }

  fetchProfile()
}, [])

useEffect(() => {
  const fetchMyEnrollments = async () => {
    try {
      const token = localStorage.getItem('coursefinder_token')

      const response = await fetch(
        'http://localhost:5000/api/enrollments/my-enrollments',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch enrollments.')
      }

      const enrollmentsWithProgress = await Promise.all(
  (data.enrollments || []).map(async (enrollment) => {
    try {
      const progressResponse = await fetch(
        `http://localhost:5000/api/lessons/progress/course/${enrollment.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const progressData = await progressResponse.json()

      return {
        ...enrollment,
        provider: enrollment.university || 'CourseFinder',
        image: enrollment.image_url || '',
        progress: progressResponse.ok
          ? progressData.progressPercentage
          : 0,
        rating: null,
      }
    } catch (error) {
      console.error('Course progress error:', error)

      return {
        ...enrollment,
        provider: enrollment.university || 'CourseFinder',
        image: enrollment.image_url || '',
        progress: 0,
        rating: null,
      }
    }
  })
)

setMyCourses(enrollmentsWithProgress)
    } catch (error) {
      console.error('Student enrollment error:', error)
    }
  }

  fetchMyEnrollments()
}, [])

  const completedCourses = myCourses.filter(
    (course) => course.progress === 100
  ).length

  const averageProgress =
  myCourses.length === 0
    ? 0
    : Math.round(
        myCourses.reduce(
          (total, course) => total + (course.progress || 0),
          0
        ) / myCourses.length
      )

  const filteredCourses = myCourses.filter((course) =>
    course.title.toLowerCase().includes(search.toLowerCase())
  )

  const toggleWishlist = (id) => {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((courseId) => courseId !== id)
        : [...previous, id]
    )
  }

  const handleEnroll = async (course) => {
  try {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(
      'http://localhost:5000/api/enrollments',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseId: course.id,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to enroll.')
    }

    setMyCourses((previous) => [
      ...previous,
      {
        ...course,
        progress: 0,
        enrollment_id: data.enrollment.id,
        enrollment_status: data.enrollment.status,
      },
    ])

    setSelectedCourse(null)
    setActiveTab('My Courses')
  } catch (error) {
    window.alert(error.message)
  }
}

const tabs = [
  { name: 'Overview', icon: ChartNoAxesCombined },
  { name: 'My Courses', icon: BookOpen },
  { name: 'Wishlist', icon: Bookmark },
  { name: 'Notifications', icon: Bell },
  { name: 'My Profile', icon: UserRound },
]


if (selectedCourse) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-800">
        <nav className="border-b border-slate-200 bg-white px-5 py-4">
            <div className="mx-auto flex max-w-7xl items-center justify-between">
            <h2 className="text-xl font-bold">
                Course<span className="text-violet-600">Finder</span>
            </h2>

            <button
                onClick={() => setSelectedCourse(null)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-100"
            >
                <ArrowLeft size={17} />
                Back to Dashboard
            </button>
            </div>
        </nav>

        <main className="mx-auto max-w-5xl px-5 py-10">
            <img
            src={selectedCourse.image}
            alt={selectedCourse.title}
            className="h-64 w-full rounded-2xl object-cover"
            />

            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8">
            <p className="font-semibold text-violet-600">
                {selectedCourse.provider}
            </p>

            <h1 className="mt-3 text-3xl font-bold text-slate-900">
                {selectedCourse.title}
            </h1>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                <p className="text-sm text-slate-500">Instructor</p>
                <p className="mt-1 font-semibold">
                    {selectedCourse.instructor || 'Not specified'}
                </p>
                </div>

                <div>
                <p className="text-sm text-slate-500">Category</p>
                <p className="mt-1 font-semibold">
                    {selectedCourse.category}
                </p>
                </div>

                <div>
                <p className="text-sm text-slate-500">Duration</p>
                <p className="mt-1 font-semibold">
                    {selectedCourse.duration}
                </p>
                </div>

                <div>
                <p className="text-sm text-slate-500">Rating</p>
                <p className="mt-1 font-semibold">
                    {selectedCourse.rating
                    ? `${selectedCourse.rating} / 5`
                    : 'Not available'}
                </p>
                </div>
            </div>

            {selectedCourse.progress !== undefined && (
                <div className="mt-8">
                <div className="flex justify-between text-sm">
                    <span className="font-semibold">Your Learning Progress</span>
                    <span className="font-bold">
                    {selectedCourse.progress}%
                    </span>
                </div>

                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                    className="h-full rounded-full bg-violet-600"
                    style={{ width: `${selectedCourse.progress}%` }}
                    />
                </div>
                </div>
            )}

            <div className="mt-8 rounded-xl bg-violet-50 p-5">
                <h3 className="font-bold text-violet-900">
                Course Information
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-violet-800">
                {myCourses.some((course) => course.id === selectedCourse.id)
                    ? 'You are enrolled in this course. Continue learning and tracking your progress from your student dashboard.'
                    : 'Explore this course and enroll to start learning.'}
                </p>
            </div>
            {!myCourses.some(
              (course) => String(course.id) === String(selectedCourse.id)
            ) && (
              <button
                onClick={() => handleEnroll(selectedCourse)}
                className="mt-6 w-full rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
              >
                Enroll Now
              </button>
            )}
            {myCourses.some((course) => course.id === selectedCourse.id) && (
  <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
    <h2 className="mb-4 text-xl font-bold text-slate-900">
      Course Lessons
    </h2>

    {lessonsLoading ? (
      <p className="text-slate-500">Loading lessons...</p>
    ) : courseLessons.length === 0 ? (
      <p className="text-slate-500">
        No lessons have been added to this course yet.
      </p>
    ) : (
      <div className="space-y-4">
        {courseLessons.map((lesson, index) => (
          <div
            key={lesson.id}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-slate-900">
                {index + 1}. {lesson.title}
              </p>

              {lesson.description && (
                <p className="mt-1 text-sm text-slate-500">
                  {lesson.description}
                </p>
              )}

              {lesson.video_url && (
                <a
                  href={lesson.video_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                >
                  <PlayCircle size={16} />
                  Open Lesson Video
                </a>
              )}
            </div>

            <label className="flex shrink-0 items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={!!lessonProgress[lesson.id]}
                onChange={(e) =>
                  handleLessonProgress(lesson.id, e.target.checked)
                }
                className="h-4 w-4 rounded border-slate-300"
              />
              Completed
            </label>
          </div>
        ))}
        {myCourses.some(
  (course) => String(course.id) === String(selectedCourse.id)
) && (
  <div className="mt-8 border-t border-slate-200 pt-8">
    <h2 className="text-xl font-bold text-slate-900">
      Course Reviews & Ratings
    </h2>

    <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
      <div>
        <label className="mb-2 block text-sm font-semibold">
          Your Rating
        </label>

        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => setReviewRating(rating)}
              className="rounded-lg p-1"
            >
              <Star
                size={27}
                className={
                  rating <= reviewRating
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">
          Your Feedback
        </label>

        <textarea
          value={reviewComment}
          onChange={(event) => setReviewComment(event.target.value)}
          placeholder="Share your learning experience..."
          rows={4}
          className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-violet-500"
        />
      </div>

      <button
        type="submit"
        disabled={reviewLoading}
        className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
      >
        {reviewLoading
          ? 'Saving...'
          : editingReviewId
            ? 'Update Review'
            : 'Submit Review'}
      </button>
    </form>

    {reviewMessage && (
      <p className="mt-3 text-sm text-violet-700">
        {reviewMessage}
      </p>
    )}

    <div className="mt-8 space-y-4">
      <h3 className="font-bold text-slate-900">Student Feedback</h3>

      {reviewLoading && courseReviews.length === 0 ? (
        <p className="text-sm text-slate-500">Loading reviews...</p>
      ) : courseReviews.length === 0 ? (
        <p className="text-sm text-slate-500">
          No reviews yet. Be the first to share your experience!
        </p>
      ) : (
        courseReviews.map((review) => (
          <div
            key={review.id}
            className="rounded-xl border border-slate-200 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-900">
                {review.student_name}
              </p>

              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={15}
                    className={
                      star <= review.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }
                  />
                ))}
              </div>
            </div>

            <p className="mt-2 text-sm text-slate-600">
              {review.comment || 'No written feedback.'}
            </p>

            {String(review.student_id) === String(
  JSON.parse(localStorage.getItem('coursefinder_user') || '{}').id
) && (
  <div className="mt-3 flex gap-3">
    <button
      type="button"
      onClick={() => {
        setEditingReviewId(review.id)
        setReviewRating(review.rating)
        setReviewComment(review.comment || '')
        setReviewMessage('')
      }}
      className="text-sm font-semibold text-blue-600 hover:underline"
    >
      Edit
    </button>

    <button
      type="button"
      onClick={async () => {
        if (!window.confirm('Delete this review?')) return

        try {
          const token = localStorage.getItem('coursefinder_token')

          const response = await fetch(
            `http://localhost:5000/api/reviews/${review.id}`,
            {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          )

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.message || 'Unable to delete review.')
          }

          setCourseReviews((previous) =>
            previous.filter((item) => item.id !== review.id)
          )

          setReviewMessage('Review deleted successfully.')
        } catch (error) {
          setReviewMessage(error.message)
        }
      }}
      className="text-sm font-semibold text-red-600 hover:underline"
    >
      Delete
    </button>
  </div>
)}
          </div>
        ))
      )}
    </div>
  </div>
)}
      </div>
    )}

    {lessonMessage && (
      <p className="mt-4 text-sm text-red-600">{lessonMessage}</p>
    )}

    <p className="mt-5 text-sm font-semibold text-slate-700">
      Your progress: {selectedCourse.progress || 0}%
    </p>
  </div>
)}
            </div>
        </main>
        </div>
    )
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
              AJ
            </div>
            <div>
              <h2 className="font-bold">{profile.name}</h2>
              <p className="text-xs text-slate-500">Student Account</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Student Menu
          </p>

          <div className="space-y-2">
            {tabs.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => setActiveTab(name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeTab === name
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                }`}
              >
                <Icon size={19} />

                <span className="flex-1">{name}</span>

                {name === 'Notifications' &&
                  notifications.filter((notification) => !notification.is_read).length > 0 && (
                    <span className="rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
                      {notifications.filter((notification) => !notification.is_read).length}
                    </span>
                  )}
              </button>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-violet-50 p-4">
            <GraduationCap className="mb-2 text-violet-600" size={25} />
            <h3 className="font-bold text-violet-900">
              Keep learning!
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-violet-700">
              Every course you complete brings you closer to your goals.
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
                  STUDENT DASHBOARD
                </p>
                <h1 className="mt-2 text-3xl font-bold text-slate-900">
                  Welcome back, {profile.name.split(' ')[0]}!
                </h1>
                <p className="mt-2 text-slate-500">
                  Here's an overview of your learning journey.
                </p>
              </div>

              {/* STATISTICS */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Enrolled Courses',
                    value: analytics?.total_enrollments ?? myCourses.length,
                    icon: BookOpen,
                    color: 'bg-blue-100 text-blue-700',
                  },
                  {
                    label: 'Completed Courses',
                    value: analytics?.completed_courses ?? completedCourses,
                    icon: CheckCircle,
                    color: 'bg-green-100 text-green-700',
                  },
                  {
                    label: 'Saved Courses',
                    value: wishlist.length,
                    icon: Bookmark,
                    color: 'bg-amber-100 text-amber-700',
                  },
                  {
                    label: 'Average Progress',
                    value: `${averageProgress}%`,
                    icon: ChartNoAxesCombined,
                    color: 'bg-violet-100 text-violet-700',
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

              {/* CONTINUE LEARNING */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Continue Learning
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Pick up where you left off.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('My Courses')}
                    className="text-sm font-semibold text-violet-600 hover:underline"
                  >
                    View all
                  </button>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  {myCourses
                    .filter((course) => course.progress < 100)
                    .map((course) => (
                      <div
                        key={course.id}
                        onClick={() => setSelectedCourse(course)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            setSelectedCourse(course)
                            }
                        }}
                        role="button"
                        tabIndex={0}
                        className="cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                        >

                        <img
                          src={
                            course.image ||
                            'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
                            }
                          alt={course.title}
                          className="h-40 w-full object-cover"
                        />
                        <div className="p-5">
                          <p className="text-xs font-semibold text-violet-600">
                            {course.provider}
                          </p>
                          <h3 className="mt-2 font-bold">{course.title}</h3>
                          <div className="mt-4 flex justify-between text-sm">
                            <span className="text-slate-500">Progress</span>
                            <span className="font-bold">
                              {course.progress}%
                            </span>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-violet-600"
                              style={{ width: `${course.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </section>

              {/* RECOMMENDATIONS */}
              <section>
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-slate-900">
                    Recommended Courses
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Explore more opportunities to learn.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {availableCourses
                  .filter(
                    (course) =>
                      !myCourses.some(
                        (enrolled) => String(enrolled.id) === String(course.id)
                      )
                  )
                  .map((course) => (
                    <div
                        key={course.id}
                        onClick={() => setSelectedCourse(course)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            setSelectedCourse(course)
                            }
                        }}
                        role="button"
                        tabIndex={0}
                        className="cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                        >
                      <img
                        src={
                            course.image ||
                            'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
                            }
                        alt={course.title}
                        className="h-40 w-full object-cover"
                      />
                      <div className="p-4">
                        <p className="text-xs font-semibold text-violet-600">
                          {course.provider}
                        </p>
                        <h3 className="mt-2 font-bold">{course.title}</h3>
                        <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Star
                              size={15}
                              className="fill-amber-400 text-amber-400"
                            />
                            {course.rating}
                          </span>
                          <span>{course.duration}</span>
                          <button
                            onClick={(event) => {
                                event.stopPropagation()
                                toggleWishlist(course.id)
                            }}
                            aria-label="Toggle wishlist"
                            className="rounded-full p-2 hover:bg-violet-50"
                            >
                            <Heart
                              size={19}
                              className={
                                wishlist.includes(course.id)
                                  ? 'fill-red-500 text-red-500'
                                  : 'text-slate-500'
                              }
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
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
                View your enrolled courses and learning progress.
              </p>

              <div className="relative mt-6">
                <Search
                  className="absolute left-4 top-3.5 text-slate-400"
                  size={19}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your courses..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 outline-none focus:border-violet-500"
                />
              </div>

              <div className="mt-6 space-y-5">
                {filteredCourses.length === 0 ? (
                  <p className="rounded-xl bg-white p-8 text-center text-slate-500">
                    No matching courses found.
                  </p>
                ) : (
                  filteredCourses.map((course) => (
                    <div
                      key={course.id}
                      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row"
                    >
                      <img
                        src={
                            course.image ||
                            'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
                            }
                        alt={course.title}
                        className="h-40 w-full rounded-xl object-cover sm:w-48"
                      />
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-violet-600">
                          {course.provider}
                        </p>
                        <h3 className="mt-2 text-lg font-bold">
                          {course.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                          Instructor: {course.instructor}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                          <Clock3 size={15} />
                          {course.duration}
                        </p>

                        <div className="mt-4 flex justify-between text-sm">
                          <span className="text-slate-500">Course progress</span>
                          <span className="font-bold">{course.progress}%</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-violet-600"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>

                        {course.progress === 100 && (
                          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-green-600">
                            <CheckCircle size={17} />
                            Course completed
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {/* WISHLIST */}
          {activeTab === 'Wishlist' && (
            <section>
              <h1 className="text-3xl font-bold text-slate-900">
                My Wishlist
              </h1>
              <p className="mt-2 text-slate-500">
                Courses you've saved for later.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {availableCourses
                  .filter((course) => wishlist.includes(course.id))
                  .map((course) => (
                    <div
                      key={course.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                    >
                      <img
                        src={
                        course.image ||
                        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
                        }
                        alt={course.title}
                        className="h-44 w-full object-cover"
                      />
                      <div className="p-5">
                        <p className="text-xs font-semibold text-violet-600">
                          {course.provider}
                        </p>
                        <h3 className="mt-2 font-bold">{course.title}</h3>
                        <p className="mt-3 flex items-center gap-1 text-sm text-slate-500">
                          <Star
                            size={15}
                            className="fill-amber-400 text-amber-400"
                          />
                          {course.rating} · {course.duration}
                        </p>
                        <button
                          onClick={() => toggleWishlist(course.id)}
                          className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Heart size={16} className="fill-red-500" />
                          Remove from Wishlist
                        </button>
                      </div>
                    </div>
                  ))}

                {wishlist.length === 0 && (
                  <p className="rounded-xl bg-white p-8 text-slate-500 sm:col-span-2">
                    Your wishlist is empty. Save courses from the recommendations
                    section to see them here.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* PROFILE */}
          {activeTab === 'My Profile' && (
            <section>
              <h1 className="text-3xl font-bold text-slate-900">
                My Profile
              </h1>
              <p className="mt-2 text-slate-500">
                Manage your personal and academic information.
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
                          expertise: profile.interests,
                        }),
                      }
                    )

                    const data = await response.json()

                    if (!response.ok) {
                      throw new Error(data.message || 'Unable to update profile.')
                    }

                    setProfileSaved(true)
                  } catch (error) {
                    window.alert(error.message)
                  }
                }}
                className="mt-6 max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
              >
                {[
                  { label: 'Full Name', key: 'name', type: 'text' },
                  { label: 'Email Address', key: 'email', type: 'email' },
                  { label: 'Institution', key: 'institution', type: 'text' },
                  { label: 'Areas of Interest', key: 'interests', type: 'text' },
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
                        setProfileSaved(false)
                      }}
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>
                ))}

                {profileSaved && (
                  <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    Profile changes saved in this preview.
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

          {activeTab === 'Notifications' && (
  <section>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Notifications
        </h1>
        <p className="mt-2 text-slate-500">
          Stay updated with your learning activities.
        </p>
      </div>

      {notifications.some((notification) => !notification.is_read) && (
        <button
          onClick={handleMarkAllNotificationsRead}
          className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
        >
          Mark All as Read
        </button>
      )}
    </div>

    {notificationMessage && (
      <p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
        {notificationMessage}
      </p>
    )}

    {notificationsLoading ? (
      <p className="mt-6 text-slate-500">Loading notifications...</p>
    ) : notifications.length === 0 ? (
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <Bell className="mx-auto mb-3 text-slate-400" size={36} />
        <h3 className="text-lg font-semibold text-slate-800">
          No notifications yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Your updates will appear here.
        </p>
      </div>
    ) : (
      <div className="mt-6 space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`rounded-2xl border p-5 ${
              notification.is_read
                ? 'border-slate-200 bg-white'
                : 'border-violet-200 bg-violet-50'
            }`}
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row">
              <div className="flex gap-3">
                <Bell
                  size={22}
                  className={
                    notification.is_read
                      ? 'text-slate-400'
                      : 'text-violet-600'
                  }
                />

                <div>
                  <h3 className="font-semibold text-slate-900">
                    {notification.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {notification.created_at
                      ? new Date(notification.created_at).toLocaleString()
                      : ''}
                  </p>

                  {!notification.is_read && (
                    <span className="mt-2 inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                      Unread
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {!notification.is_read && (
                  <button
                    onClick={() =>
                      handleMarkNotificationRead(notification.id)
                    }
                    className="text-sm font-semibold text-violet-600 hover:text-violet-800"
                  >
                    Mark Read
                  </button>
                )}

                <button
                  onClick={() =>
                    handleDeleteNotification(notification.id)
                  }
                  className="text-sm font-semibold text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
)}
        </main>
      </div>
    </div>
  )
}

export default StudentDashboard
