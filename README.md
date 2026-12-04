# SIBAU CampusFix

## Project Description

SIBAU CampusFix is a web-based campus issue reporting and tracking system developed as part of our Web Engineering course at Sukkur IBA University.

The system allows students to report campus problems and track their progress. Administrators can review reports, assign maintenance teams and update issue statuses.

## Project Objectives

- Provide a common platform for reporting campus issues.
- Make issue tracking easier for students.
- Help administrators manage maintenance requests.
- Maintain issue history and generate statistics.

## Main Features

### Student Module

- Student login and logout.
- Report campus issues with optional photos.
- View, edit and withdraw reported issues.
- Search, filter and sort reports.
- Track issue status and activity history.
- Receive notifications for issue updates.

### Administrator Module

- Administrator dashboard.
- View and manage all reported issues.
- Assign issues to maintenance teams.
- Update issue status and add notes.
- Delete issue records.
- View statistics and maintenance team workload.
- Export issue reports as CSV.

## Issue Status Workflow

Reported → Under Review → Assigned → In Progress → Resolved

## Technologies Used

- HTML5
- CSS3
- JavaScript
- JSON
- LocalStorage
- SessionStorage
- Font Awesome
- Google Fonts

## Project Structure

```text
SIBAU-CampusFix/
├── assets/
│   └── images/
├── css/
│   ├── style.css
│   └── dashboard.css
├── data/
│   └── issues.json
├── js/
├── index.html
├── login.html
├── student-dashboard.html
├── report-issue.html
├── my-issues.html
├── issue-details.html
├── admin-dashboard.html
├── all-issues.html
├── statistics.html
└── README.md
```

## How to Run

1. Clone the repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension.
4. Open index.html using Live Server.
5. Login using one of the demo accounts.

## Demo Accounts

| Role | Username | Password |
|---|---|---|
| Student | munesh | munesh123 |
| Student | yougesh | yougesh123 |
| Administrator | admin | admin123 |

## Data Storage

The application uses JSON for initial sample data, LocalStorage for issue records and SessionStorage or LocalStorage for login sessions.

This is a frontend-based academic project. It does not require a backend server or database. Data is stored locally in the browser and is not synchronized across devices.

Authentication is implemented for demonstration purposes only.

## Project Members

- Munesh Kumar
- Yougesh Kumar

**Course:** Web Engineering

**University:** Sukkur IBA University