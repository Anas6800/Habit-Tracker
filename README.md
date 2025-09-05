# 🎯 Habit Tracker Dashboard

A beautiful, responsive habit tracking application built with React, TypeScript, Tailwind CSS, and Firebase. Track your daily habits, monitor progress with real-time charts, and build better routines with this modern web application.

![Habit Tracker Dashboard](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.0-38B2AC) ![Firebase](https://img.shields.io/badge/Firebase-9.0-orange)

## ✨ Features

### 🔐 **User Authentication**
- Secure user registration and login
- Firebase Authentication integration
- Protected routes and user sessions
- User profile management

### 📊 **Habit Management**
- Create, edit, and delete habits
- Custom habit colors and descriptions
- Frequency settings (daily, weekly, monthly)
- Start date tracking

### ✅ **Daily Check-ins**
- Mark habits as complete/incomplete
- Real-time progress tracking
- Completion percentage calculation
- Duplicate prevention and data cleanup

### 📈 **Progress Analytics**
- **Real-time Charts**: Live updates with Firestore listeners
- **Weekly View**: Last 7 days progress with GMT+5 timezone
- **Monthly View**: 4-week average progress
- **Overall Distribution**: Pie chart with habit-specific colors
- **Summary Stats**: Average completion, best habit, longest streak

### 🎨 **Beautiful Design**
- Modern, clean UI with Tailwind CSS
- Dark mode support with toggle
- Responsive design for all devices
- Smooth animations and transitions
- Custom glass-card effects and gradients

### 🌍 **GMT+5 Timezone Support**
- Consistent timezone handling across all components
- Real-time date calculations
- Proper date synchronization for progress tracking

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, React Router DOM
- **Styling**: Tailwind CSS with custom components
- **Charts**: Recharts for data visualization
- **Backend**: Firebase (Authentication, Firestore, Hosting)
- **State Management**: React Context API
- **Build Tool**: Create React App

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd habit-tracker-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication and Firestore
   - Copy your Firebase config to `src/firebase/config.ts`

4. **Start development server**
   ```bash
   npm start
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 🔧 Firebase Configuration

Update `src/firebase/config.ts` with your Firebase project credentials:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: `< 640px` - Stacked layout, full-width buttons
- **Tablet**: `640px - 1024px` - Optimized spacing and sizing
- **Desktop**: `> 1024px` - Full layout with sidebars

## 🌙 Dark Mode

Toggle between light and dark themes:
- Automatic system preference detection
- Manual toggle in user profile
- Consistent theming across all components
- Smooth transitions between modes

## 📊 Data Structure

### Habits Collection
```typescript
interface Habit {
  id: string;
  name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  startDate: string; // YYYY-MM-DD format
  color: string; // Hex color code
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Progress Collection
```typescript
interface Progress {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD format (GMT+5)
  completed: boolean;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## 🛠️ Development Timeline

### Day 1: Project Setup & Core Features
- ✅ React + TypeScript project initialization
- ✅ Tailwind CSS configuration
- ✅ Firebase setup and configuration
- ✅ Basic routing and authentication
- ✅ Habit CRUD operations
- ✅ Daily check-in functionality

### Day 2: UI/UX Enhancement
- ✅ Beautiful design implementation
- ✅ Custom Tailwind components
- ✅ Responsive layout design
- ✅ Dark mode implementation
- ✅ Smooth animations and transitions

### Day 3: Data Integrity & Bug Fixes
- ✅ Fixed duplicate progress records
- ✅ Implemented data cleanup functions
- ✅ Fixed percentage calculation issues
- ✅ Resolved orphaned progress records
- ✅ Improved error handling

### Day 4: Progress Analytics
- ✅ Integrated Recharts library
- ✅ Weekly and monthly progress views
- ✅ Summary statistics
- ✅ Overall progress distribution
- ✅ Mobile-responsive charts

### Day 5: Real-time & Timezone
- ✅ Real-time progress updates with Firestore listeners
- ✅ GMT+5 timezone implementation
- ✅ Fixed date synchronization issues
- ✅ Improved Firebase configuration
- ✅ Code optimization and linting fixes

## 🚀 Deployment

### Firebase Hosting
1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase**
   ```bash
   firebase init
   ```

4. **Deploy**
   ```bash
   npm run build
   firebase deploy
   ```

## 📁 Project Structure

```
src/
├── components/
│   ├── AddHabit.tsx          # Habit creation modal
│   ├── Dashboard.tsx         # Main application layout
│   ├── DailyCheckin.tsx      # Daily habit tracking
│   ├── HabitList.tsx         # Habit management list
│   ├── Login.tsx             # User authentication
│   ├── ProgressCharts.tsx    # Analytics and charts
│   ├── Signup.tsx            # User registration
│   └── UserProfile.tsx       # User settings
├── contexts/
│   ├── AuthContext.tsx       # Authentication state
│   └── DarkModeContext.tsx   # Theme management
├── firebase/
│   └── config.ts             # Firebase configuration
├── services/
│   └── habitService.ts       # Firestore operations
├── types/
│   └── index.ts              # TypeScript definitions
└── App.tsx                   # Main application component
```

## 🎯 Key Features Implemented

### 🔄 Real-time Updates
- Firestore listeners for instant progress updates
- Long polling configuration for better compatibility
- Automatic data synchronization

### 🕐 Timezone Handling
- GMT+5 timezone support across all components
- Consistent date calculations
- Proper date key generation

### 🎨 Design System
- Custom Tailwind components
- Glass-card effects
- Gradient text and buttons
- Responsive breakpoints
- Dark mode support

### 📊 Analytics
- Weekly progress line charts
- Monthly progress bar charts
- Overall distribution pie charts
- Summary statistics
- Habit-specific color coding

## 🐛 Bug Fixes & Improvements

- Fixed infinite click issues on check-in buttons
- Resolved percentage calculation overflow
- Implemented duplicate progress cleanup
- Fixed orphaned progress records
- Resolved timezone synchronization issues
- Fixed React Hook dependency warnings
- Improved error handling and user feedback

## 🔮 Future Enhancements

- [ ] Habit streaks and achievements
- [ ] Export progress data
- [ ] Habit categories and tags
- [ ] Social features and sharing
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and insights
- [ ] Habit templates and suggestions

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

If you have any questions or need help, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ using React, TypeScript, and Firebase**