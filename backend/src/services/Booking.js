import db from "../config/db.js";

// Get all bookings (filtered by role)
const getAllBookings = async (userId, role) => {
  let query = `
        SELECT b.*, 
               u.nama as user_name, u.email as user_email,
               r.type_name as room_type, r.image_url,
               a.nama as approved_by_name
        FROM bookings b
        LEFT JOIN users u ON b.user_id = u.id
        LEFT JOIN rooms r ON b.room_id = r.id
        LEFT JOIN users a ON b.approved_by = a.id
    `;

  const params = [];

  // Users can only see their own bookings
  if (role === "user") {
    query += " WHERE b.user_id = ?";
    params.push(userId);
  }

  query += " ORDER BY b.id DESC";

  const [bookings] = await db.query(query, params);
  return bookings;
};

// Get booking by ID
const getBookingById = async (id) => {
  const [bookings] = await db.query(
    `
        SELECT b.*, 
               u.nama as user_name, u.email as user_email,
               r.type_name as room_type, r.image_url, r.price_per_night,
               a.nama as approved_by_name
        FROM bookings b
        LEFT JOIN users u ON b.user_id = u.id
        LEFT JOIN rooms r ON b.room_id = r.id
        LEFT JOIN users a ON b.approved_by = a.id
        WHERE b.id = ?
    `,
    [id],
  );

  if (bookings.length === 0) {
    throw new Error("Booking tidak ditemukan");
  }

  return bookings[0];
};

// Create booking
const createBooking = async (bookingData, userId) => {
  const {
    room_id,
    room_count = 1,
    check_in_date,
    check_out_date,
    notes,
  } = bookingData;

  // Validate dates
  const start = new Date(check_in_date);
  const end = new Date(check_out_date);
  const diffTime = Math.abs(end - start);
  const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (durationDays <= 0) {
    throw new Error("Durasi menginap minimal 1 malam");
  }

  // Check if room exists and has enough stock (availability)
  const [rooms] = await db.query(
    "SELECT id, total_rooms, price_per_night FROM rooms WHERE id = ?",
    [room_id],
  );

  if (rooms.length === 0) {
    throw new Error("Kamar tidak ditemukan");
  }

  const room = rooms[0];

  if (room.total_rooms < room_count) {
    throw new Error(
      `Kamar tidak tersedia. Sisa: ${room.total_rooms}`,
    );
  }

  // Calculate total price
  const total_price = room.price_per_night * durationDays * room_count;

  const [result] = await db.query(
    "INSERT INTO bookings (user_id, room_id, room_count, check_in_date, check_out_date, total_price, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      userId,
      room_id,
      room_count,
      check_in_date,
      check_out_date,
      total_price,
      notes,
      "pending",
    ],
  );

  return await getBookingById(result.insertId);
};

// Update booking
const updateBooking = async (id, bookingData, userId, role) => {
  const booking = await getBookingById(id);

  // Only owner can update, and only if status is pending
  if (role === "user" && booking.user_id !== userId) {
    throw new Error("Anda tidak memiliki akses untuk mengubah booking ini");
  }

  if (booking.status !== "pending") {
    throw new Error("Booking tidak dapat diubah karena bukan status pending");
  }

  const { room_count, check_in_date, check_out_date, notes } = bookingData;

  // Recalculate price if dates or count change
  let total_price = booking.total_price;
  let new_room_count = room_count || booking.room_count;
  let new_check_in = check_in_date || booking.check_in_date;
  let new_check_out = check_out_date || booking.check_out_date;

  if (room_count !== undefined || check_in_date !== undefined || check_out_date !== undefined) {
    const start = new Date(new_check_in);
    const end = new Date(new_check_out);
    const diffTime = Math.abs(end - start);
    const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (durationDays <= 0) {
      throw new Error("Durasi menginap minimal 1 malam");
    }

    const [rooms] = await db.query("SELECT price_per_night, total_rooms FROM rooms WHERE id = ?", [booking.room_id]);
    if (new_room_count > rooms[0].total_rooms) {
      throw new Error(`Kamar tidak tersedia. Sisa: ${rooms[0].total_rooms}`);
    }

    total_price = rooms[0].price_per_night * durationDays * new_room_count;
  }


  // Build update query
  const updates = [];
  const values = [];

  if (room_count !== undefined) {
    updates.push("room_count = ?");
    values.push(room_count);
  }
  if (check_in_date !== undefined) {
    updates.push("check_in_date = ?");
    values.push(check_in_date);
  }
  if (check_out_date !== undefined) {
    updates.push("check_out_date = ?");
    values.push(check_out_date);
  }
  updates.push("total_price = ?");
  values.push(total_price);

  if (notes !== undefined) {
    updates.push("notes = ?");
    values.push(notes);
  }

  if (updates.length === 0) {
    throw new Error("Tidak ada data yang diupdate");
  }

  values.push(id);

  await db.query(`UPDATE bookings SET ${updates.join(", ")} WHERE id = ?`, values);

  return await getBookingById(id);
};

// Delete booking (Cancel by user if pending)
const deleteBooking = async (id, userId, role) => {
  const booking = await getBookingById(id);

  // Only owner or admin can delete
  if (role === "user" && booking.user_id !== userId) {
    throw new Error("Anda tidak memiliki akses untuk menghapus booking ini");
  }

  // Can only delete pending bookings
  if (booking.status !== "pending" && role !== "admin") {
    throw new Error("Booking tidak dapat dihapus karena sudah diproses");
  }

  await db.query("DELETE FROM bookings WHERE id = ?", [id]);

  return { id };
};

// Approve booking (Admin/Staff) => Confirmed
const approveBooking = async (id, approverId) => {
  const booking = await getBookingById(id);

  if (booking.status !== "pending") {
    throw new Error("Booking tidak dalam status pending");
  }

  // Check stock again
  const [rooms] = await db.query("SELECT total_rooms FROM rooms WHERE id = ?", [
    booking.room_id,
  ]);
  if (rooms[0].total_rooms < booking.room_count) {
    throw new Error(`Kamar penuh. Tersedia: ${rooms[0].total_rooms}`);
  }

  // Update booking status
  await db.query(
    "UPDATE bookings SET status = ?, approved_by = ?, approved_at = NOW() WHERE id = ?",
    ["confirmed", approverId, id],
  );

  // Reduce stock (Assuming simple inventory management)
  await db.query("UPDATE rooms SET total_rooms = total_rooms - ? WHERE id = ?", [
    booking.room_count,
    booking.room_id,
  ]);

  return await getBookingById(id);
};

// Reject booking (Admin/Staff)
const rejectBooking = async (id, approverId, notes) => {
  const booking = await getBookingById(id);

  if (booking.status !== "pending") {
    throw new Error("Booking tidak dalam status pending");
  }

  await db.query(
    'UPDATE bookings SET status = ?, approved_by = ?, approved_at = NOW(), notes = CONCAT(IFNULL(notes, ""), ?) WHERE id = ?',
    ["rejected", approverId, notes ? `\nRejection: ${notes}` : "", id],
  );

  return await getBookingById(id);
};

// Check In (Admin/Staff or Auto?) - Let's make it manual by admin
const checkIn = async (id, userId) => {
  const booking = await getBookingById(id);
  if (booking.status !== 'confirmed') throw new Error("Booking belum dikonfirmasi");

  await db.query("UPDATE bookings SET status = 'checked_in' WHERE id = ?", [id]);
  return await getBookingById(id);
}

// Check Out (Admin/Staff) - Return room
const checkOut = async (id, userId) => {
  const booking = await getBookingById(id);

  if (booking.status !== "checked_in" && booking.status !== "confirmed") {
    throw new Error("Booking belum check-in/confirmed");
  }

  // Update booking status
  await db.query(
    "UPDATE bookings SET status = 'checked_out' WHERE id = ?",
    [id],
  );

  // Restore stock
  await db.query("UPDATE rooms SET total_rooms = total_rooms + ? WHERE id = ?", [
    booking.room_count,
    booking.room_id,
  ]);

  return await getBookingById(id);
};

export {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  approveBooking,
  rejectBooking,
  checkIn,
  checkOut,
};
