# DayFlow – Human Resource Management System (HRMS)

DayFlow is a full-stack Human Resource Management System designed to simplify and manage employee-related activities through a centralized platform.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Java 17, Spring Boot Microservices
- **Database:** MySQL, MongoDB
- **API:** REST API

## Features

### Admin / HR
- Admin dashboard
- Employee management
- Attendance tracking
- Leave approval and rejection
- Payroll management
- HR reports
- Notifications management

### Employee
- Employee dashboard
- Profile management
- Check-in and check-out
- Leave application and tracking
- Salary and payslip viewing
- Notifications
- Document management

## Backend Services

- **Auth Service (8081):** Handles user registration and authentication.
- **Employee Service (8082):** Manages employees, attendance, leave, payroll-related data, notifications, and documents.

## Database

- **MySQL:** Stores user, employee, attendance, leave, and notification data.
- **MongoDB:** Stores employee documents and files.

## Getting Started

1. Clone the repository.
2. Configure MySQL and MongoDB connections.
3. Start the Auth Service.
4. Start the Employee Service.
5. Install frontend dependencies using `npm install`.
6. Start the frontend using `npm run dev`.
