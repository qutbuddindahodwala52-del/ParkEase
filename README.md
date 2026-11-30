# ParkEase – Smart Parking Management System

A full-stack MERN application designed to simplify parking management across multiple locations. ParkEase provides a centralized dashboard to manage parking locations, slots, vehicles, bookings, parking records, payments, and staff.

## Features

- **Dashboard:** View parking statistics, occupancy, revenue, and payment analytics.
- **Location Management:** Create, update, view, and manage multiple parking locations.
- **Parking Slot Management:** Manage parking slots, vehicle types, and availability.
- **Vehicle Management:** Register and manage vehicle information.
- **Booking Management:** Create bookings and manage booking statuses.
- **Parking Records:** Track vehicle entry and exit with automatic parking fee calculation.
- **Payment Management:** Record and manage parking payments.
- **User Management:** Manage Admin, Manager, and Staff accounts.
- **Role-Based Access:** Control access based on user roles.
- **Authentication:** Secure login and registration using JWT and bcrypt.
- **Responsive UI:** Dashboard layout adapted for desktop, tablet, and mobile screens.

## Tech Stack

### Frontend
- React.js
- Vite
- React Router DOM
- Axios
- Bootstrap
- Lucide React
- Recharts
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

```text
ParkEase/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── adminSetup.js
│   ├── server.js
│   └── .env
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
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
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_secret
ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

**Important:** Never upload your actual `.env` file or credentials to GitHub.

### 5. Start the Backend

From the `server` directory:

```bash
npm run dev
```

### 6. Create the Initial Admin

From the `server` directory, run:

```bash
node adminSetup.js
```

Run this when setting up the initial admin account.

### 7. Start the Frontend

From the `client` directory:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## User Roles

| Role | Access |
|---|---|
| Admin | Full management access |
| Manager | Assigned-location management |
| Staff | Assigned-location operational access |

## Parking Fee Calculation

Parking charges are calculated automatically using the parking duration and the hourly rate configured for the selected location.

## Payment Information

ParkEase currently supports recording payment methods such as Cash, Card, and UPI. Payment status management is part of the demo application; it does not connect to a real payment gateway.

## Future Improvements

- Real payment gateway integration
- Advanced reports and exports
- Additional notification features
- Production deployment and monitoring

## Author

**Qutbuddin**

Made with ❤️ using the MERN Stack.

---

⭐ If you find this project interesting, consider giving it a star!