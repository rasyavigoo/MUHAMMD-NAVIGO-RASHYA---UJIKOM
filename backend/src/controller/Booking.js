import {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  approveBooking,
  rejectBooking,
  checkIn,
  checkOut,
} from "../services/Booking.js";

// GET /bookings - List all bookings
const GetAllBookings = async (req, res) => {
  try {
    const bookings = await getAllBookings(req.user.id, req.user.role);

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /bookings/:id - Get booking by ID
const GetBooking = async (req, res) => {
  try {
    const booking = await getBookingById(req.params.id);

    // Users can only see their own bookings
    if (req.user.role === "user" && booking.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Anda tidak memiliki akses untuk booking ini",
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /bookings - Create booking
const CreateBooking = async (req, res) => {
  try {
    const { room_id, room_count, check_in_date, check_out_date, notes } =
      req.body;

    if (!room_id || !check_in_date || !check_out_date) {
      return res.status(400).json({
        success: false,
        message: "Room ID, Check-in date, dan Check-out date harus diisi",
      });
    }

    const booking = await createBooking(
      { room_id, room_count, check_in_date, check_out_date, notes },
      req.user.id,
    );

    return res.status(201).json({
      success: true,
      message: "Booking berhasil dibuat, menunggu konfirmasi",
      data: booking,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// PUT /bookings/:id - Update booking
const UpdateBooking = async (req, res) => {
  try {
    const booking = await updateBooking(
      req.params.id,
      req.body,
      req.user.id,
      req.user.role,
    );

    return res.status(200).json({
      success: true,
      message: "Booking berhasil diupdate",
      data: booking,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE /bookings/:id - Delete booking
const DeleteBooking = async (req, res) => {
  try {
    await deleteBooking(req.params.id, req.user.id, req.user.role);

    return res.status(200).json({
      success: true,
      message: "Booking berhasil dihapus",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /bookings/:id/approve - Approve booking
const ApproveBooking = async (req, res) => {
  try {
    const booking = await approveBooking(req.params.id, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Booking berhasil disetujui/dikonfirmasi",
      data: booking,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /bookings/:id/reject - Reject booking
const RejectBooking = async (req, res) => {
  try {
    const { notes } = req.body;
    const booking = await rejectBooking(req.params.id, req.user.id, notes);

    return res.status(200).json({
      success: true,
      message: "Booking ditolak",
      data: booking,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /bookings/:id/check-in
const CheckIn = async (req, res) => {
  try {
    const booking = await checkIn(req.params.id, req.user.id);
    return res.status(200).json({
      success: true,
      message: "Check-in berhasil",
      data: booking,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /bookings/:id/check-out
const CheckOut = async (req, res) => {
  try {
    const booking = await checkOut(req.params.id, req.user.id);
    return res.status(200).json({
      success: true,
      message: "Check-out berhasil",
      data: booking,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  GetAllBookings,
  GetBooking,
  CreateBooking,
  UpdateBooking,
  DeleteBooking,
  ApproveBooking,
  RejectBooking,
  CheckIn,
  CheckOut,
};
