# SIBAU CampusFix

![CampusFix campus illustration with an animated marker following a report from Reported to Resolved](assets/readme/campusfix.svg)

A leaking ceiling, a broken projector, a Wi-Fi outage. CampusFix gives students at **Sukkur IBA University** a place to report a problem and follow the repair. The Facilities Office can assign a maintenance team and leave updates on the same report.

[Run locally](#run-locally) · [Demo accounts](#demo-accounts) · [Issue workflow](#issue-workflow) · [Testing](#testing) · [Project team](#project-team)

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

| Students | Facilities Office |
| --- | --- |
| Report an issue with its location, category, priority and an optional photo. Preview the photo before submitting. | Review incoming issues, assign a team at the **Assigned** stage and record maintenance notes. |
| Search, filter and sort personal reports. Edit or withdraw eligible reports before review. | Search, filter and sort all reports. Advance issues through the repair stages or delete a record. |
| Follow the activity history, check notifications and mark updates as read. | Monitor status totals and team workload, export CSV reports and reset the demo data. |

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

Each browser profile has its own copy of the data. The demo accounts and role checks run in the browser. The project roadmap includes a shared database, server-side authentication, university CMS integration, email notifications and real-time updates.

<details>
<summary><strong>Explore the repository</strong></summary>

| Location | Contents |
| --- | --- |
| [index.html](index.html) | Landing page and entry point |
| [report-issue.html](report-issue.html) · [my-issues.html](my-issues.html) | Student reporting and personal issue lists |
| [all-issues.html](all-issues.html) · [statistics.html](statistics.html) | Administration, maintenance workload and reports |
| [js/](js/) | JavaScript for sessions, issue storage, filters, notifications and dashboards |
| [css/](css/) · [assets/](assets/) | Responsive styles and campus imagery. The interface uses Google Fonts and Font Awesome. |
| [tests/](tests/) | Node.js regression tests and Playwright browser tests |

</details>

## Project team

Developed for **Web Engineering**, fifth semester of the **BS Software Engineering** program at **Sukkur IBA University**.

| Member | Contribution |
| --- | --- |
| Munesh Kumar | Development, student module and functional testing |
| Yougesh Kumar | Development, administrator module and functional testing |
