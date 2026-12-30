
import pool from '../config/db.js'
import {
  createNotification,
  notifyAdmins,
} from './notificationController.js'

// STUDENT ENROLLS IN A COURSE
export const enrollInCourse = async (req, res) => {
  try {
    const studentId = req.user.userId
    const { courseId } = req.body

    if (!courseId || !Number.isInteger(Number(courseId))) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid course ID.',
      })
    }

    // Check whether the course exists and is published
    const course = await pool.query(
      `SELECT id FROM courses
       WHERE id = $1 AND status = 'published'`,
      [courseId]
    )

    if (course.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or unavailable.',
      })
    }

    // Create enrollment
    const result = await pool.query(
      `INSERT INTO enrollments (student_id, course_id)
       VALUES ($1, $2)
       ON CONFLICT (student_id, course_id) DO NOTHING
       RETURNING id, student_id, course_id, enrollment_date, status`,
      [studentId, courseId]
    )

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: 'You are already enrolled in this course.',
      })
    }

    await createNotification(
      studentId,
      'Course Enrollment Successful',
      'You have successfully enrolled in the course. Start learning now!',
      'enrollment'
    )

    // GET STUDENT AND COURSE DETAILS
const details = await pool.query(
  `SELECT u.name AS student_name, c.title AS course_title
   FROM users u
   CROSS JOIN courses c
   WHERE u.id = $1 AND c.id = $2`,
  [studentId, courseId]
)

// NOTIFY ADMINS ABOUT NEW ENROLLMENT
if (details.rows.length > 0) {
  await notifyAdmins(
    'New Student Enrollment',
    `${details.rows[0].student_name} enrolled in ${details.rows[0].course_title}.`,
    'enrollment'
  )
}

    return res.status(201).json({
      success: true,
      message: 'Successfully enrolled in the course.',
      enrollment: result.rows[0],
    })

  } catch (error) {
    console.error('Enrollment error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to enroll in this course.',
    })
  }
}


// STUDENT VIEWS THEIR ENROLLED COURSES
export const getMyEnrollments = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         e.id AS enrollment_id,
         e.enrollment_date,
         e.status AS enrollment_status,
         c.id,
         c.title,
         c.category,
         c.description,
         c.duration,
         c.level,
         c.price,
         c.currency,
         c.image_url,
         u.name AS instructor,
         u.institution AS university
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       JOIN users u ON u.id = c.instructor_id
       WHERE e.student_id = $1
       ORDER BY e.enrollment_date DESC`,
      [req.user.userId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      enrollments: result.rows,
    })

  } catch (error) {
    console.error('Fetch enrollments error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch your enrollments.',
    })
  }
}


// INSTRUCTOR VIEWS STUDENTS ENROLLED IN THEIR COURSES
// INSTRUCTOR VIEWS STUDENTS AND THEIR LEARNING PROGRESS
export const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params

    const result = await pool.query(
      `SELECT
         e.id AS enrollment_id,
         u.id AS student_id,
         u.name AS student_name,
         u.email AS student_email,
         e.enrollment_date,
         e.status AS enrollment_status,

         COUNT(DISTINCT l.id)::INTEGER AS total_lessons,

         COUNT(DISTINCT CASE
           WHEN cp.completed = TRUE THEN l.id
         END)::INTEGER AS completed_lessons,

         CASE
           WHEN COUNT(DISTINCT l.id) = 0 THEN 0
           ELSE ROUND(
             COUNT(DISTINCT CASE
               WHEN cp.completed = TRUE THEN l.id
             END) * 100.0 /
             COUNT(DISTINCT l.id)
           )::INTEGER
         END AS progress

       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       JOIN users u ON u.id = e.student_id

       LEFT JOIN lessons l ON l.course_id = c.id

       LEFT JOIN course_progress cp
         ON cp.lesson_id = l.id
         AND cp.enrollment_id = e.id

       WHERE e.course_id = $1
       AND c.instructor_id = $2

       GROUP BY
         e.id,
         u.id,
         u.name,
         u.email

       ORDER BY e.enrollment_date DESC`,
      [courseId, req.user.userId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      students: result.rows,
    })

  } catch (error) {
    console.error('Fetch course students error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch course students.',
    })
  }
}
