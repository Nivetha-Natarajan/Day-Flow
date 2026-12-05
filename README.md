**DayFlow**
Enterprise Human Resource Management System (HRMS) 💼📊
Project Overview

The DayFlow HRMS is a full-stack Human Resource Management System designed to streamline employee management, attendance tracking, leave approvals, payroll processing, and HR notifications.

The application uses a React + Tailwind CSS frontend paired with a Spring Boot microservices backend (auth-service and employee-service) backed by MySQL for structured HR data and MongoDB for unstructured document storage.

Features
Role-based authentication and route protection (ADMIN and EMPLOYEE)
Separate dedicated portals for Admin / HR and Employees
Staff directory with full employee profile management (CRUD)
Real-time attendance tracking (check-in, check-out, working hours, status)
Leave application and HR approval/rejection workflow with admin comments
Payroll overview and salary breakdown (basicSalary, allowances, deductions)
Real-time notifications (individual and broadcast announcements with read tracking)
Document management stored in MongoDB
HR reports and analytics dashboard
Automatic database seeding with sample employees, attendance history, and leave requests
Technologies Used
Frontend
React (19.2.8)
React Router DOM (7.18.2)
Tailwind CSS (3.4.19)
Lucide React Icons
Vite (8.2.0)
Backend
Java 17
Spring Boot (4.1.1)
Spring WebMVC
Spring Security
Spring Data JPA
Spring Data MongoDB
Databases
MySQL (dayflow_auth, dayflow_employees)
MongoDB (dayflow_unstructured)
Tools
Visual Studio Code
Maven Wrapper (mvnw)
Git & GitHub
Project Structure
text
DAY-FLOW/
│
├── backend/
│   ├── auth-service/
│   │   ├── src/main/java/com/dayflow/auth_service/
│   │   │   ├── config/SecurityConfig.java
│   │   │   ├── controller/AuthController.java
│   │   │   ├── model/User.java
│   │   │   ├── repository/UserRepository.java
│   │   │   └── DataInitializer.java
│   │   ├── src/main/resources/application.properties
│   │   ├── pom.xml
│   │   └── mvnw.cmd
│   │
│   └── employee-service/
│       ├── src/main/java/com/dayflow/employee_service/
│       │   ├── controller/
│       │   │   ├── AttendanceController.java
│       │   │   ├── DocumentController.java
│       │   │   ├── EmployeeController.java
│       │   │   ├── LeaveController.java
│       │   │   └── NotificationController.java
│       │   ├── model/
│       │   ├── repository/
│       │   └── DataInitializer.java
│       ├── src/main/resources/application.properties
│       ├── pom.xml
│       └── mvnw.cmd
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── context/AuthContext.jsx
    │   ├── layouts/
    │   │   ├── AdminLayout.jsx
    │   │   └── EmployeeLayout.jsx
    │   ├── pages/
    │   ├── services/api.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
Working Process
The user opens the React frontend and signs in on the /login page.
The frontend sends credentials to Auth Service (http://localhost:8081/api/auth/login).
Auth Service validates the user against MySQL (dayflow_auth) and supports first-time password setup for newly provisioned accounts (PENDING_SETUP).
Based on the user's role (ADMIN or EMPLOYEE), PrivateRoute redirects them to /admin/dashboard or /employee/dashboard.
All employee records, attendance logs, leave requests, and notifications are handled by Employee Service (http://localhost:8082/api) and persisted in MySQL (dayflow_employees).
Uploaded employee files/documents are stored in MongoDB (dayflow_unstructured).
