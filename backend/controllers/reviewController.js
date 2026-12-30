
import pool from '../config/db.js'
import { notifyAdmins } from './notificationController.js'

// STUDENT SUBMITS A REVIEW
export const createReview = async (req, res) => {
  try {
    const studentId = req.user.userId
    const { courseId, rating, comment } = req.body

    if (
      !courseId ||
      !Number.isInteger(Number(courseId)) ||
      !Number.isInteger(Number(rating)) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid course ID and rating between 1 and 5.',
      })
    }

    // Check whether the student is enrolled in the course
    const enrollment = await pool.query(
      `SELECT id
       FROM enrollments
       WHERE student_id = $1
       AND course_id = $2
       AND status = 'active'`,
      [studentId, courseId]
    )

    if (enrollment.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You must be enrolled in this course to review it.',
      })
    }

    // Insert review
    const result = await pool.query(
      `INSERT INTO reviews (student_id, course_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (student_id, course_id) DO NOTHING
       RETURNING *`,
      [studentId, courseId, rating, comment || null]
    )

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: 'You have already reviewed this course.',
      })
    }

    // GET STUDENT AND COURSE DETAILS
const details = await pool.query(
  `SELECT u.name AS student_name, c.title AS course_title
   FROM users u
   CROSS JOIN courses c
   WHERE u.id = $1 AND c.id = $2`,
  [studentId, courseId]
)

// NOTIFY ADMINS ABOUT NEW REVIEW
if (details.rows.length > 0) {
  await notifyAdmins(
    'New Course Review',
    `${details.rows[0].student_name} submitted a ${rating}-star review for ${details.rows[0].course_title}.`,
    'review'
  )
}

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      review: result.rows[0],
    })

  } catch (error) {
    console.error('Create review error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to submit review.',
    })
  }
}


// STUDENT UPDATES THEIR REVIEW
export const updateReview = async (req, res) => {
  try {
    const { id } = req.params
    const { rating, comment } = req.body

    if (
      !Number.isInteger(Number(rating)) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5.',
      })
    }

    const result = await pool.query(
      `UPDATE reviews
       SET rating = $1,
           comment = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       AND student_id = $4
       RETURNING *`,
      [rating, comment || null, id, req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or you do not own this review.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Review updated successfully.',
      review: result.rows[0],
    })

  } catch (error) {
    console.error('Update review error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update review.',
    })
  }
}


// STUDENT DELETES THEIR REVIEW
export const deleteReview = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM reviews
       WHERE id = $1
       AND student_id = $2
       RETURNING id`,
      [req.params.id, req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or you do not own this review.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully.',
    })

  } catch (error) {
    console.error('Delete review error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete review.',
    })
  }
}


// ANYONE CAN VIEW REVIEWS FOR A COURSE
export const getCourseReviews = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        r.id,
        r.student_id,
        r.rating,
        r.comment,
        r.created_at,
        u.name AS student_name
       FROM reviews r
       JOIN users u ON u.id = r.student_id
       WHERE r.course_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.courseId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      reviews: result.rows,
    })

  } catch (error) {
    console.error('Fetch reviews error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch course reviews.',
    })
  }
}
