# 🪑 Furniture Manufacturing ERP System

A comprehensive Enterprise Resource Planning (ERP) system designed specifically for furniture manufacturing businesses. Built with modern technologies to streamline operations from order management to production and quality control.

![Next.js](https://img.shields.io/badge/Next.js-13-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18-green?style=flat-square&logo=node.js)
![Express](https://img.shields.io/badge/Express-4.18-lightgrey?style=flat-square&logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?style=flat-square&logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=flat-square&logo=prisma)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwind-css)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Getting Started](#-getting-started)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [Modules](#-modules)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with 7-day token expiry
- Role-based access control (Admin, Staff)
- Secure password hashing with bcrypt
- Protected routes and API endpoints

### 👥 Client Management
- Complete CRUD operations for clients
- Automatic client code generation (CLI-YYYYMMDD-XXXXX)
- Search and filter functionality
- Client contact information and business details
- Order history tracking
- Soft delete with recovery option

### 📦 Material Management
- Material inventory tracking
- Category-based organization
- Stock level monitoring (Current, Min, Max, Reorder)
- Low stock alerts with visual indicators
- Supplier information management
- Material specifications in JSON format
- Stock adjustment capabilities
- Price tracking per unit

### 📝 Order Management
- Comprehensive order lifecycle management
- Automatic order number generation (ORD-YYYYMMDD-XXXXX)
- Multi-stage workflow: Draft → Design → Costing → Production → Completed
- Priority levels: Low, Normal, High, Urgent
- Bill of Materials (BOM) integration
- Cost calculations with wastage factor
- Design and costing approval workflow
- Order status history tracking

### 🏭 Production Management
- Job order creation and tracking
- Automatic job order numbering (JOB-YYYYMMDD-XXXXX)
- Production logs with quantity tracking
- Issue and notes management
- Status updates: Pending, In Progress, Completed, On Hold, Cancelled
- Priority-based production scheduling

### ✅ Quality Control
- Quality inspection tracking
- Pass/fail status management
- Defect logging and tracking
- Pass rate calculations
- Inspector assignment
- Quality check history

### ⚙️ Settings & Configuration
- User profile management
- Password change functionality
- System information display
- Notification preferences

### 🆘 Help & Support
- Comprehensive FAQ section
- Contact form for support
- Multiple support channels
- Documentation links

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 13 (React 18)
- **Styling**: TailwindCSS 3
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios
- **State Management**: React Context API

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Database**: PostgreSQL 15
- **ORM**: Prisma 5
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **CORS**: cors middleware

### Database Schema
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Features**: 
  - UUID primary keys
  - Automatic timestamps
  - Soft deletes
  - Relational data modeling
  - JSON fields for flexible data

## 🏗️ System Architecture

```
furniture-erp/
├── frontend/                 # Next.js Frontend
│   ├── components/          # React components
│   │   ├── layout/         # Layout components (Sidebar, Navbar)
│   │   └── ProtectedRoute.js
│   ├── context/            # React Context (AuthContext)
│   ├── pages/              # Next.js pages
│   │   ├── clients/        # Client management pages
│   │   ├── materials/      # Material management pages
│   │   ├── orders/         # Order management pages
│   │   ├── production/     # Production management pages
│   │   ├── quality/        # Quality control pages
│   │   ├── settings.js     # Settings page
│   │   ├── help.js         # Help & Support page
│   │   ├── login.js        # Login page
│   │   └── register.js     # Registration page
│   ├── styles/             # Global styles
│   ├── utils/              # Utility functions
│   └── public/             # Static files
│
├── backend/                 # Express.js Backend
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Custom middleware
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utility functions
│   │   └── server.js       # Entry point
│   └── prisma/
│       ├── schema.prisma   # Database schema
│       ├── seed.js         # Database seeding
│       └── migrations/     # Database migrations
│
└── docs/                    # Documentation
```

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **PostgreSQL**: v15.0 or higher
- **npm** or **yarn** package manager
- **Git**: For version control

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/furniture-erp.git
cd furniture-erp
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
```

3. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

## ⚙️ Configuration

### Backend Configuration

1. **Create `.env` file in the `backend` directory:**

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/furniture_erp"

# JWT Secret (use a strong random string)
JWT_SECRET="your-super-secret-jwt-key-change-this"

# Server
PORT=5000

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"
```

2. **Run Database Migrations**
```bash
cd backend
npx prisma migrate dev
```

3. **Seed the Database (Create Admin User)**
```bash
npx prisma db seed
```

**Default Admin Credentials:**
- Email: `admin@furniture.com`
- Password: `Admin@123`

### Frontend Configuration

1. **Create `.env.local` file in the `frontend` directory:**

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## 🎯 Usage

### Development Mode

**Terminal 1 - Start Backend Server:**
```bash
cd backend
npm run dev
```
Backend will run on `http://localhost:5000`

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:3000`

### Production Build

**Build Backend:**
```bash
cd backend
npm run build
npm start
```

**Build Frontend:**
```bash
cd frontend
npm run build
npm start
```

## 📚 Modules

### 1. Authentication
- User registration (disabled after first admin)
- Login with email/password
- JWT token management
- Role-based access control

### 2. Clients
- **Add Client**: Create new client records
- **View Clients**: List all clients with search/filter
- **Edit Client**: Update client information
- **Client Details**: View comprehensive client info
- **Delete Client**: Soft delete with recovery

### 3. Materials
- **Add Material**: Create material records
- **View Materials**: Inventory list with stock levels
- **Edit Material**: Update material information
- **Material Categories**: Manage categories
- **Stock Alerts**: Visual low stock indicators

### 4. Orders
- **Create Order**: New customer orders
- **View Orders**: Order list with filters
- **Order Details**: Complete order information
- **Status Management**: Multi-stage workflow
- **BOM**: Bill of Materials management

### 5. Production
- **Job Orders**: Create and track production jobs
- **Production Logs**: Daily progress tracking
- **Status Updates**: Real-time status management
- **Issue Tracking**: Log production issues

### 6. Quality Control
- **Quality Checks**: Inspection records
- **Pass/Fail Tracking**: Quality metrics
- **Defect Logging**: Track quality issues
- **Inspector Assignment**: QC team management

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/users/login` | User login | No |
| POST | `/users/register` | User registration | No |
| GET | `/users/me` | Get current user | Yes |

### Client Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/clients` | Get all clients | Yes |
| GET | `/clients/:id` | Get client by ID | Yes |
| POST | `/clients` | Create client | Yes |
| PUT | `/clients/:id` | Update client | Yes |
| DELETE | `/clients/:id` | Delete client | Yes |

### Material Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/materials` | Get all materials | Yes |
| GET | `/materials/:id` | Get material by ID | Yes |
| POST | `/materials` | Create material | Yes |
| PUT | `/materials/:id` | Update material | Yes |
| DELETE | `/materials/:id` | Delete material | Yes |
| GET | `/materials/categories` | Get categories | Yes |
| POST | `/materials/categories` | Create category | Yes |

### Order Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/orders` | Get all orders | Yes |
| GET | `/orders/:id` | Get order by ID | Yes |
| POST | `/orders` | Create order | Yes |
| PUT | `/orders/:id` | Update order | Yes |
| DELETE | `/orders/:id` | Delete order | Yes |
| PUT | `/orders/:id/status` | Update status | Yes |

*For complete API documentation, see [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md)*

## 🌐 Deployment

### Recommended Deployment Stack

**Frontend (Next.js)**:
- Vercel (Recommended)
- Netlify
- AWS Amplify

**Backend (Express.js)**:
- Railway
- Render
- Heroku
- AWS EC2

**Database (PostgreSQL)**:
- Railway
- Render
- Supabase
- AWS RDS

### Quick Deployment Guide

**See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed instructions**

## 📸 Screenshots

### Dashboard
![Dashboard](./docs/screenshots/dashboard.png)

### Client Management
![Client Management](./docs/screenshots/clients.png)

### Order Management
![Order Management](./docs/screenshots/orders.png)

### Production Tracking
![Production](./docs/screenshots/production.png)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Your Name**
- Portfolio: [your-portfolio.com](https://your-portfolio.com)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/your-profile)
- GitHub: [@yourusername](https://github.com/yourusername)

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- TailwindCSS for the utility-first CSS framework
- All open-source contributors

## 📞 Support

For support, email your-email@example.com or open an issue in this repository.

---

**Made with ❤️ for the Furniture Manufacturing Industry**
