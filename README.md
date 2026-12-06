# SIBAU CampusFix

![CampusFix campus illustration with an animated marker following a report from Reported to Resolved](assets/readme/campusfix.svg)

A leaking ceiling, a broken projector, a Wi-Fi outage. CampusFix gives students at **Sukkur IBA University** a place to report a problem and follow the repair. The Facilities Office can assign a maintenance team and leave updates on the same report.

[Run locally](#run-locally) · [Demo accounts](#demo-accounts) · [Issue workflow](#issue-workflow) · [Project structure](#project-structure) · [Testing](#testing) · [Project team](#project-team)

## Project Objectives

- Provide a common platform for reporting campus issues.
- Make issue reporting and tracking easier for students.
- Help administrators manage maintenance requests.
- Improve communication between students and the Facilities Office.
- Maintain issue history and generate reports.

## Run locally

Clone the repository and serve it with Python 3 from the project root.

```sh
git clone https://github.com/muneshkumar-sh/SIBAU-CampusFix.git
cd SIBAU-CampusFix
python -m http.server 8000 --bind 127.0.0.1
```

Open [CampusFix on localhost](http://127.0.0.1:8000/) and choose **Login**. If you use VS Code with Live Server, you can also right-click `index.html` and choose **Open with Live Server**.

## Demo accounts

| Role | Username | Password |
| --- | --- | --- |
| Student | `munesh` | `munesh123` |
| Student | `yougesh` | `yougesh123` |
| Administrator | `admin` | `admin123` |

**Try a handoff.** Sign in as a student, report an issue and copy its ID. Log out, sign in as the administrator in the same browser, and search for that ID under **All Issues**. Move it to **Under Review** and add a note. Sign back in as the student to see the update.

## Issue workflow

**Reported → Under Review → Assigned → In Progress → Resolved**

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

## Testing

Run these commands from the repository root. The Node.js suite exercises login, browser storage, filtering and dashboard calculations.

```sh
node --test tests/storage.test.cjs tests/issue-views.test.cjs tests/login.test.cjs
```

The Playwright suite uses **Google Chrome** to submit a student report, check form errors and follow an administrator’s updates through resolution. With Node.js, npm and Chrome installed, run:

```sh
npm ci --prefix tests/browser
npm test --prefix tests/browser
```

Manual testing also covers photo compression, issue ownership and withdrawal, notifications, CSV export and responsive layouts. [Browser test setup](tests/browser/README.md)

## How the demo stores data

CampusFix is a frontend Web Engineering project. On the first visit, it loads sample issues from [data/issues.json](data/issues.json). Issue IDs, records, photos, activity history and notification read status persist in local storage. **Remember Me** keeps the login there too. A regular login uses session storage for the current tab.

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
| Node.js | Built-in test runner for JavaScript regression tests |
| Playwright | Browser tests for student and administrator workflows |

## Project Structure

```text
SIBAU-CampusFix/
├── assets/
│   ├── images/
│   │   ├── admin-block.png
│   │   ├── campus.jpg
│   │   └── logo.jpg
│   └── readme/
│       └── campusfix.svg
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
├── tests/
│   ├── browser/
│   │   ├── .gitignore
│   │   ├── admin-updates.spec.cjs
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   ├── playwright.config.cjs
│   │   ├── README.md
│   │   ├── serve.cjs
│   │   ├── session.cjs
│   │   └── student-report.spec.cjs
│   ├── app.cjs
│   ├── issue-views.test.cjs
│   ├── login.test.cjs
│   └── storage.test.cjs
├── admin-dashboard.html
├── all-issues.html
├── index.html
├── issue-details.html
├── login.html
├── my-issues.html
├── README.md
├── report-issue.html
├── statistics.html
└── student-dashboard.html
```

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

## Project team

Developed for **Web Engineering**, fifth semester of the **BS Software Engineering** program at **Sukkur IBA University**.

| Member | Contribution |
| --- | --- |
| Munesh Kumar | Development, student module and functional testing |
| Yougesh Kumar | Development, administrator module and functional testing |
