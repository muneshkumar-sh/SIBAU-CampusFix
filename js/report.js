// SIBAU CampusFix - Create and Edit Issues

const reporter = requireLogin("student");

const form = document.getElementById("report-form");
const imageInput = document.getElementById("image");
const preview = document.getElementById("image-preview");
const dateInput = document.getElementById("date");
const description = document.getElementById("description");
const charCount = document.getElementById("char-count");
const removeImageBtn = document.getElementById("remove-image");

const submitBtn = form.querySelector('button[type="submit"]');
const resetBtn = form.querySelector('button[type="reset"]');

const params = new URLSearchParams(window.location.search);
const editId = params.get("edit");
const isEditMode = params.has("edit");

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const TARGET_IMAGE_SIZE = 250 * 1024;
const MAX_DIMENSION = 1200;

let imageData = null;
let imageProcessing = false;
let isSubmitting = false;
let imageVersion = 0;
let formReady = false;
let originalIssue = null;


// Initialize page

async function initializePage() {

    if (!reporter) return;

    try {

        const issues = await loadIssues();

        showActiveCount(
            getUserIssues(issues, reporter.username)
        );

        if (isEditMode) {

            const issue = findIssue(issues, editId);

            if (!canEditIssue(issue)) {

                alert(
                    "You cannot edit this issue. " +
                    "Only your own reported issues can be edited."
                );

                window.location.href = "my-issues.html";

                return;
            }

            originalIssue = issue;

            setupEditMode(issue);
        }

        formReady = true;

    } catch (error) {

        showStorageError(error);

    } finally {

        updateSubmitButton();

    }
}


// Check editing permission

function canEditIssue(issue) {

    return issue &&
           issue.reportedBy === reporter.username &&
           issue.status === "Reported" &&
           !issue.history.some(function (step) {
               return step.status !== "Reported";
           });
}


// Setup edit mode

function setupEditMode(issue) {

    document.title =
        "Edit Issue - SIBAU CampusFix";

    document.getElementById("page-heading").textContent =
        "Edit Issue";

    document.getElementById("form-heading").textContent =
        "Edit Issue - " + issue.id;

    resetBtn.textContent = "Reset Changes";

    fillForm(issue);
}


// Populate existing issue information

function fillForm(issue) {

    document.getElementById("title").value =
        issue.title;

    document.getElementById("location").value =
        issue.location;

    document.getElementById("room").value =
        issue.room;

    dateInput.value = issue.dateNoticed;

    description.value = issue.description;


    // Select category

    document.querySelectorAll('input[name="category"]')
        .forEach(function (input) {

            input.checked =
                input.value === issue.category;

        });


    // Select priority

    document.querySelectorAll('input[name="priority"]')
        .forEach(function (input) {

            input.checked =
                input.value === issue.priority;

        });


    // Existing photo

    imageInput.value = "";

    imageData = issue.image || null;

    displayImagePreview();


    // Update character count

    charCount.textContent =
        description.value.length + " / 500";
}


// Prevent future dates

dateInput.max = nowLocal();


// Description character counter

description.addEventListener("input", function () {

    charCount.textContent =
        description.value.length + " / 500";

});


// Update submit button

function updateSubmitButton() {

    submitBtn.disabled =
        !reporter ||
        !formReady ||
        imageProcessing ||
        isSubmitting;

    resetBtn.disabled =
        !formReady || isSubmitting;

    imageInput.disabled =
        !formReady || isSubmitting;

    removeImageBtn.disabled = isSubmitting;

    if (isSubmitting) {

        submitBtn.textContent =
            isEditMode ? "Saving..." : "Submitting...";

    } else if (imageProcessing) {

        submitBtn.textContent = "Processing image...";

    } else if (isEditMode) {

        submitBtn.innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Save Changes';

    } else {

        submitBtn.innerHTML =
            '<i class="fa-solid fa-paper-plane"></i> Submit Issue';

    }
}


// Display image preview

function displayImagePreview() {

    preview.innerHTML = "";

    if (imageData) {

        const img = document.createElement("img");

        img.src = imageData;

        img.alt = "Issue photo preview";

        preview.appendChild(img);

        removeImageBtn.style.display = "inline-flex";

    } else {

        removeImageBtn.style.display = "none";

    }
}


// Remove attached image

removeImageBtn.addEventListener("click", function () {

    if (isSubmitting) return;

    imageVersion++;

    imageData = null;

    imageProcessing = false;

    imageInput.value = "";

    clearError("image");

    displayImagePreview();

    updateSubmitButton();

});


// Compress image using JavaScript Canvas

function compressImage(file) {

    return new Promise(function (resolve, reject) {

        const image = new Image();

        const imageURL = URL.createObjectURL(file);

        image.onload = function () {

            try {

                const scale = Math.min(
                    1,
                    MAX_DIMENSION / image.width,
                    MAX_DIMENSION / image.height
                );

                const canvas =
                    document.createElement("canvas");

                canvas.width = Math.max(
                    1,
                    Math.round(image.width * scale)
                );

                canvas.height = Math.max(
                    1,
                    Math.round(image.height * scale)
                );

                const context = canvas.getContext("2d");

                let compressed = "";


                // Resize and compress

                for (let attempt = 0; attempt < 8; attempt++) {

                    context.fillStyle = "#ffffff";

                    context.fillRect(
                        0, 0, canvas.width, canvas.height
                    );

                    context.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    let quality = 0.8;

                    compressed = canvas.toDataURL(
                        "image/jpeg",
                        quality
                    );

                    while (
                        compressed.length > TARGET_IMAGE_SIZE &&
                        quality > 0.3
                    ) {

                        quality -= 0.1;

                        compressed = canvas.toDataURL(
                            "image/jpeg",
                            quality
                        );
                    }

                    if (
                        compressed.startsWith("data:image/jpeg;") &&
                        compressed.length <= TARGET_IMAGE_SIZE
                    ) {

                        resolve(compressed);

                        return;
                    }

                    canvas.width = Math.max(
                        1,
                        Math.round(canvas.width * 0.8)
                    );

                    canvas.height = Math.max(
                        1,
                        Math.round(canvas.height * 0.8)
                    );
                }

                reject(
                    new Error("Unable to compress image.")
                );

            } catch (error) {

                reject(error);

            } finally {

                URL.revokeObjectURL(imageURL);

            }
        };

        image.onerror = function () {

            URL.revokeObjectURL(imageURL);

            reject(
                new Error("Could not read selected image.")
            );
        };

        image.src = imageURL;

    });
}


// Handle image upload

imageInput.addEventListener("change", async function () {

    if (isSubmitting) return;

    const currentVersion = ++imageVersion;

    clearError("image");

    imageProcessing = false;

    updateSubmitButton();

    const file = imageInput.files[0];

    if (!file) {

        displayImagePreview();

        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];


    // Validate file format

    if (!allowedTypes.includes(file.type)) {

        showError(
            "image",
            "Please select a JPG, PNG or WebP image."
        );

        imageInput.value = "";

        displayImagePreview();

        return;
    }


    // Validate maximum size: 10 MB

    if (file.size > MAX_IMAGE_SIZE) {

        showError(
            "image",
            "Image size must not exceed 10 MB."
        );

        imageInput.value = "";

        displayImagePreview();

        return;
    }


    // Start image compression

    imageProcessing = true;

    updateSubmitButton();

    preview.textContent = "Compressing image...";


    try {

        const compressed = await compressImage(file);

        if (currentVersion !== imageVersion) {

            return;
        }

        imageData = compressed;

        displayImagePreview();


        // Show compression information

        const info = document.createElement("p");

        info.className = "muted";

        info.textContent =
            "Original: " +
            (file.size / 1024).toFixed(1) +
            " KB | Encoded image: " +
            (imageData.length / 1024).toFixed(1) +
            " KB";

        preview.appendChild(info);

    } catch (error) {

        if (currentVersion !== imageVersion) {

            return;
        }

        imageInput.value = "";

        displayImagePreview();

        showError(
            "image",
            "Unable to process image. Please select another."
        );

        console.error(error);

    } finally {

        if (currentVersion === imageVersion) {

            imageProcessing = false;

            updateSubmitButton();

        }
    }
});


// Display validation errors

function showError(fieldId, message) {

    const errorBox =
        document.getElementById(fieldId + "-error");

    if (errorBox) {

        errorBox.textContent = message;

        errorBox.style.display = "block";

    }

    const field = document.getElementById(fieldId);

    if (field) {

        field.classList.add("input-error");

    }
}


// Clear validation errors

function clearError(fieldId) {

    const errorBox =
        document.getElementById(fieldId + "-error");

    if (errorBox) {

        errorBox.textContent = "";

        errorBox.style.display = "none";

    }

    const field = document.getElementById(fieldId);

    if (field) {

        field.classList.remove("input-error");

    }
}


// Remove errors when fields change

["title", "location", "room", "date", "description"]
    .forEach(function (id) {

        document.getElementById(id)
            .addEventListener("input", function () {

                clearError(id);

            });
    });


// Validate form

function validateForm() {

    let isValid = true;

    const title =
        document.getElementById("title").value.trim();

    const location =
        document.getElementById("location").value;

    const room =
        document.getElementById("room").value.trim();

    const date = dateInput.value;

    const desc = description.value.trim();

    const category = document.querySelector(
        'input[name="category"]:checked'
    );

    const priority = document.querySelector(
        'input[name="priority"]:checked'
    );


    // Clear old errors

    ["title", "location", "room", "date", "description"]
        .forEach(clearError);


    // Title validation

    if (title.length < 5 || title.length > 100) {

        showError(
            "title",
            "Title must contain 5 to 100 characters."
        );

        isValid = false;
    }


    // Location validation

    if (location === "") {

        showError(
            "location",
            "Please select a location."
        );

        isValid = false;
    }


    // Room validation

    if (room.length === 0 || room.length > 100) {

        showError(
            "room",
            "Please enter the exact location (max 100 characters)."
        );

        isValid = false;
    }


    // Date validation

    if (
        date === "" ||
        Number.isNaN(new Date(date).getTime())
    ) {

        showError(
            "date",
            "Please select a valid date and time."
        );

        isValid = false;

    } else if (new Date(date) > new Date()) {

        showError(
            "date",
            "Date cannot be in the future."
        );

        isValid = false;
    }


    // Description validation

    if (desc.length < 15 || desc.length > 500) {

        showError(
            "description",
            "Description must contain 15 to 500 characters."
        );

        isValid = false;
    }


    // Category and priority validation

    if (!category || !priority) {

        alert("Please select a category and priority.");

        isValid = false;
    }


    // Image validation

    if (imageProcessing) {

        showError(
            "image",
            "Please wait until image processing finishes."
        );

        isValid = false;
    }

    return isValid;
}


// Get form values

function getFormData() {

    return {

        title:
            document.getElementById("title").value.trim(),

        category:
            document.querySelector(
                'input[name="category"]:checked'
            ).value,

        location:
            document.getElementById("location").value,

        room:
            document.getElementById("room").value.trim(),

        description:
            description.value.trim(),

        priority:
            document.querySelector(
                'input[name="priority"]:checked'
            ).value,

        dateNoticed:
            dateInput.value,

        image:
            imageData
    };
}


// Create a new issue

function createIssue(issues, formData) {

    const createdAt = nowLocal();

    const newIssue = {

        id: makeNewId(issues),

        ...formData,

        status: "Reported",

        reportedBy: reporter.username,

        reporterName: reporter.name,

        createdAt: createdAt,

        assignedTo: "",

        history: [
            {
                status: "Reported",
                date: createdAt,
                note: "Issue submitted"
            }
        ]
    };

    issues.push(newIssue);

    return newIssue;
}


// Update an existing issue

function updateIssue(issues, formData) {

    const issue = findIssue(issues, editId);


    // Recheck permission before saving

    if (!canEditIssue(issue)) {

        throw new Error(
            "This issue can no longer be edited. " +
            "It may have already been reviewed."
        );
    }


    // Prevent overwriting changes made in another tab

    if (
        JSON.stringify(issue) !==
        JSON.stringify(originalIssue)
    ) {

        throw new Error(
            "This issue has changed since you opened it. " +
            "Refresh the page before editing again."
        );
    }


    // Check whether anything changed

    const changed = Object.keys(formData)
        .some(function (key) {

            return (key === "image"
                ? issue[key] || null
                : issue[key]) !== formData[key];

        });

    if (!changed) {

        return null;

    }


    // Update editable fields only

    Object.assign(issue, formData);


    // Preserve existing history and add an activity record

    issue.history.push({

        status: "Reported",

        date: nowLocal(),

        note: "Issue details updated by student"

    });

    return issue;
}


// Handle form submission

form.addEventListener("submit", async function (event) {

    event.preventDefault();


    // Prevent invalid or duplicate submissions

    if (
        !reporter ||
        !formReady ||
        isSubmitting ||
        imageProcessing
    ) {

        return;
    }


    // Validate inputs

    if (!validateForm()) {

        const firstError =
            document.querySelector(".input-error");

        if (firstError) {

            firstError.focus();

        }

        return;
    }


    // Capture current form values

    const formData = getFormData();

    isSubmitting = true;

    updateSubmitButton();

    let saved = false;


    try {

        const issues = await loadIssues();

        let issue;


        // Create or update issue

        if (isEditMode) {

            issue = updateIssue(issues, formData);

        } else {

            issue = createIssue(issues, formData);

        }


        // No changes detected

        if (!issue) {

            alert("No changes were made.");

            return;
        }


        // Save updated records

        saveIssues(issues);

        saved = true;


        // Display success message

        document.getElementById("success-id").textContent =
            issue.id;

        document.getElementById("success-heading").textContent =
            isEditMode
                ? "Issue updated!"
                : "Issue submitted!";

        document.getElementById("success-message").textContent =
            isEditMode
                ? "has been updated successfully. Opening details..."
                : "has been reported. Opening the details...";

        document.getElementById("success-box").style.display =
            "block";

        form.style.display = "none";


        // Redirect to issue details

        setTimeout(function () {

            window.location.href =
                "issue-details.html?id=" +
                encodeURIComponent(issue.id);

        }, 2000);

    } catch (error) {

        showStorageError(error);

    } finally {

        if (!saved) {

            isSubmitting = false;

            updateSubmitButton();

        }
    }
});


// Reset form

form.addEventListener("reset", function (event) {

    if (isSubmitting || !formReady) {

        event.preventDefault();

        return;
    }


    // Cancel pending image processing

    imageVersion++;

    imageProcessing = false;


    // Clear validation errors

    [
        "title",
        "location",
        "room",
        "date",
        "description",
        "image"

    ].forEach(clearError);


    // Restore original data in edit mode

    if (isEditMode && originalIssue) {

        event.preventDefault();

        fillForm(originalIssue);

    } else {

        imageData = null;

        preview.innerHTML = "";

        removeImageBtn.style.display = "none";

        charCount.textContent = "0 / 500";

    }

    dateInput.max = nowLocal();

    updateSubmitButton();

});


// Start application

updateSubmitButton();

initializePage();