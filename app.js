// Main Application Logic

// Initialize application with session check
function initializeApp() {
    console.log('Initializing Work it app...');
    
    // Load saved data
    loadSavedData();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize role selection
    selectedRole = 'specialist';
    
    // Check if user is logged in
    const currentUserData = getCurrentUser();
    
    if (currentUserData) {
        console.log('User found in session:', currentUserData.email);
        // User is logged in - show main app
        currentUser = currentUserData;
        Object.assign(userProfile, currentUserData);
        userCommunities = [...(currentUserData.subscribedCommunities || [])];
        isNewUser = false;
        
        showMainApp(currentUserData);
    } else {
        console.log('No user found - showing auth screen');
        // User not logged in - show auth screen
        showAuthScreen();
    }
    
    // Add global navigation function to window for inline handlers
    window.showRegisterPage = showRegisterPage;
    window.showLoginPage = showLoginPage;
    window.selectUserType = selectUserType;
    window.handleLogin = handleLogin;
    window.handleRegister = handleRegister;
}

// Show authentication screen (for non-authenticated users)
function showAuthScreen() {
    console.log('Showing auth screen');
    const authScreen = document.getElementById('auth-screen');
    const appScreen = document.getElementById('app-screen');
    
    if (authScreen) {
        authScreen.style.display = 'block';
    }
    if (appScreen) {
        appScreen.style.display = 'none';
    }
    
    // Always show login page by default when auth screen is shown
    showLoginPage();
}

// Show main application (for authenticated users)
function showMainApp(user) {
    console.log('Showing main app for user:', user.email);
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('app-screen').style.display = 'block';
    
    // Load user data
    loadUserData(user);
    
    // Show feed tab by default
    showFeedTab();
}

// Hide auth screen
function hideAuthScreen() {
    document.getElementById('auth-screen').style.display = 'none';
}

// Hide main app
function hideMainApp() {
    document.getElementById('app-screen').style.display = 'none';
}

// Load user data into the app
function loadUserData(user) {
    currentUser = user;
    Object.assign(userProfile, user);
    userCommunities = [...(user.subscribedCommunities || [])];
    
    // Update UI with user data
    renderProfileMain();
}

// Generate username from name and surname
function generateUsername(firstName, lastName) {
    const baseUsername = `${firstName.toLowerCase()}_${lastName.toLowerCase()}`
        .replace(/[^a-z0-9_]/g, '')
        .substring(0, 15);
    return baseUsername;
}

// Validation helper functions
function validateEmail(email) {
    const emailRegex = /^[^@]+@[^@]+\.[^@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password && password.length >= 6;
}

function validateRequired(value) {
    return value && value.trim().length > 0;
}

// Toast notification system
function showToast(message, type = 'info') {
    // Remove any existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Show toast with animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }, 4000);
}

// Show loading state on button
function setButtonLoading(button, loading = true) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Clear all form validation states
function clearValidationStates() {
    document.querySelectorAll('.input').forEach(input => {
        input.classList.remove('error', 'success');
    });
    document.querySelectorAll('.error-message').forEach(msg => {
        msg.classList.remove('show');
    });
    
    // Remove any existing toasts
    const existingToasts = document.querySelectorAll('.toast');
    existingToasts.forEach(toast => toast.remove());
}

// Set input validation state
function setInputState(inputId, isValid, errorMessage = '') {
    const input = document.getElementById(inputId);
    if (!input) return;
    
    input.classList.remove('error', 'success');
    
    if (isValid) {
        input.classList.add('success');
    } else {
        input.classList.add('error');
        if (errorMessage) {
            showToast(errorMessage, 'error');
        }
    }
}

// Load saved data from in-memory database
function loadSavedData() {
    try {
        // Load current user from in-memory database
        const savedCurrentUser = getCurrentUser();
        if (savedCurrentUser) {
            currentUser = savedCurrentUser;
            userProfile.subscribedCommunities = currentUser.subscribedCommunities || [];
            userCommunities = [...userProfile.subscribedCommunities];
            userProfile.stats = currentUser.stats || { communities: 0, cases: 0, reputation: 0 };
            
            // Copy all user data to userProfile
            Object.assign(userProfile, currentUser);
            isNewUser = false;
        }
    } catch (error) {
        console.error('Error loading saved data:', error);
        // Fallback to empty state
        currentUser = null;
        isNewUser = true;
    }
}

// Set up all event listeners
function setupEventListeners() {
    // Set up auth navigation event listeners
    setupAuthNavigation();
    // Search functionality - Search tab
    const searchInputMain = document.getElementById('search-input-main');
    if (searchInputMain) {
        searchInputMain.addEventListener('input', function(e) {
            const activeFilter = document.querySelector('#category-filters-main .direction-chip.active')?.dataset.category || 'Все';
            renderSearchCommunities(activeFilter, e.target.value);
        });
    }
    
    // Category filters - Search tab
    document.querySelectorAll('#category-filters-main .direction-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            document.querySelectorAll('#category-filters-main .direction-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            
            const searchTerm = document.getElementById('search-input-main')?.value || '';
            renderSearchCommunities(this.dataset.category, searchTerm);
        });
    });
    
    // Login form - Enter key support
    const loginForm = document.querySelector('#login-screen');
    if (loginForm) {
        loginForm.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                login();
            }
        });
    }
    
    // Registration form - Enter key support  
    const registrationForm = document.querySelector('#registration-screen');
    if (registrationForm) {
        registrationForm.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                register();
            }
        });
    }
    
    // Auto-focus on email field when login screen is shown
    const emailInput = document.getElementById('login-email');
    if (emailInput && document.getElementById('login-screen').classList.contains('active')) {
        setTimeout(() => emailInput.focus(), 100);
    }
    
    // Clear forms when switching between screens
    document.addEventListener('click', function(e) {
        // Clear login form when going to registration
        if (e.target.textContent === 'Зарегистрироваться') {
            setTimeout(() => {
                document.querySelectorAll('#login-screen .input').forEach(input => {
                    input.classList.remove('error', 'success');
                });
            }, 100);
        }
        
        // Clear registration form when going back to login
        if (e.target.textContent === 'Назад к входу') {
            setTimeout(() => {
                document.querySelectorAll('#registration-screen .input').forEach(input => {
                    input.classList.remove('error', 'success');
                });
            }, 100);
        }
    });
}

// Utility Functions
// Show specific screen within app-screen
function showScreen(screenId) {
    // Only show screens within app-screen
    const appScreens = document.querySelectorAll('#app-screen .screen');
    appScreens.forEach(screen => {
        screen.classList.remove('active');
    });
    
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
    
    // Show/hide top navigation based on screen
    const topNav = document.getElementById('top-nav-tabs');
    if (['community-screen', 'edit-profile-screen'].includes(screenId)) {
        topNav.classList.add('hidden');
    } else {
        topNav.classList.remove('hidden');
    }
}

function getRandomColor() {
    const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16'];
    return colors[Math.floor(Math.random() * colors.length)];
}

function getCommunityInitials(name) {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
}

// Navigation within auth-screen
function showLoginPage() {
    console.log('Showing login page');
    const loginPage = document.getElementById('login-page');
    const registerPage = document.getElementById('register-page');
    
    if (loginPage) {
        loginPage.style.display = 'block';
    }
    if (registerPage) {
        registerPage.style.display = 'none';
    }
    
    // Clear forms
    clearLoginForm();
    clearRegistrationForm();
    
    // Focus on email input
    setTimeout(() => {
        const emailInput = document.getElementById('login-email');
        if (emailInput) {
            emailInput.focus();
        }
    }, 100);
}

function showRegisterPage() {
    console.log('Showing register page');
    const loginPage = document.getElementById('login-page');
    const registerPage = document.getElementById('register-page');
    
    if (loginPage) {
        loginPage.style.display = 'none';
    }
    if (registerPage) {
        registerPage.style.display = 'block';
    }
    
    // Reset role selection
    selectedRole = 'specialist';
    document.querySelectorAll('.role-tab').forEach(tab => tab.classList.remove('active'));
    const specialistTab = document.querySelector('[onclick="selectUserType(\'specialist\')"');
    if (specialistTab) {
        specialistTab.classList.add('active');
    }
    
    // Hide company field
    const companyField = document.getElementById('company-field');
    if (companyField) {
        companyField.style.display = 'none';
    }
    
    // Clear forms
    clearRegistrationForm();
    
    // Focus on first input
    setTimeout(() => {
        const firstInput = document.getElementById('reg-surname');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
}

// Clear login form
function clearLoginForm() {
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    
    if (emailInput) {
        emailInput.value = '';
        emailInput.classList.remove('error', 'success');
    }
    if (passwordInput) {
        passwordInput.value = '';
        passwordInput.classList.remove('error', 'success');
    }
    
    clearValidationStates();
}

// Clear registration form
function clearRegistrationForm() {
    const registerPageInputs = document.querySelectorAll('#register-page .input');
    registerPageInputs.forEach(input => {
        input.value = '';
        input.classList.remove('error', 'success');
    });
    clearValidationStates();
}

// Handle login from auth screen
function handleLogin() {
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const loginBtn = document.querySelector('#login-page .btn[onclick="handleLogin()"]');
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    // Clear previous validation states
    clearValidationStates();
    
    // Validation
    if (!validateRequired(email)) {
        setInputState('login-email', false, 'Пожалуйста, введите email адрес');
        emailInput.focus();
        return false;
    }
    
    if (!validateRequired(password)) {
        setInputState('login-password', false, 'Пожалуйста, введите пароль');
        passwordInput.focus();
        return false;
    }
    
    if (!validateEmail(email)) {
        setInputState('login-email', false, 'Введите корректный email адрес');
        emailInput.focus();
        return false;
    }
    
    // Show loading state
    setButtonLoading(loginBtn, true);
    
    // Simulate network delay
    setTimeout(() => {
        try {
            // Get users from database
            const users = getUsers();
            
            // Find user by email
            const user = users.find(u => u.email === email);
            
            if (!user) {
                setInputState('login-email', false, 'Пользователь с таким email не найден. Пожалуйста, зарегистрируйтесь.');
                setButtonLoading(loginBtn, false);
                emailInput.focus();
                return false;
            }
            
            // Check password
            if (user.password !== password) {
                setInputState('login-password', false, 'Неверный пароль. Попробуйте еще раз.');
                setButtonLoading(loginBtn, false);
                passwordInput.focus();
                passwordInput.select();
                return false;
            }
            
            // Successful login
            saveCurrentUser(user);
            
            // Clear form
            clearLoginForm();
            
            // Show success message
            showToast(`Добро пожаловать, ${user.firstName}!`, 'success');
            
            // Reset loading state
            setButtonLoading(loginBtn, false);
            
            // Navigate to main app
            setTimeout(() => {
                hideAuthScreen();
                showMainApp(user);
            }, 500);
            
            return true;
        } catch (error) {
            console.error('Login error:', error);
            showToast('Произошла ошибка. Попробуйте еще раз.', 'error');
            setButtonLoading(loginBtn, false);
            return false;
        }
    }, 500);
}

// Handle registration from auth screen
function handleRegister() {
    const registerBtn = document.querySelector('#register-page .btn[onclick="handleRegister()"]');
    
    // Get form values
    const surname = document.getElementById('reg-surname').value.trim();
    const name = document.getElementById('reg-name').value.trim();
    const patronymic = document.getElementById('reg-patronymic').value.trim();
    const country = document.getElementById('reg-country').value.trim();
    const city = document.getElementById('reg-city').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    const companyName = document.getElementById('reg-company')?.value.trim();
    
    // Clear previous validation states
    clearValidationStates();
    
    // Validation
    if (!validateRequired(surname)) {
        setInputState('reg-surname', false, 'Пожалуйста, введите фамилию');
        document.getElementById('reg-surname').focus();
        return false;
    }
    
    if (!validateRequired(name)) {
        setInputState('reg-name', false, 'Пожалуйста, введите имя');
        document.getElementById('reg-name').focus();
        return false;
    }
    
    if (!validateRequired(country)) {
        setInputState('reg-country', false, 'Пожалуйста, введите страну');
        document.getElementById('reg-country').focus();
        return false;
    }
    
    if (!validateRequired(city)) {
        setInputState('reg-city', false, 'Пожалуйста, введите город');
        document.getElementById('reg-city').focus();
        return false;
    }
    
    if (selectedRole === 'company' && !validateRequired(companyName)) {
        setInputState('reg-company', false, 'Пожалуйста, укажите название компании');
        document.getElementById('reg-company').focus();
        return false;
    }
    
    if (!validateRequired(email)) {
        setInputState('reg-email', false, 'Пожалуйста, введите email адрес');
        document.getElementById('reg-email').focus();
        return false;
    }
    
    if (!validateEmail(email)) {
        setInputState('reg-email', false, 'Введите корректный email адрес');
        document.getElementById('reg-email').focus();
        return false;
    }
    
    if (!validatePassword(password)) {
        setInputState('reg-password', false, 'Пароль должен содержать минимум 6 символов');
        document.getElementById('reg-password').focus();
        return false;
    }
    
    if (password !== confirmPassword) {
        setInputState('reg-confirm-password', false, 'Пароли не совпадают');
        document.getElementById('reg-confirm-password').focus();
        return false;
    }
    
    // Show loading state
    setButtonLoading(registerBtn, true);
    
    // Simulate network delay
    setTimeout(() => {
        try {
            // Get existing users
            const users = getUsers();
            
            // Check if email exists
            const emailExists = users.some(user => user.email === email);
            
            if (emailExists) {
                setInputState('reg-email', false, 'Пользователь с таким email уже зарегистрирован!');
                setButtonLoading(registerBtn, false);
                document.getElementById('reg-email').focus();
                return false;
            }
            
            // Create new user
            const newUser = {
                id: Date.now().toString(),
                firstName: name,
                lastName: surname,
                middleName: patronymic || '',
                country: country,
                city: city,
                email: email,
                password: password,
                username: generateUsername(name, surname),
                description: selectedRole === 'company' ? `Представитель компании ${companyName}` : '',
                university: '',
                company: companyName || '',
                userType: selectedRole || 'specialist',
                joinDate: new Date().toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }),
                skills: [],
                subscribedCommunities: [],
                stats: {
                    communities: 0,
                    cases: 0,
                    reputation: 0
                },
                name: `${name} ${surname}`,
                location: `${city}, ${country}`,
                status: selectedRole === 'company' ? 'Представитель компании' : 'Специалист'
            };
            
            // Add to users array
            users.push(newUser);
            
            // Save to database
            saveUsers(users);
            saveCurrentUser(newUser);
            
            // Clear form
            clearRegistrationForm();
            
            // Show success message
            showToast(`Регистрация успешна! Добро пожаловать, ${name}!`, 'success');
            
            // Reset loading state
            setButtonLoading(registerBtn, false);
            
            // Navigate to main app
            setTimeout(() => {
                hideAuthScreen();
                showMainApp(newUser);
            }, 500);
            
            return true;
        } catch (error) {
            console.error('Registration error:', error);
            showToast('Произошла ошибка при регистрации. Попробуйте еще раз.', 'error');
            setButtonLoading(registerBtn, false);
            return false;
        }
    }, 800);
}

// Legacy login function for backward compatibility
function login() {
    handleLogin();
}

// Legacy function that was here before
function legacyLogin() {
    return handleLogin();
}


// Legacy registration function for backward compatibility
function showRegistration() {
    showRegisterPage();
}

function selectUserType(type) {
    selectedRole = type;
    
    // Update tab appearance
    document.querySelectorAll('.role-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    if (type === 'specialist') {
        document.querySelector('[onclick="selectUserType(\'specialist\')"]').classList.add('active');
    } else {
        document.querySelector('[onclick="selectUserType(\'company\')"]').classList.add('active');
    }
    
    // Show/hide company name field
    const companyField = document.getElementById('company-field');
    if (type === 'company') {
        companyField.style.display = 'block';
    } else {
        companyField.style.display = 'none';
    }
}

// Legacy register function for backward compatibility
function register() {
    handleRegister();
}

// Legacy function for backward compatibility
function legacyRegister() {
    return handleRegister();
}

// Function that was previously here
function oldRegister() {
    return handleRegister();
}


// Legacy function for backward compatibility
function goBackToLogin() {
    showLoginPage();
}

// Get feed posts based on user subscriptions
function getFeedPosts() {
    // If user has no subscriptions, return empty array (will show welcome post in renderFeedPosts)
    if (userCommunities.length === 0) {
        return [];
    }
    
    // Get posts from subscribed communities
    let allPosts = [];
    userCommunities.forEach(communityId => {
        const community = communities.find(c => c.id === communityId);
        if (community && community.posts) {
            community.posts.forEach(post => {
                allPosts.push({
                    ...post,
                    communityId: community.id,
                    communityName: community.name,
                    communityAvatar: community.avatar
                });
            });
        }
    });
    
    // Sort by time (newest first)
    return allPosts.sort((a, b) => {
        if (a.time === 'Только что') return -1;
        if (b.time === 'Только что') return 1;
        return 0;
    });
}

// Get posts from user's communities
function getMyCommunityPosts() {
    let allPosts = [];
    userCommunities.forEach(communityId => {
        const community = communities.find(c => c.id === communityId);
        if (community && community.posts) {
            community.posts.forEach(post => {
                allPosts.push({
                    ...post,
                    communityId: community.id,
                    communityName: community.name,
                    communityAvatar: community.avatar
                });
            });
        }
    });
    return allPosts;
}

// Render Feed Posts
function renderFeedPosts() {
    const container = document.getElementById('feed-posts-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    const feedPosts = getFeedPosts();
    
    if (feedPosts.length === 0) {
        if (userCommunities.length === 0) {
            // No subscriptions - show welcome post
            const postCard = createFeedPostCard(welcomePost);
            container.appendChild(postCard);
        } else {
            // Has subscriptions but no posts
            container.innerHTML = `
                <div class="feed-empty">
                    <div class="feed-empty-title">Пока нет постов</div>
                    <div class="feed-empty-text">В ваших сообществах пока нет новых постов.</div>
                </div>
            `;
        }
        return;
    }
    
    feedPosts.forEach(post => {
        const postCard = createFeedPostCard(post);
        container.appendChild(postCard);
    });
}

function openCommunity(communityId) {
    currentCommunity = communities.find(c => c.id === communityId);
    if (!currentCommunity) return;
    
    // Update community detail card
    document.getElementById('detail-avatar').textContent = currentCommunity.avatar;
    document.getElementById('detail-avatar').style.background = getCommunityColor(currentCommunity.category);
    document.getElementById('detail-direction').textContent = currentCommunity.category;
    document.getElementById('detail-name').textContent = currentCommunity.name;
    document.getElementById('detail-description').textContent = currentCommunity.description;
    document.getElementById('detail-members').textContent = `${currentCommunity.members.toLocaleString()} участников`;
    
    // Update subscription button
    const joinBtn = document.getElementById('join-btn');
    const isSubscribed = userCommunities.includes(communityId);
    joinBtn.textContent = isSubscribed ? 'Отписаться' : 'Подписаться';
    joinBtn.className = isSubscribed ? 'community-action-btn subscribed' : 'community-action-btn';
    
    renderCases();
    renderCommunityPosts();
    showScreen('community-screen');
}

function renderCases() {
    const container = document.getElementById('cases-carousel');
    if (!container || !currentCommunity) return;
    
    container.innerHTML = '';
    
    if (currentCommunity.cases.length === 0) {
        container.innerHTML = '<div style="color: #64748b; text-align: center; padding: 20px;">Нет актуальных кейсов</div>';
        return;
    }
    
    currentCommunity.cases.forEach(caseItem => {
        const caseCard = createCaseCarouselCard(caseItem);
        container.appendChild(caseCard);
    });
}

function renderCommunityPosts() {
    const container = document.getElementById('community-posts-list');
    if (!container || !currentCommunity) return;
    
    container.innerHTML = '';
    
    if (currentCommunity.posts.length === 0) {
        container.innerHTML = '<div style="color: #64748b; text-align: center; padding: 20px;">Нет постов в сообществе</div>';
        return;
    }
    
    currentCommunity.posts.forEach(post => {
        const postCard = createFeedPostCard({
            ...post,
            communityId: currentCommunity.id,
            communityName: currentCommunity.name,
            communityAvatar: currentCommunity.avatar
        });
        container.appendChild(postCard);
    });
}

function toggleJoin() {
    if (!currentCommunity) return;
    
    const isSubscribed = userCommunities.includes(currentCommunity.id);
    const joinBtn = document.getElementById('join-btn');
    
    if (isSubscribed) {
        userCommunities = userCommunities.filter(id => id !== currentCommunity.id);
        joinBtn.textContent = 'Подписаться';
        joinBtn.className = 'community-action-btn';
    } else {
        userCommunities.push(currentCommunity.id);
        joinBtn.textContent = 'Отписаться';
        joinBtn.className = 'community-action-btn subscribed';
    }
    
    // Update stats
    userProfile.stats.communities = userCommunities.length;
}

function applyToCase() {
    alert('Заявка подана! Представитель компании свяжется с вами в ближайшее время.');
}

// Top Tab Navigation
function updateTopNavigation(activeTab) {
    document.querySelectorAll('.top-nav-tabs .nav-tab').forEach(tab => tab.classList.remove('active'));
    
    switch(activeTab) {
        case 'feed':
            document.querySelector('[onclick="showFeedTab()"]').classList.add('active');
            break;
        case 'search':
            document.querySelector('[onclick="showSearchTab()"]').classList.add('active');
            break;
        case 'communities':
            document.querySelector('[onclick="showMyCommunitiesTab()"]').classList.add('active');
            break;
        case 'profile':
            document.querySelector('[onclick="showProfileTab()"]').classList.add('active');
            break;
    }
}

function showTabContent(activeContentId) {
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(activeContentId).classList.add('active');
}

// Tab Navigation Functions
function showFeedTab() {
    showScreen('main-content');
    updateTopNavigation('feed');
    showTabContent('feed-content');
    renderFeedPosts();
}

function showSearchTab() {
    showScreen('main-content');
    updateTopNavigation('search');
    showTabContent('search-content');
    renderSearchCommunities();
    // Focus search input
    setTimeout(() => {
        const searchInput = document.getElementById('search-input-main');
        if (searchInput) searchInput.focus();
    }, 100);
}

function showMyCommunitiesTab() {
    showScreen('main-content');
    updateTopNavigation('communities');
    showTabContent('my-communities-content');
    renderMyCommunitiesPosts();
}

function showProfileTab() {
    showScreen('main-content');
    updateTopNavigation('profile');
    showTabContent('profile-content');
    renderProfileMain();
}

// Legacy functions for backward compatibility
function showFeed() {
    showFeedTab();
}

function showSearch() {
    showSearchTab();
}

function showMyCommunities() {
    showMyCommunitiesTab();
}

function showProfile() {
    showProfileTab();
}



// My Communities
function renderMyCommunities() {
    const container = document.getElementById('my-communities-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    const myCommunities = communities.filter(c => userCommunities.includes(c.id));
    
    if (myCommunities.length === 0) {
        container.innerHTML = '<div class="text-center" style="color: #64748b; margin-top: 40px; padding: 20px;">Вы пока не состоите ни в одном сообществе</div>';
        return;
    }
    
    myCommunities.forEach(community => {
        const communityCard = createCommunityCard(community);
        container.appendChild(communityCard);
    });
}

// Render My Communities - Show community cards, not posts
function renderMyCommunitiesPosts() {
    const container = document.getElementById('my-communities-posts-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Check if user has any subscribed communities
    if (userCommunities.length === 0) {
        container.innerHTML = `
            <div class="my-communities-empty">
                <div class="my-communities-empty-title">У вас пока нет сообществ</div>
            </div>
        `;
        return;
    }
    
    // Show community cards, not posts
    const myCommunities = communities.filter(c => userCommunities.includes(c.id));
    
    myCommunities.forEach(community => {
        const communityCard = createMyCommunityCard(community);
        container.appendChild(communityCard);
    });
}

// Search Communities
function renderSearchCommunities(filter = 'Все', searchTerm = '') {
    const container = document.getElementById('search-communities-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    let filteredCommunities = communities;
    
    if (filter !== 'Все') {
        filteredCommunities = communities.filter(c => c.category === filter);
    }
    
    if (searchTerm) {
        filteredCommunities = filteredCommunities.filter(c => 
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    filteredCommunities.forEach(community => {
        const communityCard = createSearchCommunityCard(community);
        container.appendChild(communityCard);
    });
}

// Profile
function renderProfile() {
    // Update profile information
    const nameEl = document.getElementById('profile-name');
    if (nameEl) nameEl.textContent = userProfile.name;
    
    const usernameEl = document.getElementById('profile-username');
    if (usernameEl) usernameEl.textContent = '@' + userProfile.username;
    
    const descEl = document.getElementById('profile-description');
    if (descEl) descEl.textContent = userProfile.description;
    
    // Update profile info
    const locationEl = document.getElementById('profile-location');
    if (locationEl) locationEl.textContent = userProfile.location;
    
    const emailEl = document.getElementById('profile-email');
    if (emailEl) emailEl.textContent = userProfile.email;
    
    const universityEl = document.getElementById('profile-university');
    if (universityEl) universityEl.textContent = userProfile.university;
    
    const joinDateEl = document.getElementById('profile-join-date');
    if (joinDateEl) joinDateEl.textContent = userProfile.joinDate;
    
    const statusEl = document.getElementById('profile-status');
    if (statusEl) statusEl.textContent = 'Статус: ' + userProfile.status;
    
    // Update stats
    const communitiesStatEl = document.getElementById('stat-communities');
    if (communitiesStatEl) communitiesStatEl.textContent = userProfile.stats.communities;
    
    const casesStatEl = document.getElementById('stat-cases');
    if (casesStatEl) casesStatEl.textContent = userProfile.stats.cases;
    
    const reputationStatEl = document.getElementById('stat-reputation');
    if (reputationStatEl) reputationStatEl.textContent = userProfile.stats.reputation;
    
    // Render skills
    const skillsContainer = document.getElementById('profile-skills');
    if (skillsContainer) {
        skillsContainer.innerHTML = '';
        userProfile.skills.forEach(skill => {
            const skillSpan = document.createElement('span');
            skillSpan.className = 'skill-item';
            skillSpan.textContent = skill;
            skillsContainer.appendChild(skillSpan);
        });
    }
    
    // Render achievements
    const achievementsContainer = document.getElementById('profile-achievements');
    if (achievementsContainer) {
        achievementsContainer.innerHTML = '';
        userProfile.achievements.forEach(achievement => {
            const achievementCard = createAchievementCard(achievement);
            achievementsContainer.appendChild(achievementCard);
        });
    }
}

function renderProfileMain() {
    // Update profile information in main tab
    const nameEl = document.getElementById('profile-name-main');
    if (nameEl) nameEl.textContent = userProfile.name;
    
    const usernameEl = document.getElementById('profile-username-main');
    if (usernameEl) usernameEl.textContent = '@' + userProfile.username;
    
    const descEl = document.getElementById('profile-description-main');
    if (descEl) descEl.textContent = userProfile.description;
    
    // Update profile info
    const locationEl = document.getElementById('profile-location-main');
    if (locationEl) locationEl.textContent = `📍 ${userProfile.city}, ${userProfile.country}`;
    
    const emailEl = document.getElementById('profile-email-main');
    if (emailEl) emailEl.textContent = userProfile.email;
    
    const universityEl = document.getElementById('profile-university-main');
    if (universityEl) universityEl.textContent = userProfile.university;
    
    const joinDateEl = document.getElementById('profile-join-date-main');
    if (joinDateEl) joinDateEl.textContent = userProfile.joinDate;
    
    const statusEl = document.getElementById('profile-status-main');
    if (statusEl) statusEl.textContent = 'Статус: ' + userProfile.status;
    
    // Update stats
    const communitiesStatEl = document.getElementById('stat-communities-main');
    if (communitiesStatEl) communitiesStatEl.textContent = userProfile.stats.communities;
    
    const casesStatEl = document.getElementById('stat-cases-main');
    if (casesStatEl) casesStatEl.textContent = userProfile.stats.cases;
    
    const reputationStatEl = document.getElementById('stat-reputation-main');
    if (reputationStatEl) reputationStatEl.textContent = userProfile.stats.reputation;
    
    // Render skills
    const skillsContainer = document.getElementById('profile-skills-main');
    if (skillsContainer) {
        skillsContainer.innerHTML = '';
        userProfile.skills.forEach(skill => {
            const skillSpan = document.createElement('span');
            skillSpan.className = 'skill-item';
            skillSpan.textContent = skill;
            skillsContainer.appendChild(skillSpan);
        });
    }
    
    // Render achievements
    const achievementsContainer = document.getElementById('profile-achievements-main');
    if (achievementsContainer) {
        achievementsContainer.innerHTML = '';
        userProfile.achievements.forEach(achievement => {
            const achievementCard = createAchievementCard(achievement);
            achievementsContainer.appendChild(achievementCard);
        });
    }
}

function showEditProfile() {
    showScreen('edit-profile-screen');
    
    // Pre-fill form with current data
    document.getElementById('edit-name').value = userProfile.name;
    document.getElementById('edit-location').value = userProfile.location;
    document.getElementById('edit-email').value = userProfile.email;
    document.getElementById('edit-university').value = userProfile.university;
    document.getElementById('edit-description').value = userProfile.description;
    
    renderSkillsEditor();
}

function renderSkillsEditor() {
    // Update selected skills display
    const selectedContainer = document.getElementById('selected-skills');
    if (selectedContainer) {
        selectedContainer.innerHTML = '';
        userSkills.forEach(skill => {
            const skillSpan = document.createElement('span');
            skillSpan.className = 'skill-item';
            skillSpan.innerHTML = `${skill} <span onclick="removeSkill('${skill}')" style="margin-left: 8px; cursor: pointer; font-weight: bold;">&times;</span>`;
            selectedContainer.appendChild(skillSpan);
        });
    }
    
    // Update skills selector
    const selectorContainer = document.getElementById('skills-selector');
    if (selectorContainer) {
        selectorContainer.innerHTML = '';
        allSkills.forEach(skill => {
            if (!userSkills.includes(skill)) {
                const checkboxDiv = document.createElement('div');
                checkboxDiv.className = 'skill-checkbox';
                checkboxDiv.innerHTML = `
                    <input type="checkbox" id="skill-${skill}" value="${skill}" onchange="toggleSkill('${skill}')">
                    <label for="skill-${skill}">${skill}</label>
                `;
                selectorContainer.appendChild(checkboxDiv);
            }
        });
    }
}

function removeSkill(skill) {
    userSkills = userSkills.filter(s => s !== skill);
    renderSkillsEditor();
}

function toggleSkill(skill) {
    const checkbox = document.getElementById(`skill-${skill}`);
    if (checkbox.checked && !userSkills.includes(skill)) {
        userSkills.push(skill);
        renderSkillsEditor();
    }
}

function saveProfile() {
    // Update profile with form data
    userProfile.name = document.getElementById('edit-name').value;
    userProfile.location = document.getElementById('edit-location').value;
    userProfile.email = document.getElementById('edit-email').value;
    userProfile.university = document.getElementById('edit-university').value;
    userProfile.description = document.getElementById('edit-description').value;
    userProfile.skills = [...userSkills];
    
    alert('Профиль успешно сохранён!');
    showProfileTab();
}

// Screen navigation
function goBack() {
    // Simple back navigation - you can make this more sophisticated
    showFeedTab();
}

function goBackFromCommunity() {
    showFeedTab();
}

function goBackToProfile() {
    showProfileTab();
}

// Logout function with proper confirmation (triggered by logout button in profile)
function logout() {
    console.log('Logout button clicked from profile tab');
    
    // Show confirmation dialog
    const confirmed = confirm('Вы уверены, что хотите выйти из аккаунта?');
    
    if (!confirmed) {
        console.log('User cancelled logout');
        return;
    }
    
    console.log('User confirmed logout');
    
    // Clear current user from in-memory database
    clearCurrentUser();
    
    // Reset local variables
    currentUser = null;
    userCommunities = [];
    isNewUser = true;
    selectedRole = 'specialist';
    
    // Reset profile to defaults
    Object.assign(userProfile, {
        subscribedCommunities: [],
        stats: { communities: 0, cases: 0, reputation: 0 },
        name: '',
        email: '',
        username: ''
    });
    
    // Hide main app and show auth screen (login page)
    document.getElementById('app-screen').style.display = 'none';
    showAuthScreen(); // This will show login page by default
    
    // Clear any forms
    clearLoginForm();
    clearRegistrationForm();
    
    // Show success message
    showToast('Вы успешно вышли из аккаунта', 'info');
    
    console.log('User logged out successfully, redirected to login page');
}

