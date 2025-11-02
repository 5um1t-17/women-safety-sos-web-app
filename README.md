# SafeHer - Women Safety & SOS Platform 🛡️

A comprehensive full-stack women safety and emergency SOS website built for Indian users, featuring real-time location tracking, instant emergency alerts, and essential safety resources.

## 🌟 Features

### Core Features
- ✅ **One-Tap SOS Button** - Press and hold for 2 seconds to trigger emergency alerts
- 📍 **Live Location Tracking** - Real-time GPS location sharing with Google Maps integration
- 📱 **Emergency Contacts Management** - Add, edit, and manage trusted contacts
- 🚨 **Instant Alert System** - Sends location and alert message to all emergency contacts
- 🗺️ **Interactive Maps** - Google Maps integration showing current location
- 📊 **Alert History** - Track and manage all SOS alerts with status updates

### Additional Features
- 🔐 **Secure Authentication** - User registration and login system
- 🇮🇳 **Indian Helpline Numbers** - Quick access to all emergency services (112, 100, 1091, etc.)
- 📚 **Safety Resources** - Comprehensive safety tips and legal rights information
- 💼 **Legal Rights Guide** - Know your rights as a woman in India
- 🌐 **Fully Responsive** - Works seamlessly on mobile, tablet, and desktop
- ✨ **Smooth Animations** - Beautiful UI with Framer Motion animations
- 🌙 **Modern Design** - Built with Tailwind CSS and Shadcn/UI components

## 🚀 Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Shadcn/UI
- **Animations**: Framer Motion
- **Maps**: Google Maps API (@react-google-maps/api)

### Backend
- **Database**: Turso (SQLite)
- **ORM**: Drizzle ORM
- **API**: Next.js API Routes
- **Authentication**: bcrypt for password hashing

## 📁 Project Structure

```
safeher/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Homepage
│   │   ├── login/page.tsx           # Login page
│   │   ├── signup/page.tsx          # Signup page
│   │   ├── dashboard/page.tsx       # Protected dashboard
│   │   ├── resources/page.tsx       # Safety resources
│   │   ├── about/page.tsx           # About page
│   │   ├── layout.tsx               # Root layout
│   │   ├── globals.css              # Global styles
│   │   └── api/                     # API routes
│   │       ├── auth/
│   │       │   ├── signup/route.ts
│   │       │   └── login/route.ts
│   │       ├── emergency-contacts/route.ts
│   │       ├── user/profile/route.ts
│   │       └── sos/
│   │           ├── alert/route.ts
│   │           └── alerts/
│   │               ├── route.ts
│   │               └── resolve/route.ts
│   ├── components/
│   │   ├── Navigation.tsx           # Main navigation
│   │   ├── Hero.tsx                 # Hero section
│   │   ├── Features.tsx             # Features showcase
│   │   ├── SOSButton.tsx            # Emergency SOS button
│   │   ├── MapComponent.tsx         # Google Maps integration
│   │   ├── EmergencyContacts.tsx    # Contacts management
│   │   ├── RecentAlerts.tsx         # Alert history
│   │   └── ui/                      # Shadcn/UI components
│   ├── db/
│   │   ├── index.ts                 # Database connection
│   │   ├── schema.ts                # Database schema
│   │   └── seeds/                   # Sample data seeders
│   │       ├── users.ts
│   │       ├── emergencyContacts.ts
│   │       └── sosAlerts.ts
│   └── lib/                         # Utility functions
└── public/                          # Static assets
```

## 🗄️ Database Schema

### Users Table
- `id` - Primary key
- `fullName` - User's full name
- `email` - Unique email (login credential)
- `phone` - Contact number
- `passwordHash` - Encrypted password
- `createdAt` - Registration timestamp
- `updatedAt` - Last update timestamp

### Emergency Contacts Table
- `id` - Primary key
- `userId` - Foreign key to users
- `contactName` - Contact person's name
- `contactPhone` - Contact number
- `relationship` - Relationship type
- `createdAt` - Creation timestamp

### SOS Alerts Table
- `id` - Primary key
- `userId` - Foreign key to users
- `latitude` - GPS latitude
- `longitude` - GPS longitude
- `alertMessage` - Optional message
- `status` - Alert status (active/resolved/cancelled)
- `createdAt` - Alert timestamp
- `resolvedAt` - Resolution timestamp

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/user/profile?id={userId}` - Get user profile

### Emergency Contacts
- `GET /api/emergency-contacts?userId={userId}` - List contacts
- `POST /api/emergency-contacts` - Add new contact
- `PUT /api/emergency-contacts?id={contactId}` - Update contact
- `DELETE /api/emergency-contacts?id={contactId}` - Delete contact

### SOS Alerts
- `POST /api/sos/alert` - Create SOS alert
- `GET /api/sos/alerts?userId={userId}` - Get user's alerts
- `PUT /api/sos/alerts/resolve?id={alertId}` - Resolve alert

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ or Bun
- Google Maps API Key (provided in project)
- Turso Database (configured)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd safeher
```

2. Install dependencies
```bash
npm install
# or
bun install
```

3. Environment variables are already configured in `.env`

4. Run the development server
```bash
npm run dev
# or
bun dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## 📱 Usage Guide

### For Users

1. **Sign Up**
   - Visit `/signup`
   - Enter your details
   - Add at least 2 emergency contacts
   - Create account

2. **Login**
   - Visit `/login`
   - Enter email and password
   - Access dashboard

3. **Dashboard**
   - View live location on map
   - Manage emergency contacts
   - Press & hold SOS button for emergencies
   - View alert history

4. **SOS Alert**
   - Press and hold the red SOS button for 2 seconds
   - Alert automatically sent to all emergency contacts
   - Location shared in real-time
   - Contacts receive alert message

5. **Safety Resources**
   - Visit `/resources`
   - Access all Indian emergency helpline numbers
   - Read safety tips and legal rights
   - Quick call buttons for emergencies

## 🔒 Security Features

- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Email validation and sanitization
- ✅ SQL injection protection via Drizzle ORM
- ✅ Input validation on all forms
- ✅ HTTPS enforced (in production)
- ✅ Privacy controls for location sharing

## 📞 Emergency Contacts (India)

- **National Emergency**: 112
- **Police**: 100
- **Women Helpline**: 1091
- **Ambulance**: 102
- **Women's Helpline (Domestic Violence)**: 181
- **Child Helpline**: 1098
- **Cyber Crime**: 1930

## 🎯 Key Pages

### Homepage (`/`)
- Hero section with value proposition
- Feature showcase
- Animated cards
- Call-to-action buttons

### Dashboard (`/dashboard`)
- SOS panic button
- Live location map
- Emergency contacts list
- Recent alerts
- Quick action buttons
- Safety tips

### Resources (`/resources`)
- Emergency helpline numbers
- Safety tips and guidelines
- Legal rights information
- Important websites
- Quick call functionality

### About (`/about`)
- Mission statement
- Platform features
- How it works
- Community impact

## 📦 Sample Data

The database includes seeded sample data:
- 5 users with hashed passwords
- 13 emergency contacts
- 10 SOS alerts (various statuses)
- Locations across major Indian cities (Delhi, Mumbai, Bangalore, etc.)

**Test Credentials:**
- Email: `priya.sharma@example.com`
- Password: `password123`

## 🔄 Future Enhancements

- [ ] SMS integration for alerts
- [ ] Voice call feature
- [ ] Community forum
- [ ] Safe route suggestions
- [ ] Nearby safe places (police stations, hospitals)
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] AI-powered threat detection
- [ ] Integration with police systems

## ⚠️ Disclaimer

This platform is a supplementary safety tool. In case of real emergencies, always call official emergency services (112, 100) immediately.

---

**SafeHer - Empowering Women's Safety in India 🇮🇳**

*Your Safety, Our Priority* 🛡️