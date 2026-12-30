
import pool from '../config/db.js'
import { notifyAdmins } from './notificationController.js'

// Helper: Convert database course into frontend format
const formatCourse = (course) => ({
  id: course.id,
  title: course.title,
  category: course.category,
  duration: course.duration,
  level: course.level,
  price: String(course.price),
  currency: course.currency,
  description: course.description,
  image: course.image_url,
  students: Number(course.students || 0),
  rating: Number(course.rating || 0),
  instructor: course.instructor,
  university: course.university,
  provider: course.university,
  sourceType: 'instructor',
})

// Helper: Fetch courses with instructor and statistics
const courseQuery = `
  SELECT
    c.*,
    u.name AS instructor,
    u.institution AS university,
    (SELECT COUNT(*)
     FROM enrollments e
     WHERE e.course_id = c.id
       AND e.status = 'active') AS students,
    (SELECT COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0)
     FROM reviews r
     WHERE r.course_id = c.id) AS rating
  FROM courses c
  JOIN users u ON u.id = c.instructor_id
`

// GET ALL PUBLISHED COURSES
export const getAllCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `${courseQuery}
       WHERE c.status = 'published'
       ORDER BY c.created_at DESC`
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      courses: result.rows.map(formatCourse),
    })

  } catch (error) {
    console.error('Fetch courses error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch courses.',
    })
  }
}


// GET COURSES CREATED BY LOGGED-IN INSTRUCTOR
export const getMyCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `${courseQuery}
       WHERE c.instructor_id = $1
       ORDER BY c.created_at DESC`,
      [req.user.userId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      courses: result.rows.map(formatCourse),
    })

  } catch (error) {
    console.error('Fetch instructor courses error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch your courses.',
    })
  }
}


// CREATE A COURSE
export const createCourse = async (req, res) => {
  try {
    // Only approved instructors can create courses
    const instructor = await pool.query(
      `SELECT id, name, institution
       FROM users
       WHERE id = $1
       AND role = 'instructor'
       AND status = 'approved'`,
      [req.user.userId]
    )

    if (instructor.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Only approved instructors can create courses.',
      })
    }

    const {
      title,
      category,
      description,
      duration,
      level,
      price,
      currency,
    } = req.body

    const image = req.body.image ?? req.body.image_url ?? null

    if (!title?.trim() || !category?.trim() || !duration?.trim() || !level) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, duration and level are required.',
      })
    }

    if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course level.',
      })
    }

    const coursePrice = Number(price ?? 0)

    if (!Number.isFinite(coursePrice) || coursePrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid course price.',
      })
    }

    const result = await pool.query(
      `INSERT INTO courses
       (instructor_id, title, category, description,
        duration, level, price, currency, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        req.user.userId,
        title.trim(),
        category.trim(),
        description || null,
        duration.trim(),
        level,
        coursePrice,
        currency || 'INR',
        image,
      ]
    )

    const newCourse = await pool.query(
      `${courseQuery} WHERE c.id = $1`,
      [result.rows[0].id]
    )

    // NOTIFY ADMINS ABOUT NEW COURSE
    await notifyAdmins(
      'New Course Created',
      `${instructor.rows[0].name} has created a new course: ${title.trim()}.`,
      'course'
    )

    return res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      course: formatCourse(newCourse.rows[0]),
    })

  } catch (error) {
    console.error('Create course error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to create course.',
    })
  }
}


// UPDATE AN EXISTING COURSE
export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params

    const {
      title,
      category,
      description,
      duration,
      level,
      price,
      currency,
    } = req.body

    const image = req.body.image ?? req.body.image_url

    const coursePrice = price === undefined ? undefined : Number(price)

    if (
      coursePrice !== undefined &&
      (!Number.isFinite(coursePrice) || coursePrice < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid course price.',
      })
    }

    if (
      level !== undefined &&
      !['Beginner', 'Intermediate', 'Advanced'].includes(level)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course level.',
      })
    }

    const fields = {
      title,
      category,
      description,
      duration,
      level,
      price: coursePrice,
      currency,
      image_url: image,
    }

    const updates = []
    const values = []

    for (const [field, value] of Object.entries(fields)) {
      if (value !== undefined) {
        values.push(value)
        updates.push(`${field} = $${values.length}`)
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No course details provided for update.',
      })
    }

    updates.push('updated_at = CURRENT_TIMESTAMP')

    values.push(id, req.user.userId)

    const result = await pool.query(
      `UPDATE courses
       SET ${updates.join(', ')}
       WHERE id = $${values.length - 1}
       AND instructor_id = $${values.length}
       RETURNING id`,
      values
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or you do not own this course.',
      })
    }

    const updatedCourse = await pool.query(
      `${courseQuery} WHERE c.id = $1`,
      [id]
    )

    return res.status(200).json({
      success: true,
      message: 'Course updated successfully.',
      course: formatCourse(updatedCourse.rows[0]),
    })

  } catch (error) {
    console.error('Update course error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update course.',
    })
  }
}


// DELETE A COURSE
export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `DELETE FROM courses
       WHERE id = $1
       AND instructor_id = $2
       RETURNING id`,
      [id, req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or you do not own this course.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Course deleted successfully.',
    })

  } catch (error) {
    console.error('Delete course error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete course.',
    })
  }
}


// GET ALL COURSES FOR ADMIN
export const getAllCoursesForAdmin = async (req, res) => {
  try {
    const result = await pool.query(
      `${courseQuery}
       ORDER BY c.created_at DESC`
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      courses: result.rows.map(formatCourse),
    })

  } catch (error) {
    console.error('Admin fetch courses error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch all courses.',
    })
  }
}
