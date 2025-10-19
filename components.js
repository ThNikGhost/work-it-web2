// UI Component Functions

// Create search community card component
function createSearchCommunityCard(community) {
    const isSubscribed = userCommunities.includes(community.id);
    const communityDiv = document.createElement('div');
    communityDiv.className = 'search-community-card';
    communityDiv.onclick = (e) => {
        // Prevent opening community when clicking subscribe button
        if (e.target.classList.contains('community-subscribe-btn')) {
            e.stopPropagation();
            return;
        }
        openCommunity(community.id);
    };
    
    communityDiv.innerHTML = `
        <div class="community-card-layout">
            <div class="community-avatar" style="background: ${getCommunityColor(community.category)}">${community.avatar}</div>
            <div class="community-info">
                <div class="community-header">
                    <div class="community-direction-badge">${community.category}</div>
                    <button class="community-subscribe-btn ${isSubscribed ? 'subscribed' : ''}" onclick="toggleCommunitySubscription(${community.id})">
                        ${isSubscribed ? 'Отписаться' : 'Подписаться'}
                    </button>
                </div>
                <div class="community-name">${community.name}</div>
                <div class="community-description">${community.description}</div>
                <div class="community-members-count">${community.members.toLocaleString()} участников</div>
            </div>
        </div>
    `;
    
    return communityDiv;
}

// Create feed post card component  
function createFeedPostCard(post) {
    const postDiv = document.createElement('div');
    postDiv.className = 'feed-post';
    
    postDiv.innerHTML = `
        <div class="post-header">
            <div class="post-community-avatar" style="background: ${getCommunityColor(getCommunityById(post.communityId)?.category || 'default')}">${post.communityAvatar}</div>
            <div class="post-info">
                <div class="post-community-name">${post.communityName}</div>
                <div class="post-time">${post.time}</div>
            </div>
        </div>
        <div class="post-content">${post.content}</div>
        ${post.image ? `<img src="${post.image}" alt="Изображение к посту" class="post-image">` : ''}
        <div class="post-actions">
            <button class="post-action ${post.liked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                ❤️ ${post.likes || 0}
            </button>
            <button class="post-action">
                💬 ${post.comments || 0}
            </button>
            <button class="post-action">
                ↗️
            </button>
        </div>
    `;
    
    return postDiv;
}

// Create case card component for carousel
function createCaseCarouselCard(caseItem) {
    const caseDiv = document.createElement('div');
    caseDiv.className = 'case-card-carousel';
    
    const difficultyClass = {
        'Легко': 'difficulty-easy',
        'Среднее': 'difficulty-medium',
        'Сложно': 'difficulty-hard'
    }[caseItem.difficulty] || 'difficulty-medium';
    
    const skillsHtml = caseItem.skills.map(skill => 
        `<span class="case-skill-tag">${skill}</span>`
    ).join('');
    
    caseDiv.innerHTML = `
        <div class="case-title">${caseItem.name}</div>
        <div class="case-description">${caseItem.description}</div>
        <div class="case-difficulty-badge ${difficultyClass}">${caseItem.difficulty}</div>
        <div class="case-skills-title">Минимальные навыки:</div>
        <div class="case-skills-list">${skillsHtml}</div>
        <div class="case-deadline">📅 ${caseItem.deadline}</div>
        <button class="case-apply-btn" onclick="applyToCase()">Подать заявку</button>
    `;
    
    return caseDiv;
}

// Create achievement card component
function createAchievementCard(achievement) {
    const achievementDiv = document.createElement('div');
    achievementDiv.className = 'achievement';
    
    achievementDiv.innerHTML = `
        <div class="achievement-header">
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-name">${achievement.name}</div>
        </div>
        <div class="achievement-description">${achievement.description}</div>
    `;
    
    return achievementDiv;
}

// Create modal component
function createModal(title, subtitle, content) {
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    
    modalOverlay.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <div>
                    <div class="modal-title">${title}</div>
                    ${subtitle ? `<div class="modal-subtitle">${subtitle}</div>` : ''}
                </div>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-content">
                ${content}
            </div>
        </div>
    `;
    
    document.body.appendChild(modalOverlay);
    return modalOverlay;
}

// Close modal
function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

// Create case creation modal
function showCreateCaseModal() {
    const skillsOptions = allSkills.map(skill => 
        `<label class="skill-checkbox"><input type="checkbox" value="${skill}"> ${skill}</label>`
    ).join('');
    
    const content = `
        <div class="form-group">
            <label class="label">Название кейса</label>
            <input type="text" class="input" placeholder="Введите название кейса..." id="modal-case-title">
        </div>
        
        <div class="form-group">
            <label class="label">Описание кейса</label>
            <textarea class="textarea" placeholder="Опишите детали кейса..." id="modal-case-description"></textarea>
        </div>
        
        <div class="form-group">
            <label class="label">Сложность кейса</label>
            <div class="difficulty-options">
                <button type="button" class="difficulty-btn" data-difficulty="Легко">Легко</button>
                <button type="button" class="difficulty-btn active" data-difficulty="Среднее">Среднее</button>
                <button type="button" class="difficulty-btn" data-difficulty="Сложно">Сложно</button>
            </div>
        </div>
        
        <div class="form-group">
            <label class="label">Минимальные навыки</label>
            <div class="skills-grid">
                ${skillsOptions}
            </div>
        </div>
        
        <div class="form-group">
            <label class="label">Дата окончания кейса</label>
            <input type="date" class="input" id="modal-case-deadline">
        </div>
        
        <div class="flex gap-16">
            <button class="btn" onclick="publishCase()">Опубликовать кейс</button>
            <button class="btn btn-secondary" onclick="closeModal()">Отмена</button>
        </div>
    `;
    
    const modal = createModal('Создание кейса', 'Дизайнеры и творцы', content);
    
    // Add difficulty button handlers
    modal.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            modal.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Create post creation modal
function showCreatePostModal() {
    const content = `
        <div class="form-group">
            <label class="label">Текст поста</label>
            <textarea class="textarea" placeholder="Поделитесь новостями..." id="modal-post-content" maxlength="280"></textarea>
            <div class="char-count">0 символов</div>
        </div>
        
        <div class="form-group image-section">
            <label class="label">Изображение (необязательно)</label>
            <div class="image-url-input">
                <input type="url" class="input" placeholder="URL изображения" id="modal-post-image" style="margin-bottom: 0;">
                <button type="button" class="add-image-btn">Добавить</button>
                <button type="button" class="cancel-image-btn">Отменить</button>
            </div>
        </div>
        
        <div class="flex gap-16">
            <button class="btn" onclick="publishPost()">Опубликовать</button>
            <button class="btn btn-secondary" onclick="closeModal()">Отмена</button>
        </div>
    `;
    
    const modal = createModal('Новый пост', 'Дизайнеры и творцы', content);
    
    // Add character counter
    const textarea = modal.querySelector('#modal-post-content');
    const charCount = modal.querySelector('.char-count');
    
    textarea.addEventListener('input', function() {
        charCount.textContent = `${this.value.length} символов`;
    });
}

// Get community color based on category
function getCommunityColor(category) {
    const colors = {
        'Технологии и IT': '#3b82f6',
        'Дизайн и творчество': '#f59e0b', 
        'Маркетинг': '#ef4444',
        'Бизнес': '#10b981',
        'Генная инженерия': '#8b5cf6',
        'Радиотехника': '#06b6d4',
        'Образование': '#84cc16'
    };
    return colors[category] || '#6b7280';
}

// Create my community card component
function createMyCommunityCard(community) {
    const communityDiv = document.createElement('div');
    communityDiv.className = 'search-community-card';
    communityDiv.onclick = () => openCommunity(community.id);
    
    communityDiv.innerHTML = `
        <div class="community-card-layout">
            <div class="community-avatar" style="background: ${getCommunityColor(community.category)}">${community.avatar}</div>
            <div class="community-info">
                <div class="community-header">
                    <div class="community-direction-badge">${community.category}</div>
                    <button class="community-subscribe-btn subscribed" onclick="event.stopPropagation(); toggleCommunitySubscription(${community.id})">
                        Отписаться
                    </button>
                </div>
                <div class="community-name">${community.name}</div>
                <div class="community-description">${community.description}</div>
                <div class="community-members-count">${community.members.toLocaleString()} участников</div>
            </div>
        </div>
    `;
    
    return communityDiv;
}

// Helper function to get community by ID
function getCommunityById(id) {
    return communities.find(c => c.id === id);
}

// Toggle community subscription
function toggleCommunitySubscription(communityId) {
    const isSubscribed = userCommunities.includes(communityId);
    
    if (isSubscribed) {
        userCommunities = userCommunities.filter(id => id !== communityId);
        userProfile.stats.communities = Math.max(0, userProfile.stats.communities - 1);
    } else {
        userCommunities.push(communityId);
        userProfile.stats.communities += 1;
        // User is no longer new once they subscribe to something
        isNewUser = false;
    }
    
    // Update user profile subscribed communities
    userProfile.subscribedCommunities = [...userCommunities];
    currentUser.subscribedCommunities = [...userCommunities];
    currentUser.stats.communities = userProfile.stats.communities;
    
    // Save to in-memory database
    if (currentUser) {
        saveCurrentUser(currentUser);
        
        // Update user in users array
        const users = getUsers();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex >= 0) {
            users[userIndex] = { ...currentUser };
            saveUsers(users);
        }
    }
    
    // Re-render the search page
    renderSearchCommunities();
}

// Toggle post like
function toggleLike(postId) {
    // Find and update the post
    communities.forEach(community => {
        const post = community.posts.find(p => p.id === postId);
        if (post) {
            if (post.liked) {
                post.likes = Math.max(0, post.likes - 1);
                post.liked = false;
            } else {
                post.likes += 1;
                post.liked = true;
            }
        }
    });
    
    // Re-render current tab
    const activeTab = document.querySelector('.nav-tab.active');
    if (activeTab) {
        const tabText = activeTab.textContent.trim();
        if (tabText === 'Лента') {
            renderFeedPosts();
        } else if (tabText === 'Мои сообщества') {
            renderMyCommunitiesPosts();
        }
    }
}

// Publish case from modal
function publishCase() {
    const title = document.getElementById('modal-case-title').value;
    const description = document.getElementById('modal-case-description').value;
    const difficulty = document.querySelector('.difficulty-btn.active')?.dataset.difficulty;
    const deadline = document.getElementById('modal-case-deadline').value;
    
    // Get selected skills
    const selectedSkills = [];
    document.querySelectorAll('.skills-grid input:checked').forEach(checkbox => {
        selectedSkills.push(checkbox.value);
    });
    
    if (title && description && difficulty && deadline) {
        const community = communities.find(c => c.id === currentCommunity.id);
        if (community) {
            const newCase = {
                name: title,
                description,
                difficulty,
                skills: selectedSkills,
                deadline: `до ${new Date(deadline).toLocaleDateString('ru-RU')}`
            };
            
            community.cases.unshift(newCase);
            closeModal();
            renderCases();
        }
    } else {
        alert('Пожалуйста, заполните все обязательные поля');
    }
}

// Publish post from modal
function publishPost() {
    const content = document.getElementById('modal-post-content').value;
    const imageUrl = document.getElementById('modal-post-image').value;
    
    if (content) {
        const community = communities.find(c => c.id === currentCommunity.id);
        if (community) {
            const newPost = {
                id: Date.now(), // Simple ID generation
                communityName: community.name,
                communityAvatar: community.avatar,
                time: "Только что",
                content,
                image: imageUrl || null,
                likes: 0,
                comments: 0,
                liked: false
            };
            
            community.posts.unshift(newPost);
            closeModal();
            renderCommunityPosts();
        }
    } else {
        alert('Пожалуйста, введите текст поста');
    }
}