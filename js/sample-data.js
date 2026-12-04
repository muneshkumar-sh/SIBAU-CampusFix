// ==========================================
// SIBAU CampusFix - Backup sample data
// Normally the issues are loaded from data/issues.json using fetch().
// Browsers block fetch() when the page is opened directly as a file
// (file:///...), so this copy is used as a backup in that case.
// If you use VS Code "Live Server", the JSON file is used instead.
// ==========================================

const SAMPLE_ISSUES = [
    {
        "id": "CF-1058",
        "title": "Water leaking from ceiling",
        "category": "Water Leakage",
        "location": "Academic Block I",
        "room": "1st floor, near main stairs",
        "description": "Water is dripping from the ceiling next to the main staircase. The floor is slippery and students are walking around it.",
        "priority": "High",
        "status": "Reported",
        "reportedBy": "yougesh",
        "reporterName": "Yougesh Kumar",
        "dateNoticed": "2026-11-10T08:45",
        "createdAt": "2026-11-10T09:05",
        "assignedTo": "",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-10T09:05",
                "note": "Issue submitted"
            }
        ]
    },
    {
        "id": "CF-1057",
        "title": "Exposed wires near switchboard",
        "category": "Electrical",
        "location": "Boys Hostel",
        "room": "Block B, ground floor corridor",
        "description": "The cover of the switchboard is broken and wires are exposed. It is dangerous for students.",
        "priority": "High",
        "status": "Reported",
        "reportedBy": "munesh",
        "reporterName": "Munesh Kumar",
        "dateNoticed": "2026-11-10T07:30",
        "createdAt": "2026-11-10T07:50",
        "assignedTo": "",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-10T07:50",
                "note": "Issue submitted"
            }
        ]
    },
    {
        "id": "CF-1055",
        "title": "Washroom tap broken",
        "category": "Water Leakage",
        "location": "Boys Hostel",
        "room": "Block C, 2nd floor washroom",
        "description": "The tap is broken and water keeps running all the time.",
        "priority": "Medium",
        "status": "Under Review",
        "reportedBy": "lakesh",
        "reporterName": "Lakesh Kumar",
        "dateNoticed": "2026-11-09T18:00",
        "createdAt": "2026-11-09T18:20",
        "assignedTo": "",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-09T18:20",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-11-10T09:00",
                "note": "Facilities office is checking the report"
            }
        ]
    },
    {
        "id": "CF-1051",
        "title": "Tube light flickering",
        "category": "Electrical",
        "location": "Academic Block II",
        "room": "Corridor outside Room 112",
        "description": "Two tube lights in the corridor keep flickering, which is distracting during classes.",
        "priority": "Medium",
        "status": "Under Review",
        "reportedBy": "yougesh",
        "reporterName": "Yougesh Kumar",
        "dateNoticed": "2026-11-09T10:15",
        "createdAt": "2026-11-09T10:30",
        "assignedTo": "",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-09T10:30",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-11-09T15:10",
                "note": "Facilities office is checking the report"
            }
        ]
    },
    {
        "id": "CF-1049",
        "title": "Treadmill belt torn",
        "category": "Equipment",
        "location": "Sports Complex",
        "room": "Gym, treadmill no. 3",
        "description": "The belt of treadmill 3 is torn from the side and it is not safe to use.",
        "priority": "Low",
        "status": "Assigned",
        "reportedBy": "hamza",
        "reporterName": "Hamza Pathan",
        "dateNoticed": "2026-11-08T17:00",
        "createdAt": "2026-11-08T17:30",
        "assignedTo": "Maintenance Team",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-08T17:30",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-11-09T09:00",
                "note": "Report checked"
            },
            {
                "status": "Assigned",
                "date": "2026-11-09T11:00",
                "note": "Assigned to Maintenance Team"
            }
        ]
    },
    {
        "id": "CF-1042",
        "title": "AC not cooling in Room 204",
        "category": "Air Conditioning",
        "location": "Academic Block I",
        "room": "Room 204",
        "description": "The split AC in Room 204 blows warm air even on the lowest setting. Room temperature goes above 32°C during afternoon lectures and around 45 students are affected.",
        "priority": "High",
        "status": "In Progress",
        "reportedBy": "yougesh",
        "reporterName": "Yougesh Kumar",
        "dateNoticed": "2026-11-08T09:30",
        "createdAt": "2026-11-08T10:20",
        "assignedTo": "Electrical & HVAC Team",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-08T10:20",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-11-08T14:05",
                "note": "Report verified by facilities office"
            },
            {
                "status": "Assigned",
                "date": "2026-11-09T09:10",
                "note": "Assigned to Electrical & HVAC Team"
            },
            {
                "status": "In Progress",
                "date": "2026-11-10T09:40",
                "note": "Technician is on site"
            }
        ]
    },
    {
        "id": "CF-1039",
        "title": "Wi-Fi keeps disconnecting",
        "category": "Wi-Fi",
        "location": "Library",
        "room": "2nd floor reading area",
        "description": "The SIBAU-Students Wi-Fi drops every few minutes on the 2nd floor of the library.",
        "priority": "Medium",
        "status": "Assigned",
        "reportedBy": "yougesh",
        "reporterName": "Yougesh Kumar",
        "dateNoticed": "2026-11-07T11:00",
        "createdAt": "2026-11-07T11:25",
        "assignedTo": "IT Services",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-07T11:25",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-11-08T10:00",
                "note": "Report checked"
            },
            {
                "status": "Assigned",
                "date": "2026-11-09T16:15",
                "note": "Assigned to IT Services"
            }
        ]
    },
    {
        "id": "CF-1033",
        "title": "Garbage not collected",
        "category": "Cleanliness",
        "location": "Cafeteria",
        "room": "Back side, near the dustbins",
        "description": "Garbage has not been collected for two days and it smells bad.",
        "priority": "Low",
        "status": "Resolved",
        "reportedBy": "munesh",
        "reporterName": "Munesh Kumar",
        "dateNoticed": "2026-11-05T13:00",
        "createdAt": "2026-11-05T13:20",
        "assignedTo": "Housekeeping",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-05T13:20",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-11-05T15:00",
                "note": "Report checked"
            },
            {
                "status": "Assigned",
                "date": "2026-11-05T15:30",
                "note": "Assigned to Housekeeping"
            },
            {
                "status": "In Progress",
                "date": "2026-11-06T08:00",
                "note": "Cleaning started"
            },
            {
                "status": "Resolved",
                "date": "2026-11-06T10:00",
                "note": "Area cleaned"
            }
        ]
    },
    {
        "id": "CF-1017",
        "title": "Broken chair in row 4",
        "category": "Furniture",
        "location": "Academic Block I",
        "room": "Lecture Hall 3, row 4",
        "description": "The armrest of chair 4-C is broken and has a sharp edge.",
        "priority": "Low",
        "status": "Resolved",
        "reportedBy": "yougesh",
        "reporterName": "Yougesh Kumar",
        "dateNoticed": "2026-11-01T09:00",
        "createdAt": "2026-11-01T09:15",
        "assignedTo": "Carpentry",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-11-01T09:15",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-11-01T12:00",
                "note": "Report checked"
            },
            {
                "status": "Assigned",
                "date": "2026-11-01T14:00",
                "note": "Assigned to Carpentry"
            },
            {
                "status": "In Progress",
                "date": "2026-11-02T09:00",
                "note": "Carpenter is fixing the chair"
            },
            {
                "status": "Resolved",
                "date": "2026-11-02T11:02",
                "note": "Chair replaced"
            }
        ]
    },
    {
        "id": "CF-0988",
        "title": "Projector not turning on",
        "category": "Equipment",
        "location": "CS Labs",
        "room": "CS Lab 2",
        "description": "The projector shows a red lamp warning and does not turn on.",
        "priority": "High",
        "status": "Resolved",
        "reportedBy": "yougesh",
        "reporterName": "Yougesh Kumar",
        "dateNoticed": "2026-10-27T08:30",
        "createdAt": "2026-10-27T08:45",
        "assignedTo": "IT Services",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-10-27T08:45",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-10-27T10:00",
                "note": "Report checked"
            },
            {
                "status": "Assigned",
                "date": "2026-10-27T11:00",
                "note": "Assigned to IT Services"
            },
            {
                "status": "In Progress",
                "date": "2026-10-28T09:00",
                "note": "Lamp ordered"
            },
            {
                "status": "Resolved",
                "date": "2026-10-29T12:00",
                "note": "Projector lamp replaced"
            }
        ]
    },
    {
        "id": "CF-0951",
        "title": "Water cooler leaking",
        "category": "Water Leakage",
        "location": "Cafeteria",
        "room": "Near entrance",
        "description": "Water is leaking under the water cooler next to the cafeteria entrance.",
        "priority": "Medium",
        "status": "Resolved",
        "reportedBy": "yougesh",
        "reporterName": "Yougesh Kumar",
        "dateNoticed": "2026-10-22T12:00",
        "createdAt": "2026-10-22T12:10",
        "assignedTo": "Plumbing Team",
        "image": null,
        "history": [
            {
                "status": "Reported",
                "date": "2026-10-22T12:10",
                "note": "Issue submitted"
            },
            {
                "status": "Under Review",
                "date": "2026-10-22T14:00",
                "note": "Report checked"
            },
            {
                "status": "Assigned",
                "date": "2026-10-23T09:00",
                "note": "Assigned to Plumbing Team"
            },
            {
                "status": "In Progress",
                "date": "2026-10-23T11:00",
                "note": "Plumber is working"
            },
            {
                "status": "Resolved",
                "date": "2026-10-23T15:00",
                "note": "Pipe joint fixed"
            }
        ]
    }
];
