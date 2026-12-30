
import pool from '../config/db.js'

// ADMIN DASHBOARD ANALYTICS
export const getAdminAnalytics = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'student')
          AS total_students,

        (SELECT COUNT(*) FROM users
        WHERE role = 'instructor' AND status = 'approved')
          AS total_instructors,

        (SELECT COUNT(*) FROM users
         WHERE role = 'instructor' AND status = 'pending')
          AS pending_instructors,

        (SELECT COUNT(*) FROM courses)
          AS total_courses,

        (SELECT COUNT(*) FROM courses WHERE status = 'published')
          AS published_courses,

        (SELECT COUNT(*) FROM enrollments)
          AS total_enrollments,

        (SELECT COUNT(*) FROM payments WHERE status = 'successful')
          AS successful_payments,

        (SELECT COALESCE(SUM(amount), 0)
         FROM payments WHERE status = 'successful')
          AS total_revenue
    `)

    return res.status(200).json({
      success: true,
      analytics: result.rows[0],
    })

  } catch (error) {
    console.error('Admin analytics error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch admin analytics.',
    })
  }
}


// INSTRUCTOR DASHBOARD ANALYTICS
export const getInstructorAnalytics = async (req, res) => {
  try {
    const instructorId = req.user.userId

    const result = await pool.query(
      `SELECT
         COUNT(DISTINCT c.id) AS total_courses,
         COUNT(DISTINCT e.id) AS total_enrollments,
         COUNT(DISTINCT CASE
           WHEN e.status = 'completed' THEN e.id
         END) AS completed_enrollments,
         COALESCE(AVG(r.rating), 0) AS average_rating
       FROM courses c
       LEFT JOIN enrollments e ON e.course_id = c.id
       LEFT JOIN reviews r ON r.course_id = c.id
       WHERE c.instructor_id = $1`,
      [instructorId]
    )

    return res.status(200).json({
      success: true,
      analytics: result.rows[0],
    })

  } catch (error) {
    console.error('Instructor analytics error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch instructor analytics.',
    })
  }
}


// STUDENT DASHBOARD ANALYTICS
export const getStudentAnalytics = async (req, res) => {
  try {
    const studentId = req.user.userId

    const result = await pool.query(
      `SELECT
         COUNT(*) AS total_enrollments,
         COUNT(*) FILTER (
           WHERE status = 'completed'
         ) AS completed_courses,
         COUNT(*) FILTER (
           WHERE status = 'active'
         ) AS active_courses
       FROM enrollments
       WHERE student_id = $1`,
      [studentId]
    )

    return res.status(200).json({
      success: true,
      analytics: result.rows[0],
    })

  } catch (error) {
    console.error('Student analytics error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch student analytics.',
    })
  }
}
