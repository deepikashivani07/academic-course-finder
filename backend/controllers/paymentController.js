
import crypto from 'crypto'
import pool from '../config/db.js'
import razorpay from '../config/razorpay.js'

// CREATE A RAZORPAY PAYMENT ORDER
export const createPaymentOrder = async (req, res) => {
  try {
    const { courseId } = req.body
    const studentId = req.user.userId

    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can purchase courses.',
      })
    }

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required.',
      })
    }

    const courseResult = await pool.query(
      `SELECT id, title, price, currency
       FROM courses
       WHERE id = $1 AND status = 'published'`,
      [courseId]
    )

    if (courseResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Published course not found.',
      })
    }

    const course = courseResult.rows[0]
    const amount = Math.round(Number(course.price) * 100)

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course price.',
      })
    }

    // Find an existing enrollment or create a pending one
    let enrollmentResult = await pool.query(
      `SELECT id, status
       FROM enrollments
       WHERE student_id = $1 AND course_id = $2`,
      [studentId, courseId]
    )

    let enrollment

    if (enrollmentResult.rows.length > 0) {
      enrollment = enrollmentResult.rows[0]

      if (enrollment.status === 'active' ||
          enrollment.status === 'completed') {
        return res.status(409).json({
          success: false,
          message: 'You already have access to this course.',
        })
      }

      if (enrollment.status === 'cancelled') {
        const updated = await pool.query(
          `UPDATE enrollments
           SET status = 'pending'
           WHERE id = $1
           RETURNING id, status`,
          [enrollment.id]
        )

        enrollment = updated.rows[0]
      }
    } else {
      enrollmentResult = await pool.query(
        `INSERT INTO enrollments
         (student_id, course_id, status)
         VALUES ($1, $2, 'pending')
         ON CONFLICT (student_id, course_id) DO NOTHING
         RETURNING id, status`,
        [studentId, courseId]
      )

      if (enrollmentResult.rows.length === 0) {
        return res.status(409).json({
          success: false,
          message: 'An enrollment already exists. Please try again.',
        })
      }

      enrollment = enrollmentResult.rows[0]
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount,
      currency: course.currency || 'INR',
      receipt: `enrollment_${enrollment.id}_${Date.now()}`,
    })

    // Save payment information
    const paymentResult = await pool.query(
      `INSERT INTO payments
       (enrollment_id, amount, currency, payment_gateway,
        gateway_order_id, status)
       VALUES ($1, $2, $3, 'razorpay', $4, 'pending')
       RETURNING id, enrollment_id, amount, currency,
                 gateway_order_id, status`,
      [
        enrollment.id,
        course.price,
        course.currency || 'INR',
        order.id,
      ]
    )

    return res.status(201).json({
      success: true,
      message: 'Payment order created successfully.',
      payment: paymentResult.rows[0],
      razorpayOrder: order,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    })

  } catch (error) {
    console.error('Create payment order error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to create payment order.',
    })
  }
}


// VERIFY RAZORPAY PAYMENT
export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body

    const studentId = req.user.userId

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification details are required.',
      })
    }

    // Find the payment belonging to this student
    const paymentResult = await pool.query(
      `SELECT p.id, p.enrollment_id, p.status
       FROM payments p
       JOIN enrollments e ON e.id = p.enrollment_id
       WHERE p.gateway_order_id = $1
       AND e.student_id = $2`,
      [razorpay_order_id, studentId]
    )

    if (paymentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Payment order not found.',
      })
    }

    const payment = paymentResult.rows[0]

    if (payment.status === 'successful') {
      return res.status(409).json({
        success: false,
        message: 'This payment has already been verified.',
      })
    }

    // Generate the expected Razorpay signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    const signatureBuffer = Buffer.from(
      expectedSignature,
      'hex'
    )

    const receivedSignatureBuffer = Buffer.from(
      razorpay_signature,
      'hex'
    )

    if (
      signatureBuffer.length !== receivedSignatureBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        receivedSignatureBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature.',
      })
    }

    // Confirm the payment with Razorpay itself
    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    )

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.status !== 'captured'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment has not been successfully captured.',
      })
    }

    // Activate enrollment only after successful verification
    await pool.query('BEGIN')

    try {
      await pool.query(
        `UPDATE payments
         SET status = 'successful',
             gateway_payment_id = $1
         WHERE id = $2`,
        [razorpay_payment_id, payment.id]
      )

      await pool.query(
        `UPDATE enrollments
         SET status = 'active'
         WHERE id = $1`,
        [payment.enrollment_id]
      )

      await pool.query('COMMIT')

    } catch (error) {
      await pool.query('ROLLBACK')
      throw error
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified. Course enrollment activated.',
    })

  } catch (error) {
    console.error('Payment verification error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify payment.',
    })
  }
}
