
import { createContext, useContext, useState } from 'react'

const CourseContext = createContext(null)

const API_URL = 'http://localhost:5000/api/courses'

export function CourseProvider({ children }) {
  const [instructorCourses, setInstructorCourses] = useState([])

  // Fetch courses belonging to the logged-in instructor
  const refreshCourses = async () => {
    const token = localStorage.getItem('coursefinder_token')

    if (!token) {
      setInstructorCourses([])
      return
    }

    const response = await fetch(`${API_URL}/my-courses`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to fetch courses.')
    }

    setInstructorCourses(data.courses || [])
  }

  // Create a course in PostgreSQL
  const addCourse = async (course) => {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(course),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to create course.')
    }

    setInstructorCourses((previous) => [
      data.course,
      ...previous,
    ])

    return data.course
  }

  // Update a course in PostgreSQL
  const updateCourse = async (id, updatedData) => {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updatedData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update course.')
    }

    setInstructorCourses((previous) =>
      previous.map((course) =>
        String(course.id) === String(id)
          ? data.course
          : course
      )
    )

    return data.course
  }

  // Delete a course from PostgreSQL
  const deleteCourse = async (id) => {
    const token = localStorage.getItem('coursefinder_token')

    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to delete course.')
    }

    setInstructorCourses((previous) =>
      previous.filter(
        (course) => String(course.id) !== String(id)
      )
    )
  }

  return (
    <CourseContext.Provider
      value={{
        instructorCourses,
        refreshCourses,
        addCourse,
        updateCourse,
        deleteCourse,
      }}
    >
      {children}
    </CourseContext.Provider>
  )
}

export function useCourses() {
  const context = useContext(CourseContext)

  if (!context) {
    throw new Error('useCourses must be used inside CourseProvider')
  }

  return context
}
