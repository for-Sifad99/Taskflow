
# TaskFlow — Task Management Application

TaskFlow is a simple and modern task management web application designed to help users organize their daily activities, manage tasks, and track their productivity.

The application provides a clean dashboard, user authentication, task management tools, and account settings in a responsive interface.

## Features

### Authentication
- User registration
- User login and logout
- LocalStorage-based authentication
- Session persistence

### Task Management
- Create new tasks
- Edit existing tasks
- Delete tasks
- Update task status
- Schedule tasks with date and time
- Search tasks by title or description
- Filter tasks by status

### Dashboard
- Overview of all tasks
- Scheduled task count
- In-progress task count
- Completed task count
- Task completion progress
- Upcoming tasks
- Recently created tasks

### Account Management
- View account information
- Update username
- Update email address
- Account creation date
- Personal task statistics

### User Interface
- Modern dark-themed design
- Responsive layout
- Sidebar navigation
- Interactive modals
- Toast notifications

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Browser LocalStorage

## Project Structure

```text
TaskFlow/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/for-Sifad99/taskflow.git
```

### 2. Open the Project

Navigate to the project folder:

```bash
cd taskflow
```

### 3. Run the Application

Open `index.html` in your browser.

You can also use the Live Server extension in Visual Studio Code.

## How to Use

1. Create an account using your username, email, and password.
2. Log in to access your dashboard.
3. Create tasks with a title, description, and scheduled date.
4. Update task statuses as you make progress.
5. Use search and filters to find specific tasks.
6. Manage your account information from the account section.

## Data Storage

TaskFlow uses the browser's LocalStorage to store user accounts, session information, and tasks.

Data remains available in the same browser unless its LocalStorage is cleared.

**Note:** This project uses client-side authentication for demonstration purposes. Passwords are stored in LocalStorage, so this implementation is not suitable for production use.

## Future Improvements

- Backend authentication
- Database integration
- Password encryption and secure authentication
- Email notifications
- Task reminders
- Cloud data synchronization
- Team collaboration

## Author

Developed as a personal web development project.

---

If you find this project useful, feel free to explore and improve it.
