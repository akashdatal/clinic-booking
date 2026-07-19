# AuraClinic - Premium Clinic Booking & Appointment System

A premium, modern Clinic Booking and Appointment System built using the MERN stack (MongoDB, Express, React, Node.js). 

## Features
- **Modern Theme**: Responsive Dark Mode by default with Light Mode toggle.
- **Glassmorphic Layout**: Premium UI components with glowing visual accents.
- **Calendar & Slot Selection**: Multi-day horizontal visual calendar; slots categorized by morning, afternoon, and evening shifts.
- **Dynamic Booking History**: Details view, click-to-cancel confirmation, and click-to-reschedule date picker modals.
- **Double Dashboard System**: 
  - *Patient Dashboard*: Tracks active and cancelled bookings, view simulated message templates.
  - *Doctor Dashboard*: View clinical schedules, search patient entries, blockout slots, or cancel bookings.
- **Simulated Notification Panel**: Realistic WhatsApp & Email notification cards showing the transaction alert format sent upon appointment changes.
- **MongoDB + In-Memory Fallback**: Built-in fallback database system that runs instantly in-memory if a local MongoDB connection is offline.

---

## Getting Started

### 1. Installation
Run the following unified installer script from the root folder:
```bash
npm run install-all
```
This automatically installs package dependencies across the root, `backend/`, and `frontend/` directories.

### 2. Execution
Start both the backend API server and the frontend React application in one command:
```bash
npm run dev
```
- **Deployed App URL**: `https://clinicbooking-webapp.netlify.app/`
- **Backend API URL**: `http://localhost:5000`
- **Frontend App URL**: `http://localhost:3000`

---

## Demo Credentials
Use these pre-seeded login credentials for quick testing:

### 👤 Patient Account (Auto-created on Registration or via login autofill)
- **Email**: `alex@example.com`
- **Password**: `patient123`

### 👨‍⚕️ Doctor Account (Pre-seeded specialist)
- **Email**: `sarah.jenkins@auraclinic.com`
- **Password**: `doctor123`
