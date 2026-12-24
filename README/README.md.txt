# Elevate – Employee Management System

A full-stack Employee Management System built using **React, ASP.NET Core Web API, Entity Framework Core, and Microsoft SQL Server**.

Elevate provides an organized platform to manage employee records, departments, salaries, and joining information through a user-friendly interface.

## Features

- **Dashboard:** Overview of employee statistics and payroll.
- **Employee Management:** Add, view, edit, delete, and search employee records.
- **Department Management:** Create, update, view, and delete departments.
- **Form Validation:** Validates employee details before submission.
- **Pagination:** Displays employee records 10 per page.
- **RESTful API:** Backend APIs for employee and department operations.
- **Database Integration:** Stores application data in Microsoft SQL Server.

## Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- C#
- ASP.NET Core Web API (.NET 8)
- Entity Framework Core

### Database
- Microsoft SQL Server
- SQL Server Management Studio (SSMS)

### Tools
- Visual Studio 2022
- Visual Studio Code
- Swagger
- Git & GitHub

## Project Structure

```text
Elevate-Employee-Management-System/
│
├── Frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── Backend/
│   ├── Controllers/
│   ├── Data/
│   ├── Models/
│   ├── Program.cs
│   └── EmployeeManagementSystem.csproj
│
├── Database/
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- .NET 8 SDK
- Microsoft SQL Server
- SQL Server Management Studio

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Elevate-Employee-Management-System
```

### 2. Setup the Database

- Open SQL Server Management Studio.
- Create the database `EmployeeManagementDB`.
- Configure the database connection string in the backend configuration.
- Apply the required database schema and tables.

### 3. Run the Backend

- Open the backend solution in Visual Studio 2022.
- Configure the SQL Server connection string.
- Run the ASP.NET Core Web API project.
- Open Swagger to test the API endpoints.

### 4. Run the Frontend

Open the Frontend folder in VS Code and run:

```bash
npm install
npm run dev
```

Open the local URL displayed in the terminal.

## Author

**Elevate – Employee Management System**

Developed as a full-stack development project using React and ASP.NET Core Web API.

---

*This project demonstrates full-stack application development, REST API integration, database management, and CRUD operations.*