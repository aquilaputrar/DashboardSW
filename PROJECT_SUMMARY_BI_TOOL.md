# 📊 Project Summary: Custom BI Dashboard Tool
> *"Tableau-like features + Looker-like performance"*

---

## 🎯 Visi Project

Membangun aplikasi **Business Intelligence (BI) Dashboard** sendiri yang menggabungkan:
- **Kekayaan fitur visualisasi Tableau** — chart types yang beragam, dashboard interaktif
- **Performa & kecepatan Looker** — web-native, ringan, bisa diakses orang lain tanpa lag

### Masalah yang Ingin Diselesaikan
| Masalah | Solusi |
|---------|--------|
| Tableau Server ngelag saat dibuka banyak orang | Render chart di client-side (browser), backend hanya kirim data |
| Tableau butuh software berat | Web app, cukup buka browser |
| Mahal (lisensi Tableau/Looker) | Build sendiri, gratis, full kontrol |

---

## 🛠️ Tech Stack

| Layer | Teknologi | Fungsi |
|-------|-----------|--------|
| **Backend** | Python (FastAPI) | API server, data processing, koneksi data source |
| **Frontend** | JavaScript + HTML/CSS | UI dashboard di browser |
| **Charting Library** | Apache ECharts | Render chart yang performant & interaktif |
| **Real-time** | WebSocket | Push data update otomatis ke browser tanpa refresh |
| **Data Processing** | Pandas, NumPy | Olah & aggregate data di backend |

---

## 🔌 Data Source (Koneksi)

| Sumber Data | Library/Method | Keterangan |
|-------------|---------------|-------------|
| **Google Sheets** | `gspread` + Google API | Real-time sync dari spreadsheet |
| **Microsoft SQL Server** | `pyodbc` | Koneksi langsung ke database SQL Server |
| **CSV Upload** | Pandas `read_csv` | Upload file CSV manual |

---

## 🔄 Arsitektur & Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                     DATA SOURCES                         │
│  📊 Google Sheets  │  🗄️ SQL Server  │  📁 CSV Upload   │
└────────┬───────────┴────────┬────────┴────────┬─────────┘
         │                    │                  │
         ▼                    ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│              PYTHON BACKEND (FastAPI)                     │
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Data Connectors│  │ Data Engine  │  │ WebSocket     │  │
│  │ (gspread,     │→│ (Pandas,     │→│ Server        │  │
│  │  pyodbc)      │  │  NumPy)      │  │ (Real-time)   │  │
│  └──────────────┘  └──────────────┘  └───────┬───────┘  │
│                                                │          │
│  ┌──────────────┐  ┌──────────────┐           │          │
│  │ REST API     │  │ Auth/Sharing │           │          │
│  │ Endpoints    │  │ Manager      │           │          │
│  └──────┬───────┘  └──────────────┘           │          │
└─────────┼─────────────────────────────────────┼──────────┘
          │                                      │
          ▼                                      ▼
┌─────────────────────────────────────────────────────────┐
│              BROWSER (Frontend)                           │
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Dashboard    │  │ Chart Engine │  │ Filter &      │  │
│  │ Layout       │  │ (ECharts)    │  │ Interaction   │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
│                                                           │
│  → Ringan, cepat, bisa dibuka siapa saja via URL         │
└─────────────────────────────────────────────────────────┘
```

---

## ⚡ Real-time Data Flow

```
1. Backend polling data source setiap X detik (configurable)
2. Jika ada perubahan data → push update via WebSocket
3. Frontend menerima data baru → chart auto-update tanpa refresh
4. User tidak perlu klik apapun — dashboard selalu up-to-date
```

---

## 🚀 Fitur yang Direncanakan

### Core Features
- [ ] Koneksi ke Google Sheets (real-time)
- [ ] Koneksi ke Microsoft SQL Server
- [ ] Upload CSV
- [ ] Multiple chart types (Bar, Line, Pie, Scatter, dll)
- [ ] KPI Cards (angka summary)
- [ ] Dashboard layout (multiple chart dalam 1 halaman)
- [ ] Filter & interaksi antar chart
- [ ] Real-time data update via WebSocket

### Sharing & Access
- [ ] Bisa dibuka orang lain via URL (tanpa install apapun)
- [ ] Performant — tidak lag walau banyak user
- [ ] Sharable dashboard link

### Nice-to-Have (Future)
- [ ] Drag & drop dashboard builder
- [ ] Custom theme/branding
- [ ] Export dashboard ke PDF/PNG
- [ ] User authentication & permission
- [ ] Drill-down & cross-filtering
- [ ] Calculated fields / custom metrics

---

## 📝 Status: MENUNGGU INPUT

### Yang Masih Dibutuhkan dari Owner:
1. **📋 Data konkret** — Data apa yang akan divisualisasikan?
2. **📐 Layout dashboard** — Berapa chart, posisi, ukuran?
3. **📊 Jenis chart** — Chart apa saja yang dibutuhkan?
4. **🔄 Flowchart detail** — Alur kerja user dari buka app sampai lihat dashboard
5. **🎯 MVP scope** — Fitur mana yang harus jadi duluan untuk versi 1?
6. **🎨 Desain/Branding** — Warna, tema, styling preference?

---

*Dibuat: 19 Maret 2026*
*Project Owner: [Nama kamu]*
