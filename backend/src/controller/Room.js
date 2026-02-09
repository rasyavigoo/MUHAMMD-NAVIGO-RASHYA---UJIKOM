import {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../services/Room.js";

// GET /rooms - List all rooms
const GetAllRooms = async (req, res) => {
  try {
    const rooms = await getAllRooms();

    return res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /rooms/:id - Get room by ID
const GetRoom = async (req, res) => {
  try {
    const room = await getRoomById(req.params.id);

    return res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /rooms - Create room
const CreateRoom = async (req, res) => {
  try {
    const {
      type_name,
      description,
      price_per_night,
      bed_type,
      has_ac,
      has_fan,
      image_url,
      total_rooms,
    } = req.body;

    if (!type_name || !price_per_night) {
      return res.status(400).json({
        success: false,
        message: "Nama tipe kamar dan harga per malam harus diisi",
      });
    }

    const room = await createRoom(
      {
        type_name,
        description,
        price_per_night,
        bed_type,
        has_ac,
        has_fan,
        image_url,
        total_rooms,
      },
      req.user.id,
    );

    return res.status(201).json({
      success: true,
      message: "Kamar berhasil dibuat",
      data: room,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// PUT /rooms/:id - Update room
const UpdateRoom = async (req, res) => {
  try {
    const room = await updateRoom(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Kamar berhasil diupdate",
      data: room,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE /rooms/:id - Delete room
const DeleteRoom = async (req, res) => {
  try {
    await deleteRoom(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Kamar berhasil dihapus",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export { GetAllRooms, GetRoom, CreateRoom, UpdateRoom, DeleteRoom };
