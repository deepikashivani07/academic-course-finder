
import pool from '../config/db.js'

// GET ALL NOTIFICATIONS FOR LOGGED-IN USER
export const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.userId

    const result = await pool.query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      notifications: result.rows,
    })

  } catch (error) {
    console.error('Fetch notifications error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch notifications.',
    })
  }
}


// MARK A NOTIFICATION AS READ
export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user.userId

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      notification: result.rows[0],
    })

  } catch (error) {
    console.error('Mark notification error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update notification.',
    })
  }
}


// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user.userId

    await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE user_id = $1 AND is_read = FALSE`,
      [userId]
    )

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read.',
    })

  } catch (error) {
    console.error('Mark all notifications error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update notifications.',
    })
  }
}


// DELETE A NOTIFICATION
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user.userId

    const result = await pool.query(
      `DELETE FROM notifications
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Notification deleted successfully.',
    })

  } catch (error) {
    console.error('Delete notification error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete notification.',
    })
  }
}


// CREATE A NOTIFICATION (INTERNAL USE)
export const createNotification = async (
  userId,
  title,
  message,
  type = 'general'
) => {
  try {
    await pool.query(
      `INSERT INTO notifications
       (user_id, title, message, type)
       VALUES ($1, $2, $3, $4)`,
      [userId, title, message, type]
    )
  } catch (error) {
    console.error('Create notification error:', error.message)
  }
}


// SEND NOTIFICATION TO ALL ADMIN USERS
export const notifyAdmins = async (
  title,
  message,
  type = 'admin'
) => {
  try {
    const result = await pool.query(
      `SELECT id
       FROM users
       WHERE role = 'admin'`
    )

    await Promise.all(
      result.rows.map((admin) =>
        createNotification(
          admin.id,
          title,
          message,
          type
        )
      )
    )

  } catch (error) {
    console.error('Admin notification error:', error.message)
  }
}
