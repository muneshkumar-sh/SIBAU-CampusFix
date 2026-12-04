# SIBAU CampusFix

## Project Description

SIBAU CampusFix is a web-based campus issue reporting and tracking system developed as part of our Web Engineering course at Sukkur IBA University.

The system allows students to report campus-related problems, such as electrical faults, damaged furniture, Wi-Fi issues, water leakage and cleanliness problems. Administrators can review reported issues, assign maintenance teams, update statuses and monitor issue resolution.

## Project Objectives

- Provide a common platform for reporting campus issues.
- Make issue reporting and tracking easier for students.
- Help administrators manage maintenance requests.
- Improve communication between students and the Facilities Office.
- Maintain issue history and generate reports.

## Main Features

### Student Module

- Student login and logout.
- Personalized student dashboard.
- Report campus issues with priority and category selection.
- Form validation for required fields.
- Optional image upload, preview and compression.
- View, edit and withdraw eligible reported issues.
- Search, filter and sort personal issues.
- Track issue status and activity history.
- Receive notifications for issue updates.
- Mark notifications as read.

### Administrator Module

- Administrator login and logout.
- Dashboard with issue summaries.
- View and manage all reported issues.
- Search, filter and sort issue records.
- Assign issues to maintenance teams.
- Update issue statuses through controlled transitions.
- Add maintenance notes for students.
- Delete issue records.
- View statistics and maintenance team workload.
- Export issue reports in CSV format.
- Reset demonstration data.

### Common Features

- Role-based page access.
- Client-side session management.
- Remember Me functionality.
- Responsive user interface.
- Persistent browser-based data storage.
- Automatic issue ID generation.
- Input validation and error messages.
- Confirmation before deleting records.

## Issue Status Workflow

Each issue follows the following status workflow:

```text
Reported
    ↓
Under Review
    ↓
Assigned
    ↓
In Progress
    ↓
Resolved
```

Administrators must follow the correct status sequence. Maintenance teams can be assigned when an issue reaches the Assigned stage.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic and interactivity |
| JSON | Initial sample data |
| LocalStorage | Persistent issue records and Remember Me sessions |
| SessionStorage | Temporary login sessions |
| Font Awesome | User interface icons |
| Google Fonts | Typography |
| Git and GitHub | Version control and collaboration |

## Project Structure

```text
SIBAU-CampusFix/
├── assets/
│   └── images/
├── css/
│   ├── dashboard.css
│   └── style.css
├── data/
│   └── issues.json
├── js/
│   ├── admin.js
│   ├── all-issues.js
│   ├── auth.js
│   ├── details.js
│   ├── filters.js
│   ├── home.js
│   ├── notifications.js
│   ├── report.js
│   ├── sample-data.js
│   ├── stats.js
│   ├── storage.js
│   └── student.js
├── admin-dashboard.html
├── all-issues.html
├── index.html
├── issue-details.html
├── login.html
├── my-issues.html
├── report-issue.html
├── statistics.html
├── student-dashboard.html
└── README.md
```

## How to Run

### Step 1: Clone the Repository

```bash
git clone https://github.com/muneshkumar-sh/SIBAU-CampusFix.git
```

### Step 2: Open the Project

```bash
cd SIBAU-CampusFix
code .
```

### Step 3: Start the Application

1. Install the Live Server extension in Visual Studio Code.
2. Open `index.html`.
3. Right-click and select **Open with Live Server**.
4. Open the login page.
5. Use one of the demo accounts provided below.

No additional packages, backend server or database installation is required.

## Demo Accounts

| Role | Username | Password |
|---|---|---|
| Student | munesh | munesh123 |
| Student | yougesh | yougesh123 |
| Administrator | admin | admin123 |

These accounts are provided for demonstration and testing purposes only.

## Data Storage

The application uses browser-based storage to manage its data.

- **JSON:** Provides initial sample issue records.
- **LocalStorage:** Stores issue records, uploaded images, activity history, notification read status and persistent login information.
- **SessionStorage:** Stores temporary login information.

Issue records remain available after refreshing the page or logging out.

## Project Testing

The main areas covered by our manual testing process include:

- Login, logout and role-based access.
- Issue reporting and form validation.
- Image upload and compression.
- Create, Read, Update and Delete operations.
- Student issue ownership.
- Administrator status transitions.
- Maintenance team assignment.
- Activity history and notifications.
- Searching, filtering and sorting.
- Statistics and CSV export.
- Data persistence.
- Responsive design.

## Project Limitations

- The project is frontend-based and does not use a backend server or database.
- Authentication and role-based access are implemented for academic demonstration purposes only.
- Data is stored locally in the browser and is not synchronized across different devices.
- Notifications are based on locally stored issue updates.

## Future Improvements

- Backend server and database integration.
- Secure user authentication.
- University CMS account integration.
- Email notifications.
- Real-time issue updates.
- Centralized data storage.

## Project Members

| Name | Responsibilities |
|---|---|
| Munesh Kumar | Development, student module and functional testing |
| Yougesh Kumar | Development, administrator module and functional testing |

## Academic Information

**Project:** SIBAU CampusFix

**Course:** Web Engineering

**Degree:** BS Software Engineering

**Semester:** 5th Semester

**University:** Sukkur IBA University

---

Developed as an academic project for the Web Engineering course at Sukkur IBA University.