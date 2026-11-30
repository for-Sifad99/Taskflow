
const authScreen = document.getElementById("auth-screen");
const workspace = document.getElementById("workspace");

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const loginTab = document.getElementById("show-login");
const signupTab = document.getElementById("show-signup");

const sidebar = document.querySelector(".sidebar");
const menuToggle = document.getElementById("menu-toggle");
const signOutButton = document.getElementById("sign-out-button");

const taskModal = document.getElementById("task-modal");
const taskForm = document.getElementById("task-form");
const taskModalTitle = document.getElementById("task-modal-title");
const addTaskButton = document.getElementById("add-task-button");
const closeTaskModalButton = document.getElementById("close-task-modal");
const cancelTaskButton = document.getElementById("cancel-task-button");
const taskIdInput = document.getElementById("task-id");
const taskFormMessage = document.getElementById("task-form-message");

const STORAGE_KEYS = {
    users: "taskflow_users",
    currentUser: "taskflow_current_user",
    tasks: "taskflow_tasks"
};

let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];
let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser)) || null;
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];

let activeTaskFilter = "all";
let searchQuery = "";
let selectedTaskId = null;

function saveUsers() {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function saveCurrentUser() {
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

function showMessage(element, message, type = "error") {
    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
}

function clearMessage(element) {
    if (!element) return;

    element.textContent = "";
    element.className = "form-message";
}

function showToast(message, type = "success") {
    const toastContainer = document.getElementById("toast-container");

    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function getCurrentUserTasks() {
    if (!currentUser) return [];

    return tasks.filter(task => task.userId === currentUser.id);
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatDate(date) {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function getInitials(name) {
    return name
        .split(" ")
        .map(part => part.charAt(0))
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function switchAuthTab(tab) {
    const isLogin = tab === "login";

    loginTab?.classList.toggle("active", isLogin);
    signupTab?.classList.toggle("active", !isLogin);

    if (loginForm) loginForm.hidden = !isLogin;
    if (signupForm) signupForm.hidden = isLogin;

    clearMessage(document.getElementById("login-message"));
    clearMessage(document.getElementById("signup-message"));
}

loginTab?.addEventListener("click", () => {
    switchAuthTab("login");
});

signupTab?.addEventListener("click", () => {
    switchAuthTab("signup");
});

signupForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("signup-username").value.trim();
    const email = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById("signup-confirm-password").value;
    const message = document.getElementById("signup-message");

    clearMessage(message);

    if (!username || !email || !password || !confirmPassword) {
        showMessage(message, "Please fill in all fields.");
        return;
    }

    if (!isValidEmail(email)) {
        showMessage(message, "Please enter a valid email address.");
        return;
    }

    if (password.length < 6) {
        showMessage(message, "Password must be at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage(message, "Passwords do not match.");
        return;
    }

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        showMessage(message, "An account with this email already exists.");
        return;
    }

    const newUser = {
        id: generateId(),
        username,
        email,
        password,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers();

    signupForm.reset();
    switchAuthTab("login");

    showMessage(
        document.getElementById("login-message"),
        "Account created successfully. You can now log in.",
        "success"
    );
});

function showWorkspace() {
    if (authScreen) authScreen.hidden = true;
    if (workspace) workspace.hidden = false;

    const headerUsername = document.getElementById("header-username");
    const welcomeUsername = document.getElementById("welcome-username");

    if (headerUsername) {
        headerUsername.textContent = currentUser.username;
    }

    if (welcomeUsername) {
        welcomeUsername.textContent = currentUser.username;
    }
}

function showAuthScreen() {
    if (workspace) workspace.hidden = true;
    if (authScreen) authScreen.hidden = false;

    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.currentUser);

    switchAuthTab("login");
}

loginForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const message = document.getElementById("login-message");

    clearMessage(message);

    const user = users.find(
        item => item.email === email && item.password === password
    );

    if (!user) {
        showMessage(message, "Invalid email or password.");
        return;
    }

    currentUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
    };

    saveCurrentUser();
    loginForm.reset();

    showWorkspace();
    navigateToPage("dashboard-page");

    showToast(`Welcome back, ${currentUser.username}!`);
});

function logout() {
    showAuthScreen();
    showToast("You have been logged out.");
}

signOutButton?.addEventListener("click", logout);

function restoreSession() {
    if (currentUser) {
        showWorkspace();
        navigateToPage("dashboard-page");
    } else {
        showAuthScreen();
    }
}

function navigateToPage(pageId) {
    const pages = document.querySelectorAll(".page");
    const navLinks = document.querySelectorAll(".sidebar-nav a[data-page]");

    pages.forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    if (window.innerWidth <= 768) {
        sidebar?.classList.remove("open");
    }
}

document.querySelectorAll(".sidebar-nav a[data-page]").forEach(link => {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        navigateToPage(this.dataset.page);
    });
});

function toggleSidebar() {
    sidebar?.classList.toggle("open");
}

menuToggle?.addEventListener("click", function (event) {
    event.stopPropagation();
    toggleSidebar();
});

document.addEventListener("click", function (event) {
    if (
        window.innerWidth <= 768 &&
        sidebar &&
        menuToggle &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        sidebar.classList.remove("open");
    }
});

window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
        sidebar?.classList.remove("open");
    }
});

function openTaskModal() {
    if (!taskModal) return;

    taskForm?.reset();

    if (taskIdInput) {
        taskIdInput.value = "";
    }

    if (taskModalTitle) {
        taskModalTitle.textContent = "Add New Task";
    }

    clearMessage(taskFormMessage);
    setMinimumTaskDate();

    taskModal.hidden = false;
}

function closeTaskModal() {
    if (!taskModal) return;

    taskModal.hidden = true;
    taskForm?.reset();

    if (taskIdInput) {
        taskIdInput.value = "";
    }

    clearMessage(taskFormMessage);
}

function setMinimumTaskDate() {
    const startTimeInput = document.getElementById("task-start-time");

    if (!startTimeInput) return;

    const now = new Date();
    const localDateTime = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

    startTimeInput.min = localDateTime;
}

addTaskButton?.addEventListener("click", openTaskModal);

closeTaskModalButton?.addEventListener("click", closeTaskModal);

cancelTaskButton?.addEventListener("click", closeTaskModal);

// Task form validation and creation

taskForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    clearMessage(taskFormMessage);

    if (!currentUser) {
        showMessage(taskFormMessage, "Please log in before creating a task.");
        return;
    }

    const title = document.getElementById("task-title").value.trim();
    const description = document.getElementById("task-description").value.trim();
    const startTime = document.getElementById("task-start-time").value;

    if (!title) {
        showMessage(taskFormMessage, "Please enter a task title.");
        return;
    }

    if (!startTime) {
        showMessage(taskFormMessage, "Please select a scheduled date and time.");
        return;
    }

    const scheduledDate = new Date(startTime);

    if (Number.isNaN(scheduledDate.getTime())) {
        showMessage(taskFormMessage, "Please enter a valid date and time.");
        return;
    }

    if (scheduledDate.getTime() <= Date.now()) {
        showMessage(taskFormMessage, "Please select a future date and time.");
        return;
    }

    const newTask = {
        id: generateId(),
        userId: currentUser.id,
        title,
        description,
        startTime: scheduledDate.toISOString(),
        status: "scheduled",
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();

    closeTaskModal();
    showToast("Task created successfully.");
});

document.addEventListener("DOMContentLoaded", function () {
    switchAuthTab("login");
    restoreSession();
});
