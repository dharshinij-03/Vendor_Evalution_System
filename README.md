# Vendor Evaluation System

A full-stack web application for evaluating vendors using KPI-based scoring, performance analytics, and automated ranking.

## 🚀 Features

- **Authentication System**: Role-based login (Admin, Manager, Procurement) with JWT authentication
- **Dashboard**: Summary cards showing total vendors, average performance score, and high-risk vendors
- **Vendor Management**: Complete CRUD operations for vendor management
- **Evaluation Logic**: Automatic score calculation and risk level assessment
- **Analytics**: Vendor ranking table with top performer highlighting
- **Modern UI**: Clean SaaS-style interface with Tailwind CSS and Shadcn UI components

## 📋 Tech Stack

### Frontend
- React (Vite)
- Tailwind CSS
- Shadcn UI components
- Lucide icons
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- bcrypt for password hashing

## 📁 Project Structure

```
vendor_evaluation_system/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   ├── ui/        # Shadcn UI components
│   │   │   └── layouts/   # Layout components (Sidebar, ProtectedRoute)
│   │   ├── context/       # React context (AuthContext)
│   │   ├── pages/         # Page components (Login, Dashboard, Vendors, Analytics)
│   │   ├── services/      # API service functions
│   │   └── lib/           # Utility functions
│   └── package.json
├── server/                 # Backend Express application
│   ├── config/            # Database configuration
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Auth and error handling middleware
│   ├── models/            # Mongoose models (User, Vendor)
│   ├── routes/            # Express routes
│   ├── scripts/           # Seed scripts
│   └── package.json
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Step 1: Install Dependencies

```bash
# Install root dependencies (for running both servers)
npm install

# Install all dependencies (root, server, and client)
npm run install-all
```

Or install manually:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Step 2: Configure Environment Variables

Create a `.env` file in the `server` directory:

```bash
cd server
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vendor_evaluation
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Note**: Change `JWT_SECRET` to a secure random string in production.

### Step 3: Seed Demo Users

```bash
cd server
npm run seed
```

This will create three demo users:
- **Admin**: admin@example.com / admin123
- **Manager**: manager@example.com / manager123
- **Procurement**: procurement@example.com / procurement123

### Step 4: Start the Application

#### Option 1: Run Both Servers Together (Recommended)

From the root directory:

```bash
npm run dev
```

This will start both the backend (port 5000) and frontend (port 3000) servers concurrently.

#### Option 2: Run Servers Separately

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

### Step 5: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📚 API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |

### Vendors

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/vendors` | Get all vendors | Private |
| GET | `/api/vendors/:id` | Get single vendor | Private |
| POST | `/api/vendors` | Create new vendor | Private |
| PUT | `/api/vendors/:id` | Update vendor | Private |
| DELETE | `/api/vendors/:id` | Delete vendor | Private |
| GET | `/api/vendors/stats/summary` | Get vendor statistics | Private |

### Health Check

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/health` | Server health check | Public |

## 🔐 Authentication

All vendor endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_token>
```

The token is automatically stored in localStorage after login and included in all API requests.

## 📊 Evaluation Logic

### Score Calculation
- **Final Score** = (Performance Score + Delivery Score + Quality Score) / 3
- All scores are rounded to the nearest integer

### Risk Level Assessment
- **High Risk**: Final Score < 50
- **Medium Risk**: Final Score 50-75
- **Low Risk**: Final Score > 75

Risk levels are automatically calculated when a vendor is created or updated.

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['admin', 'manager', 'procurement']),
  createdAt: Date,
  updatedAt: Date
}
```

### Vendor Model
```javascript
{
  name: String (required),
  category: String (required),
  contactEmail: String (required),
  performanceScore: Number (0-100, required),
  deliveryScore: Number (0-100, required),
  qualityScore: Number (0-100, required),
  finalScore: Number (auto-calculated),
  riskLevel: String (enum: ['Low Risk', 'Medium Risk', 'High Risk'], auto-calculated),
  createdAt: Date,
  updatedAt: Date
}
```

## 🎨 UI Components

The application uses custom Shadcn UI-inspired components:
- Button
- Input
- Card (CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
- Label

All components are located in `client/src/components/ui/`.

## 🔒 Protected Routes

The following routes require authentication:
- `/dashboard`
- `/vendors`
- `/analytics`

Unauthenticated users are redirected to `/login`.

## 🧪 Testing the Application

1. **Login**: Use one of the demo credentials to log in
2. **Add Vendors**: Navigate to Vendors page and add vendors with different scores
3. **View Dashboard**: Check the summary cards and recent evaluations
4. **Analytics**: View vendor rankings and identify top performers and high-risk vendors

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or update `MONGODB_URI` in `.env` for MongoDB Atlas
- Check MongoDB connection string format

### Port Already in Use
- Backend: Change `PORT` in `server/.env`
- Frontend: Update `vite.config.js` server port

### CORS Issues
- Ensure backend CORS is configured correctly
- Check that frontend proxy settings in `vite.config.js` match backend port

### Authentication Issues
- Clear localStorage and try logging in again
- Check that JWT_SECRET is set in backend `.env`
- Verify token expiration (default: 30 days)

## 📝 Development Notes

- Backend uses ES6 modules (`type: "module"` in package.json)
- Frontend uses Vite for fast development
- Password hashing uses bcryptjs with salt rounds of 10
- JWT tokens expire after 30 days
- All API responses follow a consistent format: `{ success: boolean, data: any, message?: string }`

## 🚀 Production Deployment

Before deploying to production:

1. Change `JWT_SECRET` to a secure random string
2. Set `NODE_ENV=production`
3. Update `MONGODB_URI` to production database
4. Configure CORS to allow only your frontend domain
5. Build frontend: `cd client && npm run build`
6. Serve frontend build files using a static file server or integrate with backend

## 📄 License

This project is open source and available under the MIT License.

## 👥 Demo Users

After running the seed script, you can use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| Manager | manager@example.com | manager123 |
| Procurement | procurement@example.com | procurement123 |

---

**Note**: This is a demo application. In production, implement additional security measures, input validation, rate limiting, and proper error handling.
