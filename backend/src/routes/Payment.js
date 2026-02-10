import express from "express";
const router = express.Router();
// Pastikan path ke db.js sudah benar (biasanya di folder src/config/ atau src/utils/)
import db from "../config/db.js"; 

// 1. GET: Ambil semua riwayat pembayaran (Soal 4)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM payments ORDER BY created_at DESC");
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. POST: Tambah data pembayaran baru (Soal 5)
router.post("/", async (req, res) => {
  const { booking_id, nama_penyewa, total_bayar } = req.body;
  const sql = "INSERT INTO payments (booking_id, nama_penyewa, total_bayar, status) VALUES (?, ?, ?, 'Pending')";
  
  try {
    const [result] = await db.query(sql, [booking_id, nama_penyewa, total_bayar]);
    res.status(201).json({ 
      success: true, 
      message: "Data pembayaran berhasil masuk ke database!", 
      id: result.insertId 
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal simpan data ke database" });
  }
});

// 3. PUT: Konfirmasi Pembayaran (Soal 6)
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const sql = "UPDATE payments SET status = 'Sukses' WHERE id = ?";
  
  try {
    await db.query(sql, [id]);
    res.json({ success: true, message: "Status pembayaran berhasil diupdate!" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal update status" });
  }
});

// 4. DELETE: Hapus riwayat (Soal 6)
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM payments WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Data pembayaran berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal hapus data" });
  }
});

export { router as routerPayment };