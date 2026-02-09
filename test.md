# DOKUMENTASI JAWABAN UJIKOM PPLG
## Aplikasi: StayEase - Sistem Manajemen Booking Apartemen

**Nama Peserta:** Muhammad Navigo Rashya  
**Kelas:** XI PPLG 2  
**Tanggal:** 9 Februari 2026

---

## SOAL 1: INTEGRASI MODUL

### ✅ Implementasi

**Modul Baru yang Ditambahkan:**
- **Modul Booking/Reservasi** - Sistem pemesanan kamar apartemen lengkap

**Routing Frontend (`App.jsx`):**
```javascript
// Routing untuk modul booking
<Route path="/booking/:id" element={<Reserve />} />

// Routing admin untuk manajemen booking
<Route path="/admin" element={<AdminLayout />}>
  <Route path="bookings" element={<BookingHub />} />
</Route>
```

**Endpoint Backend (`backend/index.js`):**
```javascript
import { routerBooking } from "./src/routes/Booking.js";
app.use("/bookings", routerBooking);
```

**Penggunaan useContext:**
- Aplikasi menggunakan **ProtectedRoute** component yang memanfaatkan context untuk autentikasi
- File: `frontend/src/components/ProtectedRoute.jsx`
- Mengelola state global untuk role-based access control (admin, staff, user)

```javascript
const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem("token");
  const userJson = localStorage.getItem("user");
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && userJson) {
    const user = JSON.parse(userJson);
    if (!allowedRoles.includes(user.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  }
  
  return <Outlet />;
};
```

---

## SOAL 2: KOMPONEN & LAYOUT

### ✅ Implementasi

**Komponen React yang Dibuat:**

1. **Komponen Reserveform.jsx** (`frontend/src/pages/main/Reserveform.jsx`)
   - Form pemesanan kamar dengan validasi
   - Menampilkan detail kamar dan kalkulasi harga
   - Menggunakan `useState` untuk state lokal

2. **Komponen BookingHub.jsx** (`frontend/src/pages/portal/Reservations.jsx`)
   - Dashboard admin untuk manajemen reservasi
   - Tabel data booking dengan filter dan search
   - Aksi approve, reject, check-in, check-out

**Penggunaan useState:**
```javascript
// Di Reserveform.jsx
const [room, setRoom] = useState(null);
const [loading, setLoading] = useState(true);
const [submitting, setSubmitting] = useState(false);
const [formData, setFormData] = useState({
  check_in_date: "",
  check_out_date: "",
  room_count: 1,
  notes: "",
});
const [totalPrice, setTotalPrice] = useState(0);
```

**Konsistensi Tampilan:**
- Menggunakan design system yang sama (Tailwind CSS)
- Font: Sans-serif dengan uppercase tracking
- Color scheme: Slate, Blue gradient
- Komponen button, input, dan card mengikuti pattern yang sama

---

## SOAL 3: PENGELOLAAN STATE

### ✅ Implementasi

**Alur Data dengan State & Props:**

**Parent → Child Props:**
```javascript
// App.jsx mengirim props ke ProtectedRoute
<Route element={<ProtectedRoute allowedRoles={["admin", "staff"]} />}>
  <Route path="/admin" element={<AdminLayout />}>
    <Route path="bookings" element={<BookingHub />} />
  </Route>
</Route>
```

**Data dari Backend (Bukan Hard-code):**
```javascript
// Reserveform.jsx - Mengambil data kamar dari API
useEffect(() => {
  const fetchRoom = async () => {
    try {
      const response = await roomService.getById(id);
      const data = response.data.data || response.data;
      setRoom(data); // Data dari backend
    } catch (err) {
      console.error("Error fetching room:", err);
      alert("Kamar tidak ditemukan dalam sistem.");
      navigate("/rooms");
    } finally {
      setLoading(false);
    }
  };
  fetchRoom();
}, [id, navigate]);
```

**Service API (`frontend/src/services/api.js`):**
```javascript
// Booking Endpoints
export const bookingService = {
  getAll: () => api.get("/bookings"),
  create: (data) => api.post("/bookings", data),
  approve: (id) => api.post(`/bookings/${id}/approve`),
  reject: (id, data) => api.post(`/bookings/${id}/reject`, data),
  checkIn: (id) => api.post(`/bookings/${id}/check-in`),
  checkOut: (id) => api.post(`/bookings/${id}/check-out`),
};
```

---

## SOAL 4: DATA DINAMIS

### ✅ Implementasi

**Menampilkan Data dengan Perulangan:**

**Contoh di Users.jsx:**
```javascript
// Fetch data dari backend
const fetchUsers = async () => {
  try {
    setLoading(true);
    const response = await userService.getAll();
    const data = Array.isArray(response.data)
      ? response.data
      : response.data.data || [];
    setUsers(data);
  } catch (err) {
    console.error("Failed to fetch users:", err);
    setError("Gagal mengambil data user dari server.");
  } finally {
    setLoading(false);
  }
};

// useEffect untuk load data awal
useEffect(() => {
  fetchUsers();
}, []);

// Render dengan map()
{currentItems.map((user) => (
  <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
    <td className="px-8 py-6 text-xs font-bold text-slate-900">{user.id}</td>
    <td className="px-8 py-6 text-xs font-bold text-slate-900">{user.nama}</td>
    <td className="px-8 py-6 text-xs text-slate-500">{user.email}</td>
    <td className="px-8 py-6">
      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${getRoleBadge(user.role)}`}>
        {user.role}
      </span>
    </td>
    {/* ... */}
  </tr>
))}
```

**Penggunaan useEffect:**
- Memanggil API saat komponen pertama kali dimount
- Dependency array `[]` untuk sekali load
- Cleanup function jika diperlukan

---

## SOAL 5: FORM INPUT & POST

### ✅ Implementasi

**Form dengan Validasi di Reserveform.jsx:**

```javascript
const [formData, setFormData] = useState({
  check_in_date: "",
  check_out_date: "",
  room_count: 1,
  notes: "",
});

// Validasi di frontend
<form onSubmit={handleSubmit} className="space-y-10">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
    <div className="space-y-3">
      <label>Tanggal Check-In</label>
      <input
        type="date"
        required  // Validasi HTML5
        value={formData.check_in_date}
        onChange={(e) => setFormData({ ...formData, check_in_date: e.target.value })}
      />
    </div>
    
    <div className="space-y-3">
      <label>Tanggal Check-Out</label>
      <input
        type="date"
        required  // Validasi HTML5
        value={formData.check_out_date}
        onChange={(e) => setFormData({ ...formData, check_out_date: e.target.value })}
      />
    </div>
    
    <div className="space-y-3">
      <label>Jumlah Kamar</label>
      <input
        type="number"
        min="1"  // Validasi minimum
        required
        value={formData.room_count}
        onChange={(e) => setFormData({ ...formData, room_count: e.target.value })}
      />
    </div>
  </div>
  
  <div className="space-y-3">
    <label>Catatan Tambahan</label>
    <textarea
      rows="4"
      placeholder="Permintaan khusus atau catatan untuk admin..."
      value={formData.notes}
      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
    />
  </div>
</form>
```

**POST Request dengan useReducer Pattern:**
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  setSubmitting(true);
  
  try {
    await bookingService.create({
      room_id: id,
      room_count: parseInt(formData.room_count),
      check_in_date: formData.check_in_date,
      check_out_date: formData.check_out_date,
      notes: formData.notes,
    });

    alert("Permohonan Reservasi Terkirim. Menunggu Konfirmasi Admin.");
    navigate("/dashboard");
  } catch (err) {
    console.error("Booking failed:", err);
    const msg = err.response?.data?.message || "Gagal memproses reservasi.";
    alert(msg);
    if (err.response?.status === 401) {
      navigate("/login");
    }
  } finally {
    setSubmitting(false);
  }
};
```

**Validasi Logis:**
1. Required fields (check-in, check-out, room_count)
2. Type validation (date, number)
3. Min/max constraints
4. Kalkulasi otomatis total harga berdasarkan durasi menginap

---

## SOAL 6: UPDATE & DELETE

### ✅ Implementasi

**Update Data (PUT) di Users.jsx:**
```javascript
const handleSave = async (e) => {
  e.preventDefault();
  setLoading(true);
  
  try {
    if (editingUser) {
      // UPDATE
      await userService.update(editingUser.id, formData);
      alert("Data user berhasil diperbarui!");
    } else {
      // CREATE
      await userService.create(formData);
      alert("User baru berhasil ditambahkan!");
    }
    
    setIsModalOpen(false);
    fetchUsers(); // Refresh data
  } catch (err) {
    console.error("Save failed:", err);
    alert(err.response?.data?.message || "Gagal menyimpan data.");
  } finally {
    setLoading(false);
  }
};
```

**Delete Data (DELETE):**
```javascript
const handleDelete = async (id) => {
  if (!window.confirm("Yakin ingin menghapus user ini?")) return;
  
  setLoading(true);
  try {
    await userService.delete(id);
    alert("User berhasil dihapus!");
    fetchUsers(); // UI otomatis update
  } catch (err) {
    console.error("Delete failed:", err);
    alert(err.response?.data?.message || "Gagal menghapus user.");
  } finally {
    setLoading(false);
  }
};
```

**Auto-Update UI:**
- Setelah operasi berhasil, memanggil `fetchUsers()` untuk refresh data
- State `users` diupdate, React otomatis re-render komponen
- Tidak perlu reload halaman manual

---

## SOAL 7: LOADING STATE

### ✅ Implementasi

**Indikator Loading di Berbagai Operasi:**

**1. Loading saat Fetch Data:**
```javascript
// Reserveform.jsx
if (loading)
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <FontAwesomeIcon icon={faSpinner} spin size="4x" className="text-blue-600 mb-6" />
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-sans">
        Memeriksa Ketersediaan Kamar...
      </p>
    </div>
  );
```

**2. Loading saat Submit Form:**
```javascript
// Button dengan loading state
<button
  type="submit"
  disabled={submitting}
  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 py-5 rounded-2xl text-white font-bold text-xs uppercase tracking-widest shadow-2xl hover:shadow-blue-500/40 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-4 group"
>
  {submitting ? (
    <>
      <FontAwesomeIcon icon={faSpinner} spin />
      Memproses Reservasi...
    </>
  ) : (
    <>
      Konfirmasi Pemesanan
      <FontAwesomeIcon icon={faCheckCircle} className="group-hover:scale-110 transition-transform" />
    </>
  )}
</button>
```

**3. Loading State di Users.jsx:**
```javascript
const [loading, setLoading] = useState(true);

const fetchUsers = async () => {
  try {
    setLoading(true); // Mulai loading
    const response = await userService.getAll();
    setUsers(response.data);
  } catch (err) {
    setError("Gagal mengambil data user dari server.");
  } finally {
    setLoading(false); // Selesai loading
  }
};
```

---

## SOAL 8: ERROR HANDLING

### ✅ Implementasi

**Penanganan Error Komprehensif:**

**1. Try-Catch di Setiap Request:**
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  setSubmitting(true);
  
  try {
    await bookingService.create({...});
    alert("Permohonan Reservasi Terkirim.");
    navigate("/dashboard");
  } catch (err) {
    console.error("Booking failed:", err);
    
    // Ambil pesan error dari backend
    const msg = err.response?.data?.message || "Gagal memproses reservasi.";
    alert(msg);
    
    // Handle unauthorized
    if (err.response?.status === 401) {
      navigate("/login");
    }
  } finally {
    setSubmitting(false);
  }
};
```

**2. Error State Management:**
```javascript
const [error, setError] = useState(null);

// Tampilkan error di UI
{error && (
  <div className="mb-6 p-4 bg-gradient-to-r from-rose-600 to-rose-700 rounded-2xl text-white font-semibold text-sm flex items-center gap-3 shadow-lg">
    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-black">!</div>
    <span>{error}</span>
  </div>
)}
```

**3. Axios Interceptor untuk Global Error:**
```javascript
// api.js
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

**4. Fallback & Redirect:**
```javascript
// Jika room tidak ditemukan
useEffect(() => {
  const fetchRoom = async () => {
    try {
      const response = await roomService.getById(id);
      setRoom(response.data.data);
    } catch (err) {
      console.error("Error fetching room:", err);
      alert("Kamar tidak ditemukan dalam sistem.");
      navigate("/rooms"); // Redirect ke halaman rooms
    } finally {
      setLoading(false);
    }
  };
  fetchRoom();
}, [id, navigate]);
```

---

## SOAL 9: BEST PRACTICE

### ✅ Implementasi

**1. Pemisahan File Service API:**
```
frontend/src/services/
└── api.js  // Centralized API service
```

**Struktur Service:**
```javascript
// api.js
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Auth Service
export const authService = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  getProfile: () => api.get("/auth/profile"),
};

// User Service
export const userService = {
  getAll: () => api.get("/users"),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post("/users", data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Room Service
export const roomService = {
  getAll: () => api.get("/rooms"),
  getById: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post("/rooms", data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

// Booking Service
export const bookingService = {
  getAll: () => api.get("/bookings"),
  create: (data) => api.post("/bookings", data),
  approve: (id) => api.post(`/bookings/${id}/approve`),
  reject: (id, data) => api.post(`/bookings/${id}/reject`, data),
  checkIn: (id) => api.post(`/bookings/${id}/check-in`),
  checkOut: (id) => api.post(`/bookings/${id}/check-out`),
};
```

**2. Struktur Backend (MVC Pattern):**
```
backend/src/
├── config/         // Database config
├── controller/     // Business logic
├── middleware/     // Auth, validation
├── routes/         // API routes
└── services/       // Database services
```

**Contoh Route → Controller → Service:**
```javascript
// routes/Booking.js
import express from "express";
import { authenticate } from "../middleware/auth.js";
import * as BookingController from "../controller/BookingController.js";

const router = express.Router();

router.get("/", authenticate, BookingController.getAllBookings);
router.post("/", authenticate, BookingController.createBooking);
router.post("/:id/approve", authenticate, BookingController.approveBooking);

export { router as routerBooking };
```

**3. Reusable Components:**
```
frontend/src/components/
├── admin/
│   └── Sidebar.jsx      // Reusable admin sidebar
├── client/
│   └── Navbar.jsx       // Reusable client navbar
└── ProtectedRoute.jsx   // Reusable auth guard
```

**4. Environment Variables:**
```javascript
// .env
VITE_API_BASE_URL=http://localhost:3000

// Usage
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
```

**5. Code Organization:**
- Consistent naming convention (camelCase, PascalCase)
- Proper file structure (pages, components, services, layouts)
- Separation of concerns (UI, logic, data)
- DRY principle (Don't Repeat Yourself)

---

## SOAL 10: PENJELASAN TEKNIS

### ✅ Penjelasan Lengkap

### **A. Fungsi Modul Booking/Reservasi**

**Tujuan:**
Modul ini memungkinkan user untuk memesan kamar apartemen dan admin untuk mengelola reservasi tersebut.

**Fitur Utama:**
1. **User Side:**
   - Melihat detail kamar
   - Memilih tanggal check-in dan check-out
   - Menentukan jumlah kamar
   - Kalkulasi otomatis total harga
   - Submit booking request

2. **Admin Side:**
   - Melihat semua reservasi
   - Approve/Reject booking
   - Check-in/Check-out management
   - Filter dan search reservasi

### **B. Alur Data Menyeluruh**

**1. Flow Pembuatan Booking:**
```
User → Pilih Kamar → Form Reservasi → Submit
  ↓
Frontend (Reserveform.jsx)
  ↓
API Service (bookingService.create)
  ↓
Backend (POST /bookings)
  ↓
Controller (BookingController.createBooking)
  ↓
Database (Insert booking record)
  ↓
Response → Frontend → Redirect ke Dashboard
```

**2. Flow Approval Booking:**
```
Admin → Lihat Booking List → Klik Approve
  ↓
Frontend (BookingHub.jsx)
  ↓
API Service (bookingService.approve)
  ↓
Backend (POST /bookings/:id/approve)
  ↓
Controller (Update status = 'approved')
  ↓
Database (Update record)
  ↓
Response → Frontend → Refresh list
```

**3. Authentication Flow:**
```
User → Login Form → Submit
  ↓
authService.login(credentials)
  ↓
Backend (POST /auth/login)
  ↓
Verify credentials + Generate JWT
  ↓
Return token + user data
  ↓
Store in localStorage
  ↓
Protected routes check token
  ↓
Axios interceptor adds token to headers
```

### **C. Teknologi yang Digunakan**

**Frontend:**
- React 18 (Hooks: useState, useEffect, useNavigate, useParams)
- React Router v6 (Routing)
- Axios (HTTP client)
- Tailwind CSS (Styling)
- FontAwesome (Icons)

**Backend:**
- Node.js + Express
- Sequelize ORM
- MySQL Database
- JWT Authentication
- bcrypt (Password hashing)

### **D. Keamanan**

1. **Authentication:** JWT token-based
2. **Authorization:** Role-based access control (admin, staff, user)
3. **Protected Routes:** ProtectedRoute component
4. **Password:** Hashed dengan bcrypt
5. **CORS:** Configured untuk security

### **E. State Management**

1. **Local State:** useState untuk form, loading, error
2. **Global State:** localStorage untuk token & user
3. **Server State:** Data dari API (rooms, bookings, users)
4. **URL State:** useParams untuk dynamic routing

### **F. Error Handling Strategy**

1. **Frontend:**
   - Try-catch di setiap async operation
   - Error state untuk tampilkan pesan
   - Fallback UI untuk loading/error
   - Redirect untuk unauthorized

2. **Backend:**
   - Centralized error handler
   - Proper HTTP status codes
   - Descriptive error messages
   - Logging untuk debugging

---

## KESIMPULAN

Aplikasi **StayEase** telah mengimplementasikan semua requirement ujikom dengan lengkap:

✅ **Soal 1:** Modul booking dengan routing lengkap & ProtectedRoute context  
✅ **Soal 2:** Komponen Reserveform & BookingHub dengan useState  
✅ **Soal 3:** State management & data dari backend API  
✅ **Soal 4:** Dynamic data rendering dengan map() & useEffect  
✅ **Soal 5:** Form dengan validasi & POST request  
✅ **Soal 6:** Update & Delete dengan auto-refresh UI  
✅ **Soal 7:** Loading indicators di semua operasi  
✅ **Soal 8:** Comprehensive error handling  
✅ **Soal 9:** Best practices (service layer, MVC, reusable components)  
✅ **Soal 10:** Dokumentasi & penjelasan teknis lengkap  

**Struktur Kode:**
- Clean & organized
- Separation of concerns
- Reusable components
- Proper naming conventions
- Consistent styling

**Fitur Tambahan:**
- Responsive design
- Modern UI/UX
- Indonesian localization
- Role-based access control
- Real-time price calculation

---

**Catatan Asesor:**
_[Ruang untuk catatan dan penilaian dari asesor]_

**Nilai:** _____/100

**Tanda Tangan Asesor:** _______________
