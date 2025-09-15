// Global state management
const AppState = {
    currentUser: null,
    currentScreen: 'loginScreen',
    currentSection: 'dashboard',
    tasks: [],
    journalEntries: [],
    moodData: [],
    points: 0,
    level: 1,
    streak: 0,
    badges: [],
    leaderboard: []
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadUserData();
    generateMockData();
    
    // Add reset function to global scope for debugging
    window.resetData = function() {
        localStorage.clear();
        location.reload();
    };
    
    // Add test login function
    window.testLogin = function() {
        const debugInfo = document.getElementById('debugInfo');
        debugInfo.innerHTML = 'Testing...';
        
        // Generate mock data
        generateMockData();
        
        // Check what's in localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const moodData = JSON.parse(localStorage.getItem('moodData') || '[]');
        debugInfo.innerHTML = `
            <br>Users in localStorage: ${users.length}<br>
            ${users.map(u => `${u.email} (${u.fullName})`).join('<br>')}
            <br><br>Mood data: ${moodData.length} entries<br>
            ${moodData.map(m => `Mood: ${m.mood}, Energy: ${m.energy}, Stress: ${m.stress}`).join('<br>')}
        `;
        
        // Try to login with Kelvin
        const user = users.find(u => u.email === 'kelvin@college.edu' && u.password === 'password123');
        if (user) {
            debugInfo.innerHTML += '<br><strong style="color: green;">✓ Kelvin found! Login should work.</strong>';
        } else {
            debugInfo.innerHTML += '<br><strong style="color: red;">✗ Kelvin not found!</strong>';
        }
    };
    
    // Add test recommendations function
    window.testRecommendations = function() {
        const debugInfo = document.getElementById('debugInfo');
        debugInfo.innerHTML = 'Testing recommendations...';
        
        // Load mood data
        const savedMoodData = localStorage.getItem('moodData');
        if (savedMoodData) {
            AppState.moodData = JSON.parse(savedMoodData);
        }
        
        const lastMood = AppState.moodData[AppState.moodData.length - 1];
        const recommendations = getRecommendations(lastMood);
        
        debugInfo.innerHTML = `
            <br>Last mood: ${lastMood ? `Mood: ${lastMood.mood}, Energy: ${lastMood.energy}, Stress: ${lastMood.stress}` : 'No mood data'}<br>
            <br>Recommendations:<br>
            ${recommendations.map(rec => `• ${rec.title}: ${rec.description}`).join('<br>')}
        `;
    };
    
    // API Key management functions
    window.toggleApiKeySection = function() {
        const apiKeySection = document.getElementById('apiKeySection');
        const chatContainer = document.querySelector('.chat-container');
        
        if (apiKeySection.style.display === 'none') {
            apiKeySection.style.display = 'block';
            chatContainer.style.display = 'none';
        } else {
            apiKeySection.style.display = 'none';
            chatContainer.style.display = 'block';
        }
    };
    
    window.hideApiKeySection = function() {
        document.getElementById('apiKeySection').style.display = 'none';
        document.querySelector('.chat-container').style.display = 'block';
    };
    
    window.saveApiKey = function() {
        const apiKey = document.getElementById('openaiKey').value.trim();
        if (apiKey) {
            localStorage.setItem('openai_api_key', apiKey);
            updateChatStatus('🤖 ChatGPT Enabled');
            showToast('API key saved! ChatGPT is now enabled.', 'success');
            hideApiKeySection();
        } else {
            showToast('Please enter a valid API key', 'error');
        }
    };
    
    function updateChatStatus(status) {
        const chatStatus = document.getElementById('chatStatus');
        if (chatStatus) {
            chatStatus.textContent = status;
        }
    }
    
    // Check for existing API key on load
    const existingApiKey = localStorage.getItem('openai_api_key');
    if (existingApiKey) {
        updateChatStatus('🤖 ChatGPT Enabled');
    }
});

function initializeApp() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        AppState.currentUser = JSON.parse(savedUser);
        showScreen('dashboardScreen');
        updateDashboard();
    } else {
        showScreen('loginScreen');
    }
}

function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Registration form
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Navigation between login/register
    document.getElementById('showRegister').addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('registerScreen');
    });
    
    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('loginScreen');
    });
    
    // Sidebar navigation
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            showSection(section);
        });
    });
    
    // Mood sliders
    document.getElementById('moodSlider').addEventListener('input', updateMoodValue);
    document.getElementById('energySlider').addEventListener('input', updateEnergyValue);
    document.getElementById('stressSlider').addEventListener('input', updateStressValue);
    
    // Chat input
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Task input
    document.getElementById('newTask').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
    AppState.currentScreen = screenId;
}

function showSection(sectionId) {
    // Update sidebar
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');
    
    // Update content
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    AppState.currentSection = sectionId;
    
    // Load section-specific data
    if (sectionId === 'leaderboard') {
        loadLeaderboard();
    } else if (sectionId === 'admin') {
        loadAdminDashboard();
    } else if (sectionId === 'dashboard') {
        // Force refresh mood data when returning to dashboard
        loadUserData();
        updateDashboard();
    }
}


// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear current user data
        AppState.currentUser = null;
        localStorage.removeItem('currentUser');
        
        // Show login screen
        showScreen('loginScreen');
        
        // Clear form fields
        document.getElementById('email').value = '';
        document.getElementById('password').value = '';
        
        showToast('Logged out successfully!', 'success');
    }
}

// Authentication functions
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    
    // Simple validation
    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    // Ensure mock data is generated
    generateMockData();
    
    // Check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    console.log('Available users:', users.map(u => ({ email: u.email, name: u.fullName })));
    console.log('Trying to login with:', email, password);
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        console.log('Login successful for:', user.fullName);
        AppState.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showScreen('dashboardScreen');
        updateDashboard();
        showToast('Login successful!', 'success');
    } else {
        console.log('Login failed for:', email);
        console.log('Available emails:', users.map(u => u.email));
        showToast('Invalid credentials. Try: anis@college.edu, kelvin@college.edu, or dev@college.edu', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const userData = {
        fullName: document.getElementById('fullName').value,
        collegeId: document.getElementById('collegeId').value,
        email: document.getElementById('collegeId').value, // Using college ID as email
        password: document.getElementById('regPassword').value,
        course: document.getElementById('course').value,
        year: document.getElementById('year').value,
        goals: Array.from(document.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value),
        points: 0,
        level: 1,
        streak: 0,
        badges: [],
        joinDate: new Date().toISOString()
    };
    
    // Validation
    if (!userData.fullName || !userData.collegeId || !userData.password || !userData.course || !userData.year) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Save user
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    users.push(userData);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto-login
    AppState.currentUser = userData;
    localStorage.setItem('currentUser', JSON.stringify(userData));
    showScreen('dashboardScreen');
    updateDashboard();
    showToast('Account created successfully!', 'success');
}

// Dashboard functions
function updateDashboard() {
    if (!AppState.currentUser) return;
    
    // Update user info
    document.getElementById('userName').textContent = AppState.currentUser.fullName;
    document.getElementById('dashboardUserName').textContent = AppState.currentUser.fullName.split(' ')[0];
    
    // Update all dashboard components
    updatePointsDisplay();
    updateStreakDisplay();
    updateMoodDisplay();
    loadTasks();
    loadRecommendations();
    updateBadges();
    updateStreakCount();
}

function updatePointsDisplay() {
    const points = AppState.currentUser.points || 0;
    const level = calculateLevel(points);
    
    document.getElementById('currentPoints').textContent = points;
    document.querySelector('.user-level').textContent = `Level ${level}`;
    
    // Update progress bar
    const levelPoints = getLevelPoints(level);
    const nextLevelPoints = getLevelPoints(level + 1);
    const progress = ((points - levelPoints) / (nextLevelPoints - levelPoints)) * 100;
    
    document.querySelector('.progress-fill').style.width = `${Math.max(0, Math.min(100, progress))}%`;
    document.querySelector('.progress-text').textContent = `Level ${level} - ${Math.round(progress)}%`;
}

function updateStreakDisplay() {
    const streak = AppState.currentUser.streak || 0;
    document.getElementById('currentStreak').textContent = streak;
}

function updateStreakCount() {
    // Calculate current streak based on recent activity
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    // Check if user was active today or yesterday
    const lastActivity = localStorage.getItem('lastActivity');
    if (lastActivity === today) {
        // User was active today, maintain or increase streak
        const currentStreak = AppState.currentUser.streak || 0;
        AppState.currentUser.streak = currentStreak;
    } else if (lastActivity === yesterday) {
        // User was active yesterday, increase streak
        AppState.currentUser.streak = (AppState.currentUser.streak || 0) + 1;
    } else {
        // Reset streak if more than 1 day gap
        AppState.currentUser.streak = 1;
    }
    
    // Update last activity
    localStorage.setItem('lastActivity', today);
    saveUserData();
    
    // Update display
    updateStreakDisplay();
}

function updateBadges() {
    const badges = AppState.currentUser.badges || [];
    const badgesGrid = document.getElementById('badgesGrid');
    
    if (badgesGrid) {
        const allBadges = [
            { id: 'focus-novice', name: 'Focus Novice', icon: 'fas fa-star', required: 100 },
            { id: 'consistency-achiever', name: 'Consistency Achiever', icon: 'fas fa-trophy', required: 300 },
            { id: 'study-master', name: 'Study Master', icon: 'fas fa-crown', required: 700 },
            { id: 'campus-champion', name: 'Campus Champion', icon: 'fas fa-medal', required: 1000 }
        ];
        
        badgesGrid.innerHTML = allBadges.map(badge => {
            const earned = badges.includes(badge.id);
            const points = AppState.currentUser.points || 0;
            const progress = Math.min(100, (points / badge.required) * 100);
            
            return `
                <div class="badge ${earned ? 'earned' : 'locked'}">
                    <i class="${badge.icon}"></i>
                    <span>${badge.name}</span>
                    ${!earned ? `<div class="badge-progress">${Math.round(progress)}%</div>` : ''}
                </div>
            `;
        }).join('');
    }
}

function updateMoodDisplay() {
    // Get the latest mood data from localStorage
    const savedMoodData = localStorage.getItem('moodData');
    if (savedMoodData) {
        AppState.moodData = JSON.parse(savedMoodData);
    }
    
    const lastMood = AppState.moodData[AppState.moodData.length - 1];
    if (lastMood) {
        const moodEmojis = ['😢', '😔', '😐', '😊', '😄'];
        const moodTexts = ['Very Sad', 'Sad', 'Neutral', 'Happy', 'Very Happy'];
        
        // Ensure mood value is within valid range (1-5)
        const moodIndex = Math.max(0, Math.min(4, lastMood.mood - 1));
        
        document.getElementById('currentMood').textContent = moodEmojis[moodIndex];
        document.querySelector('.mood-text').textContent = moodTexts[moodIndex];
    } else {
        // Default mood if no data
        document.getElementById('currentMood').textContent = '😐';
        document.querySelector('.mood-text').textContent = 'Neutral';
    }
}

function loadTasks() {
    const tasks = AppState.currentUser.tasks || [];
    const taskList = document.getElementById('todayTasks');
    
    taskList.innerHTML = tasks.slice(0, 3).map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <i class="fas ${task.completed ? 'fa-check-circle' : 'fa-circle'}"></i>
            <span>${task.text}</span>
        </div>
    `).join('');
}

function loadRecommendations() {
    // Get the latest mood data from localStorage
    const savedMoodData = localStorage.getItem('moodData');
    if (savedMoodData) {
        AppState.moodData = JSON.parse(savedMoodData);
    }
    
    const lastMood = AppState.moodData[AppState.moodData.length - 1];
    console.log('Loading recommendations for mood:', lastMood);
    
    const recommendations = getRecommendations(lastMood);
    console.log('Generated recommendations:', recommendations);
    
    const recommendationsContainer = document.getElementById('recommendations');
    if (recommendationsContainer) {
        recommendationsContainer.innerHTML = recommendations.map(rec => `
            <div class="recommendation-card">
                <i class="${rec.icon}"></i>
                <h4>${rec.title}</h4>
                <p>${rec.description}</p>
            </div>
        `).join('');
    }
}

function getRecommendations(mood) {
    if (!mood) {
        return [
            { icon: 'fas fa-video', title: 'Welcome Video', description: 'Get started with our platform' },
            { icon: 'fas fa-book', title: 'Study Tips', description: 'Learn effective study strategies' },
            { icon: 'fas fa-users', title: 'Connect', description: 'Join the community' }
        ];
    }
    
    if (mood.mood <= 2) {
        return [
            { icon: 'fas fa-spa', title: 'Meditation', description: '5-minute breathing exercise' },
            { icon: 'fas fa-heart', title: 'Self-Care', description: 'Gentle self-care activities' },
            { icon: 'fas fa-comments', title: 'Support', description: 'Connect with peer support' }
        ];
    } else if (mood.mood >= 4) {
        return [
            { icon: 'fas fa-music', title: 'High Energy Playlist', description: 'Upbeat music for productivity' },
            { icon: 'fas fa-trophy', title: 'Achievement Sharing', description: 'Share your success with peers' },
            { icon: 'fas fa-target', title: 'Goal Setting', description: 'Set new challenging goals' }
        ];
    } else {
        return [
            { icon: 'fas fa-video', title: 'Motivational Video', description: 'Short inspiring content' },
            { icon: 'fas fa-calendar', title: 'Productivity Planner', description: 'Organize your day' },
            { icon: 'fas fa-users', title: 'Study Groups', description: 'Connect with study partners' }
        ];
    }
}

// Mood detection functions
function updateMoodValue() {
    const value = parseInt(document.getElementById('moodSlider').value);
    const texts = ['Very Sad', 'Sad', 'Neutral', 'Happy', 'Very Happy'];
    document.getElementById('moodValue').textContent = texts[value - 1];
}

function updateEnergyValue() {
    const value = parseInt(document.getElementById('energySlider').value);
    const texts = ['Very Low', 'Low', 'Moderate', 'High', 'Very High'];
    document.getElementById('energyValue').textContent = texts[value - 1];
}

function updateStressValue() {
    const value = parseInt(document.getElementById('stressSlider').value);
    const texts = ['Very Low', 'Low', 'Moderate', 'High', 'Very High'];
    document.getElementById('stressValue').textContent = texts[value - 1];
}

function nextMoodStep() {
    const currentStep = document.querySelector('.quiz-step.active');
    const nextStep = currentStep.nextElementSibling;
    
    if (nextStep) {
        currentStep.classList.remove('active');
        nextStep.classList.add('active');
    }
}

function completeMoodCheck() {
    const mood = parseInt(document.getElementById('moodSlider').value);
    const energy = parseInt(document.getElementById('energySlider').value);
    const stress = parseInt(document.getElementById('stressSlider').value);
    
    const moodData = {
        mood,
        energy,
        stress,
        timestamp: new Date().toISOString(),
        overall: Math.round((mood + energy + (6 - stress)) / 3) // Invert stress for overall calculation
    };
    
    // Save mood data
    AppState.moodData.push(moodData);
    localStorage.setItem('moodData', JSON.stringify(AppState.moodData));
    
    // Award points
    addPoints(5);
    
    // Update dashboard instantly
    updateDashboard();
    
    // Show results
    showMoodResults(moodData);
}

function showMoodResults(moodData) {
    const currentStep = document.querySelector('.quiz-step.active');
    const resultsStep = document.getElementById('moodResults');
    
    currentStep.classList.remove('active');
    resultsStep.classList.add('active');
    
    // Update result display
    const moodEmojis = ['😢', '😔', '😐', '😊', '😄'];
    const moodTexts = [
        'You seem to be having a tough time. Remember, it\'s okay to not be okay.',
        'You\'re feeling a bit down. Small steps can make a big difference.',
        'You\'re in a neutral mood. A good time to focus on balance.',
        'You\'re feeling positive! Great energy and manageable stress levels.',
        'You\'re feeling amazing! Keep up the great work!'
    ];
    
    document.getElementById('resultEmoji').textContent = moodEmojis[moodData.mood - 1];
    document.getElementById('moodDescription').textContent = moodTexts[moodData.mood - 1];
    
    // Update recommendations
    const recommendations = getRecommendations(moodData);
    const recList = document.getElementById('moodRecList');
    recList.innerHTML = recommendations.map(rec => `<li>${rec.description}</li>`).join('');
}

// Study hub functions
function addTask() {
    const input = document.getElementById('newTask');
    const text = input.value.trim();
    
    if (!text) return;
    
    const task = {
        id: Date.now(),
        text,
        completed: false,
        priority: 'medium', // low, medium, high
        createdAt: new Date().toISOString(),
        dueDate: null
    };
    
    if (!AppState.currentUser.tasks) {
        AppState.currentUser.tasks = [];
    }
    
    AppState.currentUser.tasks.push(task);
    saveUserData();
    loadStudyTasks();
    input.value = '';
    updateDashboard();
    showToast('Task added!', 'success');
}

function loadStudyTasks() {
    const tasks = AppState.currentUser.tasks || [];
    const taskList = document.getElementById('taskList');
    
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-tasks">
                <i class="fas fa-clipboard-list"></i>
                <p>No tasks yet. Add your first task above!</p>
            </div>
        `;
        return;
    }
    
    // Group tasks by completion status
    const pendingTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);
    
    let html = '';
    
    // Pending tasks
    if (pendingTasks.length > 0) {
        html += `
            <div class="task-section">
                <h4 class="task-section-title">
                    <i class="fas fa-clock"></i>
                    Pending Tasks (${pendingTasks.length})
                </h4>
                ${pendingTasks.map(task => `
                    <div class="task-item ${task.priority === 'high' ? 'high-priority' : task.priority === 'low' ? 'low-priority' : ''}" data-task-id="${task.id}">
                        <label class="task-checkbox">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
                            <span class="checkmark"></span>
                        </label>
                        <div class="task-content">
                            <span class="task-text">${task.text}</span>
                            <div class="task-meta">
                                ${task.priority === 'high' ? '<span class="priority-badge high">High Priority</span>' : ''}
                                ${task.priority === 'low' ? '<span class="priority-badge low">Low Priority</span>' : ''}
                                ${task.dueDate ? `<span class="due-date">Due: ${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="task-btn priority-btn" onclick="changePriority(${task.id})" title="Change Priority">
                                <i class="fas fa-flag"></i>
                            </button>
                            <button class="task-btn edit-btn" onclick="editTask(${task.id})" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="task-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    // Completed tasks
    if (completedTasks.length > 0) {
        html += `
            <div class="task-section">
                <h4 class="task-section-title">
                    <i class="fas fa-check-circle"></i>
                    Completed Tasks (${completedTasks.length})
                    <button class="btn-secondary" onclick="clearCompletedTasks()" style="font-size: 12px; padding: 4px 8px;">Clear All</button>
                </h4>
                ${completedTasks.map(task => `
                    <div class="task-item completed" data-task-id="${task.id}">
                        <label class="task-checkbox">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
                            <span class="checkmark"></span>
                        </label>
                        <span class="task-text">${task.text}</span>
                        <div class="task-actions">
                            <button class="task-btn edit-btn" onclick="editTask(${task.id})" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="task-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    taskList.innerHTML = html;
}

function toggleTask(taskId) {
    const task = AppState.currentUser.tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            addPoints(10);
            showToast('Task completed! +10 points', 'success');
        }
        saveUserData();
        loadStudyTasks();
        updateDashboard();
    }
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        AppState.currentUser.tasks = AppState.currentUser.tasks.filter(t => t.id !== taskId);
        saveUserData();
        loadStudyTasks();
        updateDashboard();
        showToast('Task deleted', 'success');
    }
}

function editTask(taskId) {
    const task = AppState.currentUser.tasks.find(t => t.id === taskId);
    if (task) {
        const newText = prompt('Edit task:', task.text);
        if (newText && newText.trim() !== '') {
            task.text = newText.trim();
            task.updatedAt = new Date().toISOString();
            saveUserData();
            loadStudyTasks();
            updateDashboard();
            showToast('Task updated', 'success');
        }
    }
}

function clearCompletedTasks() {
    if (confirm('Are you sure you want to clear all completed tasks?')) {
        AppState.currentUser.tasks = AppState.currentUser.tasks.filter(t => !t.completed);
        saveUserData();
        loadStudyTasks();
        updateDashboard();
        showToast('Completed tasks cleared', 'success');
    }
}

function changePriority(taskId) {
    const task = AppState.currentUser.tasks.find(t => t.id === taskId);
    if (task) {
        const priorities = ['low', 'medium', 'high'];
        const currentIndex = priorities.indexOf(task.priority);
        const nextIndex = (currentIndex + 1) % priorities.length;
        task.priority = priorities[nextIndex];
        
        saveUserData();
        loadStudyTasks();
        updateDashboard();
        
        const priorityText = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
        showToast(`Priority changed to ${priorityText}`, 'success');
    }
}

// Wellness functions
function saveJournalEntry() {
    const content = document.getElementById('journalEntry').value.trim();
    
    if (!content) {
        showToast('Please write something in your journal', 'warning');
        return;
    }
    
    const entry = {
        id: Date.now(),
        content,
        timestamp: new Date().toISOString(),
        mood: AppState.moodData[AppState.moodData.length - 1]?.mood || 3
    };
    
    if (!AppState.currentUser.journalEntries) {
        AppState.currentUser.journalEntries = [];
    }
    
    AppState.currentUser.journalEntries.push(entry);
    saveUserData();
    loadJournalEntries();
    document.getElementById('journalEntry').value = '';
    addPoints(8);
    updateDashboard();
    showToast('Journal entry saved! +8 points', 'success');
}

function loadJournalEntries() {
    const entries = AppState.currentUser.journalEntries || [];
    const entriesContainer = document.getElementById('journalEntries');
    
    entriesContainer.innerHTML = entries.slice(-5).reverse().map(entry => `
        <div class="journal-entry">
            <div class="entry-date">${new Date(entry.timestamp).toLocaleDateString()}</div>
            <div class="entry-content">${entry.content}</div>
        </div>
    `).join('');
}

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'user');
    input.value = '';
    
    // Show typing indicator
    const typingIndicator = addTypingIndicator();
    
    try {
        // Get bot response (ChatGPT or local)
        const botResponse = await getBotResponse(message);
        removeTypingIndicator(typingIndicator);
        addChatMessage(botResponse, 'bot');
    } catch (error) {
        removeTypingIndicator(typingIndicator);
        addChatMessage("I'm sorry, I'm having trouble responding right now. Please try again.", 'bot');
        console.error('Error getting bot response:', error);
    }
}

async function sendQuickMessage(message) {
    // Add user message
    addChatMessage(message, 'user');
    
    // Show typing indicator
    const typingIndicator = addTypingIndicator();
    
    try {
        // Get bot response (ChatGPT or local)
        const botResponse = await getBotResponse(message);
        removeTypingIndicator(typingIndicator);
        addChatMessage(botResponse, 'bot');
    } catch (error) {
        removeTypingIndicator(typingIndicator);
        addChatMessage("I'm sorry, I'm having trouble responding right now. Please try again.", 'bot');
        console.error('Error getting bot response:', error);
    }
}

function addChatMessage(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerHTML = `
        <div class="message-content">${message}</div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = `
        <div class="message-content">
            <span class="typing-dots">
                <span>.</span><span>.</span><span>.</span>
            </span>
        </div>
    `;
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return typingDiv;
}

function removeTypingIndicator(typingIndicator) {
    if (typingIndicator && typingIndicator.parentNode) {
        typingIndicator.parentNode.removeChild(typingIndicator);
    }
}

async function getBotResponse(message) {
    // Try ChatGPT API first, fallback to local responses
    try {
        const chatGPTResponse = await getChatGPTResponse(message);
        if (chatGPTResponse) {
            return chatGPTResponse;
        }
    } catch (error) {
        console.log('ChatGPT API failed, using local responses:', error);
    }
    
    // Fallback to local responses
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('stress') || lowerMessage.includes('stressed') || lowerMessage.includes('anxiety')) {
        return getStressResponse();
    } else if (lowerMessage.includes('study') || lowerMessage.includes('exam') || lowerMessage.includes('assignment')) {
        return getStudyResponse();
    } else if (lowerMessage.includes('mood') || lowerMessage.includes('sad') || lowerMessage.includes('depressed')) {
        return getMoodResponse();
    } else if (lowerMessage.includes('sleep') || lowerMessage.includes('tired') || lowerMessage.includes('exhausted')) {
        return getSleepResponse();
    } else if (lowerMessage.includes('social') || lowerMessage.includes('friends') || lowerMessage.includes('lonely')) {
        return getSocialResponse();
    } else if (lowerMessage.includes('motivation') || lowerMessage.includes('motivated') || lowerMessage.includes('unmotivated')) {
        return getMotivationResponse();
    } else if (lowerMessage.includes('time') || lowerMessage.includes('schedule') || lowerMessage.includes('busy')) {
        return getTimeManagementResponse();
    } else if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('advice')) {
        return getGeneralHelpResponse();
    } else {
        return getGeneralResponse();
    }
}

async function getChatGPTResponse(message) {
    // Check if API key is configured
    const apiKey = localStorage.getItem('openai_api_key');
    if (!apiKey) {
        console.log('No OpenAI API key found');
        return null;
    }
    
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are a helpful AI wellness assistant for college students. You provide supportive, empathetic, and practical advice for academic stress, mental health, study tips, and general wellness. Keep responses concise (2-3 sentences) and encouraging. Focus on actionable advice.`
                    },
                    {
                        role: 'user',
                        content: message
                    }
                ],
                max_tokens: 150,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('ChatGPT API error:', error);
        return null;
    }
}

function getStressResponse() {
    const responses = [
        "I understand you're feeling stressed. Let's try some breathing exercises together. Take 3 deep breaths - in for 4 counts, hold for 4, out for 4. How does that feel?",
        "Stress is a normal part of student life. What's one small thing you can do right now to feel more in control? Even organizing your desk can help!",
        "Remember the 5-4-3-2-1 technique: Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. This grounds you in the present moment.",
        "It sounds like you're carrying a lot right now. What's the most urgent thing on your mind? Sometimes breaking it down helps.",
        "Have you tried the Pomodoro Technique? Study for 25 minutes, then take a 5-minute break. It can make overwhelming tasks feel more manageable."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getStudyResponse() {
    const responses = [
        "Studying can feel overwhelming! Try the 'Eat the Frog' method - tackle your hardest subject first when your energy is highest.",
        "Remember, quality over quantity. 2 hours of focused study is better than 6 hours of distracted studying. What's your biggest study challenge right now?",
        "Active recall is your friend! Instead of just reading, try explaining concepts out loud or teaching them to someone else.",
        "Break your study sessions into smaller chunks. What subject are you working on? I can suggest some specific techniques.",
        "The Feynman Technique works wonders: explain what you're learning as if teaching a 12-year-old. If you can't, you need to study more!"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getMoodResponse() {
    const responses = [
        "Your feelings are valid, and it's okay to have tough days. What's one thing that usually brings you joy? Even small pleasures count.",
        "Sometimes our mood is like weather - it changes. What's been weighing on your mind lately? I'm here to listen.",
        "Have you tried journaling about your feelings? Writing can help process emotions. What's on your heart today?",
        "Remember, you're not alone in feeling this way. Many students experience mood fluctuations. What support do you need right now?",
        "Gratitude can shift perspective. Can you think of 3 things you're grateful for today, even if they're small?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getSleepResponse() {
    const responses = [
        "Sleep is crucial for your brain to process what you've learned! Try to maintain a consistent sleep schedule, even on weekends.",
        "The blue light from screens can disrupt your sleep. Try putting your phone away 1 hour before bed and reading instead.",
        "A bedtime routine signals to your brain that it's time to wind down. What helps you relax before sleep?",
        "If you're struggling to sleep, try the 4-7-8 breathing technique: inhale for 4, hold for 7, exhale for 8. Repeat 4 times.",
        "Quality sleep improves memory consolidation. How many hours are you getting? 7-9 hours is ideal for students."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getSocialResponse() {
    const responses = [
        "Social connections are so important for mental health! Have you tried joining a study group or club related to your interests?",
        "It's normal to feel lonely sometimes, especially in college. What activities do you enjoy? There might be others who share your interests.",
        "Building friendships takes time and effort. Start small - maybe just smile at someone in your class or ask about an assignment.",
        "Remember, everyone feels awkward sometimes. Most people are more focused on themselves than judging you. What's holding you back from connecting?",
        "Volunteering or joining campus activities can be great ways to meet like-minded people. What causes are you passionate about?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getMotivationResponse() {
    const responses = [
        "Motivation comes and goes - that's normal! Focus on building discipline instead. What's one small action you can take toward your goal today?",
        "Sometimes we need to remember our 'why'. What made you choose your field of study? Reconnecting with your purpose can reignite motivation.",
        "Break your big goals into tiny, achievable steps. What's the smallest thing you can do right now to move forward?",
        "Motivation often follows action, not the other way around. Start with just 5 minutes of work - you might find yourself continuing!",
        "Remember your past successes! You've overcome challenges before. What strategies worked for you in the past?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getTimeManagementResponse() {
    const responses = [
        "Time blocking can be a game-changer! Schedule specific times for different subjects and stick to them like appointments.",
        "The Eisenhower Matrix helps prioritize: urgent/important, not urgent/important, urgent/not important, not urgent/not important. What's in your urgent/important quadrant?",
        "Batch similar tasks together - all your reading, all your writing, all your problem-solving. It reduces mental switching costs.",
        "Remember to schedule breaks and fun activities too! What's one thing you enjoy that you can look forward to this week?",
        "The 2-minute rule: if something takes less than 2 minutes, do it now. What small tasks are you putting off?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getGeneralHelpResponse() {
    const responses = [
        "I'm here to help with your wellness journey! Whether it's study tips, stress management, or just someone to talk to, I'm listening.",
        "What specific area would you like support with? I can help with study strategies, mood management, time organization, or just be a listening ear.",
        "Remember, seeking help is a sign of strength, not weakness. What's on your mind today?",
        "I'm designed to support students like you. What challenges are you facing in your academic or personal life?",
        "Every student's journey is unique. What works for others might not work for you, and that's okay. What's your current situation?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

function getGeneralResponse() {
    const responses = [
        "That's interesting! Tell me more about that. I'm here to listen and help however I can.",
        "I'm learning about your experience. What else would you like to share?",
        "Thank you for sharing that with me. How can I best support you right now?",
        "I'm here to help with your student wellness journey. What's on your mind?",
        "That sounds important to you. What would be most helpful right now - practical advice, emotional support, or just someone to listen?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

// Leaderboard functions
function loadLeaderboard() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const sortedUsers = users.sort((a, b) => (b.points || 0) - (a.points || 0));
    
    const leaderboardList = document.getElementById('leaderboardList');
    leaderboardList.innerHTML = sortedUsers.slice(0, 10).map((user, index) => `
        <div class="leaderboard-item">
            <div class="rank ${index < 3 ? ['first', 'second', 'third'][index] : ''}">${index + 1}</div>
            <div class="player-info">
                <div class="player-name">${user.fullName}</div>
                <div class="player-level">Level ${calculateLevel(user.points || 0)}</div>
            </div>
            <div class="player-points">${user.points || 0}</div>
        </div>
    `).join('');
}

// Admin dashboard functions
function loadAdminDashboard() {
    generateAdminCharts();
    generateStressHeatmap();
}

function generateAdminCharts() {
    // Mock data for charts
    const moodData = {
        labels: ['Happy', 'Neutral', 'Stressed', 'Sad', 'Anxious'],
        data: [40, 35, 15, 7, 3]
    };
    
    const engagementData = {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
        data: [65, 72, 68, 78, 82, 85]
    };
    
    // Simple chart visualization using CSS
    createMoodChart(moodData);
    createEngagementChart(engagementData);
}

function createMoodChart(data) {
    const canvas = document.getElementById('moodChart');
    const ctx = canvas.getContext('2d');
    
    // Simple bar chart implementation
    const colors = ['#4ade80', '#fbbf24', '#f87171', '#dc2626', '#7c3aed'];
    const barWidth = canvas.width / data.labels.length;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    data.data.forEach((value, index) => {
        const barHeight = (value / 100) * canvas.height * 0.8;
        const x = index * barWidth + 10;
        const y = canvas.height - barHeight - 20;
        
        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y, barWidth - 20, barHeight);
        
        // Label
        ctx.fillStyle = '#333';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(data.labels[index], x + barWidth/2 - 10, canvas.height - 5);
        ctx.fillText(value + '%', x + barWidth/2 - 10, y - 5);
    });
}

function createEngagementChart(data) {
    const canvas = document.getElementById('engagementChart');
    const ctx = canvas.getContext('2d');
    
    // Simple line chart implementation
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const maxValue = Math.max(...data.data);
    const stepX = canvas.width / (data.labels.length - 1);
    const stepY = canvas.height / maxValue;
    
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    data.data.forEach((value, index) => {
        const x = index * stepX;
        const y = canvas.height - (value * stepY) - 20;
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
        
        // Draw points
        ctx.fillStyle = '#667eea';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
    });
    
    ctx.stroke();
}

function generateStressHeatmap() {
    const heatmapContainer = document.getElementById('stressHeatmap');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeks = 4;
    
    let html = '';
    for (let week = 0; week < weeks; week++) {
        for (let day = 0; day < 7; day++) {
            const stressLevel = Math.floor(Math.random() * 4) + 1;
            const levelClass = ['low', 'medium', 'high', 'very-high'][stressLevel - 1];
            html += `<div class="heatmap-cell ${levelClass}">${stressLevel}</div>`;
        }
    }
    
    heatmapContainer.innerHTML = html;
}

// Utility functions
function addPoints(points) {
    AppState.currentUser.points = (AppState.currentUser.points || 0) + points;
    updatePointsDisplay();
    saveUserData();
    
    // Check for level up
    const newLevel = calculateLevel(AppState.currentUser.points);
    if (newLevel > AppState.currentUser.level) {
        AppState.currentUser.level = newLevel;
        showToast(`Level up! You're now Level ${newLevel}!`, 'success');
        checkForBadges();
    }
    
    // Update dashboard instantly
    updateDashboard();
}

function calculateLevel(points) {
    if (points < 100) return 1;
    if (points < 300) return 2;
    if (points < 700) return 3;
    return 4;
}

function getLevelPoints(level) {
    const levels = { 1: 0, 2: 100, 3: 300, 4: 700 };
    return levels[level] || 0;
}

function checkForBadges() {
    const badges = AppState.currentUser.badges || [];
    const points = AppState.currentUser.points;
    
    if (points >= 100 && !badges.includes('focus-novice')) {
        badges.push('focus-novice');
        showToast('New badge earned: Focus Novice!', 'success');
    }
    if (points >= 300 && !badges.includes('consistency-achiever')) {
        badges.push('consistency-achiever');
        showToast('New badge earned: Consistency Achiever!', 'success');
    }
    if (points >= 700 && !badges.includes('study-master')) {
        badges.push('study-master');
        showToast('New badge earned: Study Master!', 'success');
    }
    
    AppState.currentUser.badges = badges;
    saveUserData();
}

function saveUserData() {
    if (AppState.currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(AppState.currentUser));
        
        // Update in users array
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.email === AppState.currentUser.email);
        if (userIndex !== -1) {
            users[userIndex] = AppState.currentUser;
            localStorage.setItem('users', JSON.stringify(users));
        }
    }
}

function loadUserData() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        AppState.currentUser = JSON.parse(savedUser);
    }
    
    const savedMoodData = localStorage.getItem('moodData');
    if (savedMoodData) {
        AppState.moodData = JSON.parse(savedMoodData);
    } else {
        // Initialize empty mood data if none exists
        AppState.moodData = [];
    }
}

function generateMockData() {
    // Generate some mock data for demonstration
    if (!localStorage.getItem('users')) {
        const mockUsers = [
            {
                fullName: 'Anis',
                collegeId: 'anis@college.edu',
                email: 'anis@college.edu',
                password: 'password123',
                course: 'computer-science',
                year: '3',
                goals: ['academic-excellence', 'time-management'],
                points: 245,
                level: 2,
                streak: 7,
                badges: ['focus-novice'],
                tasks: [
                    { id: 1, text: 'Complete Math assignment', completed: true, createdAt: new Date().toISOString() },
                    { id: 2, text: 'Review Physics notes', completed: false, createdAt: new Date().toISOString() },
                    { id: 3, text: 'Write journal entry', completed: false, createdAt: new Date().toISOString() }
                ],
                journalEntries: [
                    { id: 1, content: 'Had a great day studying with friends!', timestamp: new Date().toISOString(), mood: 4 },
                    { id: 2, content: 'Feeling a bit stressed about upcoming exams.', timestamp: new Date(Date.now() - 86400000).toISOString(), mood: 2 }
                ],
                joinDate: new Date().toISOString()
            },
            {
                fullName: 'Kelvin',
                collegeId: 'kelvin@college.edu',
                email: 'kelvin@college.edu',
                password: 'password123',
                course: 'engineering',
                year: '2',
                goals: ['stress-management', 'social-connections'],
                points: 180,
                level: 2,
                streak: 5,
                badges: ['focus-novice'],
                tasks: [],
                journalEntries: [],
                joinDate: new Date().toISOString()
            },
            {
                fullName: 'Dev',
                collegeId: 'dev@college.edu',
                email: 'dev@college.edu',
                password: 'password123',
                course: 'medicine',
                year: '4',
                goals: ['academic-excellence'],
                points: 450,
                level: 3,
                streak: 12,
                badges: ['focus-novice', 'consistency-achiever'],
                tasks: [],
                journalEntries: [],
                joinDate: new Date().toISOString()
            }
        ];
        
        localStorage.setItem('users', JSON.stringify(mockUsers));
    }
    
    // Generate mock mood data
    if (!localStorage.getItem('moodData')) {
        const mockMoodData = [
            { mood: 4, energy: 4, stress: 2, timestamp: new Date().toISOString(), overall: 4 },
            { mood: 3, energy: 3, stress: 3, timestamp: new Date(Date.now() - 86400000).toISOString(), overall: 3 },
            { mood: 5, energy: 5, stress: 1, timestamp: new Date(Date.now() - 172800000).toISOString(), overall: 5 }
        ];
        localStorage.setItem('moodData', JSON.stringify(mockMoodData));
        AppState.moodData = mockMoodData;
    } else {
        // Load existing mood data
        const savedMoodData = localStorage.getItem('moodData');
        if (savedMoodData) {
            AppState.moodData = JSON.parse(savedMoodData);
        }
    }
}

function showToast(message, type = 'success') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#f59e0b'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(toast);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Add CSS for toast animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
