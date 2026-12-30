
import pool from '../config/db.js'
import { createNotification } from './notificationController.js'

// GET ALL INSTRUCTORS (PENDING, APPROVED, AND REJECTED)
export const getAllInstructors = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, institution,
              qualification, expertise, status, created_at
       FROM users
       WHERE role = 'instructor'
       ORDER BY created_at DESC`
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      applications: result.rows,
    })
  } catch (error) {
    console.error('Fetch all instructors error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch instructor applications.',
    })
  }
}


// GET ALL PENDING INSTRUCTOR APPLICATIONS
export const getPendingInstructors = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, institution,
              qualification, expertise, created_at
       FROM users
       WHERE role = 'instructor'
       AND status = 'pending'
       ORDER BY created_at ASC`
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      applications: result.rows,
    })

  } catch (error) {
    console.error('Fetch applications error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch instructor applications.',
    })
  }
}


// APPROVE INSTRUCTOR
export const approveInstructor = async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `UPDATE users
       SET status = 'approved',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       AND role = 'instructor'
       AND status = 'pending'
       RETURNING id, name, email, role, status`,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pending instructor application not found.',
      })
    }

    await createNotification(
      result.rows[0].id,
      'Instructor Application Approved',
      'Congratulations! Your instructor application has been approved. You can now log in and manage your courses.',
      'approval'
    )

    return res.status(200).json({
      success: true,
      message: 'Instructor approved successfully.',
      instructor: result.rows[0],
    })

  } catch (error) {
    console.error('Approve instructor error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to approve instructor.',
    })
  }
}


// REJECT INSTRUCTOR
export const rejectInstructor = async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `UPDATE users
       SET status = 'rejected',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       AND role = 'instructor'
       AND status = 'pending'
       RETURNING id, name, email, role, status`,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pending instructor application not found.',
      })
    }

    await createNotification(
      result.rows[0].id,
      'Instructor Application Update',
      'Your instructor application has been rejected. Please contact the administrator for more information.',
      'rejection'
    )

    return res.status(200).json({
      success: true,
      message: 'Instructor rejected successfully.',
      instructor: result.rows[0],
    })

  } catch (error) {
    console.error('Reject instructor error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to reject instructor.',
    })
  }
}
