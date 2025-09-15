# Student Wellness Platform

A comprehensive frontend-only prototype for a student wellness and study platform that combines mood tracking, gamified learning, and peer support.

## Features

### 🔑 Login & Personalization
- Secure login with college ID/email and password
- Profile setup with name, course, year, and goals
- Personalized dashboard based on user goals and progress

### 🌐 Mood & Psychology Detection System
- **Quick Mood Quiz**: Daily emoji-based mood check-in
- **Multi-dimensional Assessment**: Mood, energy, and stress level tracking
- **Personalized Recommendations**: Dashboard adapts based on mood data
- **AI Chatbot**: Empathetic wellness assistant for support

### 🎮 Gamified Study Hub
- **Point System**: Earn points for various activities
  - Daily login: +5 points
  - Complete task: +10 points
  - Journal entry: +8 points
  - Help peers: +12 points
  - Weekly streak: +50 points + badge
- **Levels & Badges**: 4 levels with achievement badges
- **Task Management**: Add, complete, and track study tasks
- **Leaderboard**: Optional anonymous competition

### 🧠 Wellness & Support Hub
- **Daily Journal**: Mood-aware journaling with reflection prompts
- **Peer Support Groups**: Mood-matched support communities
- **AI Wellness Assistant**: 24/7 empathetic chatbot support
- **Coping Strategies**: Personalized recommendations based on mood

### 📊 Admin Dashboard
- **Mood Analytics**: Visual distribution of student moods
- **Engagement Trends**: Track platform usage over time
- **Stress Heatmap**: Identify stress patterns and peak times
- **Key Metrics**: User engagement and wellness statistics

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server or backend required - runs entirely in the browser

### Installation
1. Download all files to a folder on your computer
2. Open `index.html` in your web browser
3. The platform will load with mock data for demonstration

### First Time Setup
1. **Create Account**: Click "Create Account" on the login screen
2. **Fill Profile**: Complete the registration form with your details
3. **Set Goals**: Select your wellness and academic goals
4. **Start Using**: Begin with the mood check and explore features

## Usage Guide

### Daily Workflow
1. **Login**: Start your day by logging in (+5 points)
2. **Mood Check**: Complete the daily mood assessment
3. **Study Tasks**: Add and complete your study tasks
4. **Journal**: Reflect on your day and feelings
5. **Connect**: Engage with peer support groups

### Key Features

#### Mood Tracking
- Use the emoji sliders to rate your mood, energy, and stress
- Get personalized recommendations based on your responses
- Track your mood patterns over time

#### Study Hub
- Add tasks with the task manager
- Mark tasks as complete to earn points
- View your progress and level up
- Check the leaderboard for friendly competition

#### Wellness Support
- Write daily journal entries to process your thoughts
- Chat with the AI wellness assistant
- Join peer support groups for community connection

#### Admin Dashboard
- View analytics and insights (for administrators)
- Monitor student wellness trends
- Identify areas needing attention

## Data Storage

The platform uses browser localStorage to persist data:
- User accounts and profiles
- Mood tracking data
- Study tasks and progress
- Journal entries
- Points and achievements

**Note**: Data is stored locally in your browser. Clearing browser data will remove all saved information.

## Mock Data

The platform includes sample data for demonstration:
- 3 sample user accounts
- Sample mood tracking data
- Example tasks and journal entries
- Mock analytics for admin dashboard

### Sample Login Credentials
- **Email**: anis@college.edu, **Password**: password123
- **Email**: kelvin@college.edu, **Password**: password123
- **Email**: dev@college.edu, **Password**: password123

## Technical Details

### Technologies Used
- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with Flexbox and Grid
- **JavaScript (ES6+)**: Interactive functionality
- **LocalStorage**: Client-side data persistence
- **Canvas API**: Chart rendering for analytics

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### File Structure
```
student-wellness-platform/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Customization

### Adding New Features
1. **New Sections**: Add HTML in the main content area
2. **Styling**: Update CSS classes and styles
3. **Functionality**: Add JavaScript functions and event listeners
4. **Data**: Extend the AppState object and localStorage schema

### Modifying Point System
Edit the `addPoints()` function and point values throughout the code to adjust the gamification system.

### Customizing Mood Questions
Modify the mood quiz HTML and JavaScript to add more questions or change the assessment criteria.

## Future Enhancements

For a production version, consider adding:
- Backend API integration
- Real-time chat functionality
- Mobile app development
- Advanced analytics and reporting
- Integration with college systems
- Professional counseling services
- Data export capabilities

## Support

This is a prototype demonstration. For questions or issues:
1. Check browser console for JavaScript errors
2. Ensure all files are in the same directory
3. Try refreshing the page if features don't load
4. Clear localStorage and restart if data becomes corrupted

## License

This project is for educational and demonstration purposes. Feel free to modify and extend for your own use.

---

**Note**: This is a frontend-only prototype designed for demonstration purposes. In a production environment, you would need proper backend infrastructure, database management, security measures, and professional deployment.
