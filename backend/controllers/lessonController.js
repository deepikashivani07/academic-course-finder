
import pool from '../config/db.js'
import {
  createNotification,
  notifyAdmins,
} from './notificationController.js'

// INSTRUCTOR ADDS A LESSON
export const createLesson = async (req, res) => {
  try {
    const { courseId } = req.params
    const { title, description, video_url } = req.body

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Lesson title is required.',
      })
    }

    // Check course ownership
    const course = await pool.query(
      `SELECT id FROM courses
       WHERE id = $1 AND instructor_id = $2`,
      [courseId, req.user.userId]
    )

    if (course.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or you do not own this course.',
      })
    }

    // Automatically assign the next lesson position
    const positionResult = await pool.query(
      `SELECT COALESCE(MAX(position), 0) + 1 AS next_position
       FROM lessons WHERE course_id = $1`,
      [courseId]
    )

    const position = positionResult.rows[0].next_position

    const result = await pool.query(
      `INSERT INTO lessons
       (course_id, title, description, video_url, position)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        courseId,
        title.trim(),
        description || null,
        video_url || null,
        position,
      ]
    )

    const enrolledStudents = await pool.query(
  `SELECT student_id
   FROM enrollments
   WHERE course_id = $1
   AND status = 'active'`,
  [courseId]
)

for (const student of enrolledStudents.rows) {
  await createNotification(
    student.student_id,
    'New Lesson Available',
    `A new lesson "${title.trim()}" has been added to your course. Start learning now!`,
    'lesson'
  )
}

// NOTIFY ALL ADMIN USERS
const courseDetails = await pool.query(
  `SELECT c.title, u.name AS instructor_name
   FROM courses c
   JOIN users u ON c.instructor_id = u.id
   WHERE c.id = $1`,
  [courseId]
)

if (courseDetails.rows.length > 0) {
  const course = courseDetails.rows[0]

  await notifyAdmins(
    'New Lesson Added',
    `${course.instructor_name} added the lesson "${title.trim()}" to the course "${course.title}".`,
    'lesson'
  )
}

    return res.status(201).json({
      success: true,
      message: 'Lesson created successfully.',
      lesson: result.rows[0],
    })

  } catch (error) {
    console.error('Create lesson error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to create lesson.',
    })
  }
}


// INSTRUCTOR UPDATES A LESSON
export const updateLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params
    const { title, description, video_url, position } = req.body

    const fields = {
      title: title === undefined ? undefined : title.trim(),
      description,
      video_url,
      position,
    }

    const updates = []
    const values = []

    for (const [field, value] of Object.entries(fields)) {
      if (value !== undefined) {
        if (field === 'title' && !value) {
          return res.status(400).json({
            success: false,
            message: 'Lesson title cannot be empty.',
          })
        }

        values.push(value)
        updates.push(`${field} = $${values.length}`)
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No lesson details provided.',
      })
    }

    updates.push('updated_at = CURRENT_TIMESTAMP')

    values.push(lessonId, courseId, req.user.userId)

    const result = await pool.query(
      `UPDATE lessons
       SET ${updates.join(', ')}
       WHERE id = $${values.length - 2}
       AND course_id = $${values.length - 1}
       AND course_id IN (
         SELECT id FROM courses WHERE instructor_id = $${values.length}
       )
       RETURNING *`,
      values
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found or you do not own this course.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Lesson updated successfully.',
      lesson: result.rows[0],
    })

  } catch (error) {
    console.error('Update lesson error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update lesson.',
    })
  }
}


// INSTRUCTOR DELETES A LESSON
export const deleteLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params

    const result = await pool.query(
      `DELETE FROM lessons l
       USING courses c
       WHERE l.id = $1
       AND l.course_id = $2
       AND c.id = l.course_id
       AND c.instructor_id = $3
       RETURNING l.id`,
      [lessonId, courseId, req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found or you do not own this course.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Lesson deleted successfully.',
    })

  } catch (error) {
    console.error('Delete lesson error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete lesson.',
    })
  }
}


// STUDENT OR COURSE INSTRUCTOR VIEWS LESSONS
export const getCourseLessons = async (req, res) => {
  try {
    const { courseId } = req.params
    const userId = req.user.userId

    console.log('LESSON ACCESS CHECK:', {
      courseId,
      userId,
      role: req.user.role,
    })

    // Allow access to the course instructor or an enrolled student
    const access = await pool.query(
      `SELECT c.id
       FROM courses c
       WHERE c.id = $1
       AND (
         c.instructor_id = $2
         OR EXISTS (
           SELECT 1 FROM enrollments e
           WHERE e.course_id = c.id
           AND e.student_id = $2
           AND e.status = 'active'
         )
       )`,
      [courseId, userId]
    )

    if (access.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You must own or be enrolled in this course to access its lessons.',
      })
    }

    const result = await pool.query(
      `SELECT * FROM lessons
       WHERE course_id = $1
       ORDER BY position ASC`,
      [courseId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      lessons: result.rows,
    })

  } catch (error) {
    console.error('Fetch lessons error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch lessons.',
    })
  }
}


// STUDENT MARKS A LESSON AS COMPLETED OR INCOMPLETE
export const updateLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params
    const completed = req.body.completed ?? true

    if (typeof completed !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Completed must be true or false.',
      })
    }

    const result = await pool.query(
      `INSERT INTO course_progress
       (enrollment_id, lesson_id, completed, completed_at)
       SELECT
         e.id,
         l.id,
         $1,
         CASE WHEN $1 = TRUE THEN CURRENT_TIMESTAMP ELSE NULL END
       FROM lessons l
       JOIN enrollments e ON e.course_id = l.course_id
       WHERE l.id = $2
       AND e.student_id = $3
       AND e.status = 'active'
       ON CONFLICT (enrollment_id, lesson_id)
       DO UPDATE SET
         completed = EXCLUDED.completed,
         completed_at = EXCLUDED.completed_at,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [completed, lessonId, req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You must be enrolled in this course to update lesson progress.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Learning progress updated successfully.',
      progress: result.rows[0],
    })

  } catch (error) {
    console.error('Update progress error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update learning progress.',
    })
  }
}


// STUDENT VIEWS THEIR COURSE LEARNING PROGRESS
export const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params
    console.log('PROGRESS ACCESS CHECK:', {
      courseId,
      userId: req.user.userId,
      role: req.user.role,
    })

    const result = await pool.query(
      `SELECT
         l.id AS lesson_id,
         l.title,
         l.position,
         COALESCE(cp.completed, FALSE) AS completed,
         cp.completed_at
       FROM enrollments e
       JOIN lessons l ON l.course_id = e.course_id
       LEFT JOIN course_progress cp
         ON cp.lesson_id = l.id
         AND cp.enrollment_id = e.id
       WHERE e.student_id = $1
       AND e.course_id = $2
       AND e.status = 'active'
       ORDER BY l.position ASC`,
      [req.user.userId, courseId]
    )

    if (result.rows.length === 0) {
      const enrollment = await pool.query(
        `SELECT id FROM enrollments
         WHERE student_id = $1
         AND course_id = $2
         AND status = 'active'`,
        [req.user.userId, courseId]
      )

      console.log('ENROLLMENT CHECK RESULT:', enrollment.rows)

      if (enrollment.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You are not enrolled in this course.',
        })
      }
    }

    const totalLessons = result.rows.length
    const completedLessons = result.rows.filter(
      (lesson) => lesson.completed
    ).length

    const progressPercentage = totalLessons === 0
      ? 0
      : Math.round((completedLessons / totalLessons) * 100)

    return res.status(200).json({
      success: true,
      totalLessons,
      completedLessons,
      progressPercentage,
      lessons: result.rows,
    })

  } catch (error) {
    console.error('Fetch progress error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch learning progress.',
    })
  }
}
