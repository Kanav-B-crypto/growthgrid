# 📈 GrowthGrid: Personal Productivity & Habit Engine

GrowthGrid is a full-stack performance management and productivity tracking application built with the MERN stack. Designed for individuals looking to build and maintain consistency, it bridges the gap between basic task management and advanced performance analytics by providing an interactive dashboard, robust historical tracking, and GitHub-style contribution grids.

## ✨ Key Features

* **Secure Authentication:** JWT-based stateless authentication with password hashing (bcrypt) and domain-specific email validation (enforcing `@gmail.com` signups).
* **Interactive Dashboard:** Log daily routines, toggle completion statuses (with interactive "Undo" capabilities), and view real-time streak calculations.
* **Inline Editing:** Update workflow titles and categories seamlessly without leaving the dashboard.
* **Advanced Analytics:** * **Global View:** Visualize overall monthly success rates with responsive Bar Charts.
  * **Drill-Down View:** Filter by specific habits to render a dynamic, 30-day GitHub-style contribution grid to visualize your consistency over time.
* **Responsive UI:** Modern, card-based interface with dynamic empty states, live clocks, and state-driven hover effects.

## 🛠️ Tech Stack

**Frontend:**
* React.js (Hooks, Router)
* Recharts (Data visualization)
* Custom CSS (Modern UI/UX with SVG iconography)

**Backend:**
* Node.js & Express.js (RESTful API architecture)
* JWT (JSON Web Tokens) for secure sessions
* Bcrypt.js for credential encryption

**Database:**
* MongoDB & Mongoose
* Heavy utilization of complex NoSQL queries, embedded document arrays, and aggregation pipelines.

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.


### Prerequisites
- Node.js installed
- MongoDB installed locally or a MongoDB Atlas URI
- Git installed

### 1. Clone the repository
git clone https://github.com/Kanav-B-crypto/growthgrid.git
cd growthgrid

### 2. Set up the Backend
cd backend
npm install

Create a .env file in the backend directory and add the following:
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key

Start the backend server:
npm start

### 3. Set up the Frontend
Open a new terminal window/tab.
cd frontend
npm install

Start the React development server:
npm start