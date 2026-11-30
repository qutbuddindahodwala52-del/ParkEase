# ParkEase – Smart Parking Management System

ParkEase is a full-stack MERN application designed to simplify parking management across multiple locations. It provides a centralized dashboard to manage parking locations, slots, vehicles, bookings, parking records, payments, and staff.

## 🔗 Project Links

- **GitHub Repository:** https://github.com/qutbuddindahodwala52-del/ParkEase
- **Clone Repository:**
  ```bash
  git clone https://github.com/qutbuddindahodwala52-del/ParkEase.git
  ```

## ✨ Features

- **Dashboard:** Overview of parking statistics, occupancy, and revenue.
- **Location Management:** Create, update, view, and manage multiple parking locations.
- **Parking Slot Management:** Manage parking slots and their availability.
- **Vehicle Management:** Register and manage vehicle information.
- **Booking Management:** Create and manage parking reservations.
- **Parking Records:** Track vehicle entry and exit.
- **Payment Management:** Record and manage parking payments.
- **User Management:** Manage staff, managers, and admin accounts.
- **Role-Based Access:** Different permissions for Admin, Manager, and Staff.
- **Authentication:** Secure login and registration using JWT and bcrypt.
- **Responsive UI:** Dashboard designed for desktop and mobile screens.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- React Router DOM
- Axios
- Bootstrap
- Lucide React
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

## 📁 Project Structure

```text
ParkEase/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── adminSetup.js
│   └── server.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/qutbuddindahodwala52-del/ParkEase.git
cd ParkEase
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd ParkEase/server
npm install
```

### 4. Environment Variables

Create a `.env` file inside the `server` folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Replace the placeholder values with your own configuration.

### 5. Create Initial Admin

From the server folder:

```bash
node adminSetup.js
```

### 6. Start Backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 7. Start Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 👥 User Roles

| Role | Permissions |
|---|---|
| Admin | Full system management |
| Manager | Manage assigned parking locations and operations |
| Staff | View assigned locations and manage parking entry/exit |

## 💰 Parking Fee Calculation

Parking fees are calculated based on the hourly rate of the selected parking location and the parking duration.

## 💳 Payment Information

ParkEase supports recording Cash, Card, and UPI payment methods.

**Note:** This project records payment information for demonstration purposes. It does not integrate with a real payment gateway.

## 🔒 Security Note

Never commit or upload your actual `.env` file, MongoDB credentials, JWT secret, or admin password to GitHub. Keep all sensitive environment variables private.

## 🚀 Future Improvements

- Real payment gateway integration
- Email and SMS notifications
- Advanced parking analytics
- Cloud deployment
- Real-time parking availability updates

## 👨‍💻 Author

**Qutbuddin**

Made with ❤️ by Qutbuddin.
