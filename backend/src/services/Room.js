import db from "../config/db.js";

// Get all rooms
const getAllRooms = async () => {
  const [rooms] = await db.query(`
        SELECT r.*, u.nama as creator_name 
        FROM rooms r 
        LEFT JOIN users u ON r.created_by = u.id 
        ORDER BY r.id DESC
    `);
  return rooms;
};

// Get room by ID
const getRoomById = async (id) => {
  const [rooms] = await db.query(
    `
        SELECT r.*, u.nama as creator_name 
        FROM rooms r 
        LEFT JOIN users u ON r.created_by = u.id 
        WHERE r.id = ?
    `,
    [id],
  );

  if (rooms.length === 0) {
    throw new Error("Kamar tidak ditemukan");
  }

  return rooms[0];
};

// Create room
const createRoom = async (roomData, createdBy) => {
  const {
    type_name,
    description,
    price_per_night,
    bed_type,
    has_ac,
    has_fan,
    image_url,
    total_rooms = 0,
  } = roomData;

  const [result] = await db.query(
    "INSERT INTO rooms (type_name, description, price_per_night, bed_type, has_ac, has_fan, image_url, total_rooms, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      type_name,
      description,
      price_per_night,
      bed_type,
      has_ac,
      has_fan,
      image_url,
      total_rooms,
      createdBy,
    ],
  );

  return {
    id: result.insertId,
    type_name,
    description,
    price_per_night,
    bed_type,
    has_ac,
    has_fan,
    image_url,
    total_rooms,
    created_by: createdBy,
  };
};

// Update room
const updateRoom = async (id, roomData) => {
  // Check if room exists
  const [existingRooms] = await db.query("SELECT id FROM rooms WHERE id = ?", [
    id,
  ]);

  if (existingRooms.length === 0) {
    throw new Error("Kamar tidak ditemukan");
  }

  // Build update query dynamically
  const updates = [];
  const values = [];

  const fields = [
    "type_name",
    "description",
    "price_per_night",
    "bed_type",
    "has_ac",
    "has_fan",
    "image_url",
    "total_rooms",
  ];

  fields.forEach((field) => {
    if (roomData[field] !== undefined) {
      updates.push(`${field} = ?`);
      values.push(roomData[field]);
    }
  });

  if (updates.length === 0) {
    throw new Error("Tidak ada data yang diupdate");
  }

  values.push(id);

  await db.query(`UPDATE rooms SET ${updates.join(", ")} WHERE id = ?`, values);

  return await getRoomById(id);
};

// Delete room
const deleteRoom = async (id) => {
  // Check if room exists
  const [existingRooms] = await db.query("SELECT id FROM rooms WHERE id = ?", [
    id,
  ]);

  if (existingRooms.length === 0) {
    throw new Error("Kamar tidak ditemukan");
  }

  await db.query("DELETE FROM rooms WHERE id = ?", [id]);

  return { id };
};

export { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom };
