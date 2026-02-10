const express = require('express');
const router = express.Router();
const db = require('../config/database'); // Sesuaikan path koneksi DB kamu

// --- SOAL 5: POST (Tambah Data Pembayaran Baru) ---
router.post('/bayar', async (req, res) => {
    const { booking_id, nama_penyewa, total_bayar } = req.body;
    const sql = "INSERT INTO payments (booking_id, nama_penyewa, total_bayar, status) VALUES (?, ?, ?, 'Pending')";
    
    db.query(sql, [booking_id, nama_penyewa, total_bayar], (err, result) => {
        if (err) return res.status(500).json({ message: "Gagal simpan ke DB" }); // SOAL 8
        res.status(201).json({ message: "Transaksi Berhasil Dibuat!", id: result.insertId });
    });
});

// --- SOAL 6: PUT (Update Status jadi Sukses / Simulasi Bayar) ---
router.put('/konfirmasi/:id', (req, res) => {
    const { id } = req.params;
    const sql = "UPDATE payments SET status = 'Sukses' WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ message: "Gagal Update" });
        res.json({ message: "Pembayaran Berhasil Dikonfirmasi!" });
    });
});

module.exports = router;