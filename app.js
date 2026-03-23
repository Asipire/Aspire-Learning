// Aspire Learning - App Engine

// Initial State
let currentUser = null;
let currentRole = 'student';
let courses = JSON.parse(localStorage.getItem('aspire_courses')) || [
    { id: 1, title: 'Introduction to Physics', category: 'Class 9', video: 'https://player.vimeo.com/video/517044648', notes: '#', author: 'Dr. Smith' },
    { id: 2, title: 'Calculus Fundamentals', category: 'B.Tech', video: 'https://player.vimeo.com/video/137857207', notes: '#', author: 'Prof. Miller' },
    { id: 3, title: 'English Grammar Basics', category: 'Class 10', video: 'https://player.vimeo.com/video/140183058', notes: '#', author: 'Ms. Alice' }
];

// View Controller
function showView(viewId) {
    const views = ['home-view', 'auth-view', 'dashboard-view'];
    views.forEach(v => {
        document.getElementById(v).classList.add('hidden');
    });

    document.getElementById(`${viewId}-view`).classList.remove('hidden');

    // Update Nav
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.innerText.toLowerCase() === viewId) link.classList.add('active');
    });

    // Reset layout specifics
    if (viewId === 'dashboard') {
        renderDashboard();
    }
}

// Auth Logic
function selectRole(role) {
    currentRole = role;
    document.getElementById('role-student').classList.remove('active');
    document.getElementById('role-teacher').classList.remove('active');
    document.getElementById(`role-${role}`).classList.add('active');
}

function login() {
    const emailInput = document.getElementById('email').value;
    if (!emailInput) {
        alert("Please enter a valid email");
        return;
    }

    currentUser = {
        email: emailInput,
        role: currentRole,
        name: emailInput.split('@')[0]
    };

    // Update UI
    document.getElementById('user-info').classList.remove('hidden');
    document.getElementById('user-name-display').innerText = currentUser.name;
    document.querySelector('a[onclick="showView(\'auth\')"]').classList.add('hidden');

    showView('dashboard');
}

function logout() {
    currentUser = null;
    document.getElementById('user-info').classList.add('hidden');
    document.querySelector('a[onclick="showView(\'auth\')"]').classList.remove('hidden');
    showView('home');
}

// Dashboard Logic
function renderDashboard() {
    const dashTitle = document.getElementById('dashboard-title');
    const teacherActions = document.getElementById('teacher-actions');
    const courseSelector = document.getElementById('course-selector');

    dashTitle.innerText = `${currentRole.charAt(0).toUpperCase() + currentRole.slice(1)} Dashboard`;

    if (currentRole === 'teacher') {
        teacherActions.classList.remove('hidden');
        renderCourses('all'); // Show all for teacher to manage
    } else {
        teacherActions.classList.add('hidden');
        courseSelector.classList.remove('hidden');
        document.getElementById('dashboard-content').innerHTML = `
            <div class="empty-state">
                <i data-lucide="info"></i>
                <p>Select a category above to view courses</p>
            </div>`;
        lucide.createIcons();
    }
}

function loadCategory(category) {
    renderCourses(category);
}

function renderCourses(filter) {
    const container = document.getElementById('dashboard-content');
    container.innerHTML = '';

    const filteredCourses = filter === 'all' ? courses : courses.filter(c => c.category === filter);

    if (filteredCourses.length === 0) {
        container.innerHTML = `<p class="empty-msg">No courses found in this category.</p>`;
        return;
    }

    filteredCourses.forEach(course => {
        const card = document.createElement('div');
        card.className = 'glass-card content-card';
        card.innerHTML = `
            <div class="video-thumb">
                <iframe src="${course.video}" style="width:100%;height:100%;border-radius:8px;" frameborder="0" allowfullscreen></iframe>
            </div>
            <div class="card-details">
                <span class="badge sm">${course.category}</span>
                <h4 class="course-title-card">${course.title}</h4>
                <p class="instructor">By ${course.author}</p>
                <a href="${course.notes}" class="note-link"><i data-lucide="file-text"></i> Download Notes</a>
            </div>
        `;
        container.appendChild(card);
    });
    lucide.createIcons();
}

// Teacher Course Creation
function openCreateCourseModal() {
    document.getElementById('modal-container').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal-container').classList.add('hidden');
}

function createCourse() {
    const title = document.getElementById('course-title').value;
    const category = document.getElementById('course-category').value;
    const video = document.getElementById('course-video').value;
    const notes = document.getElementById('course-notes').value;

    if (!title || !video) {
        alert("Title and Video URL are required.");
        return;
    }

    const newCourse = {
        id: Date.now(),
        title,
        category,
        video: convertToEmbed(video),
        notes: notes || '#',
        author: currentUser.name
    };

    courses.push(newCourse);
    localStorage.setItem('aspire_courses', JSON.stringify(courses));
    
    closeModal();
    renderCourses('all');
    
    // Clear form
    document.getElementById('course-title').value = '';
    document.getElementById('course-video').value = '';
    document.getElementById('course-notes').value = '';
}

function convertToEmbed(url) {
    if (url.includes('youtube.com/watch?v=')) {
        return url.replace('watch?v=', 'embed/');
    }
    return url;
}

// Initial Run
window.onload = () => {
    // Check for existing session if desired (omitted for now for clean start)
    showView('home');
};
