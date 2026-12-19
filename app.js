
// ======================================================
// DAILY ROUTE INCOME TRACKER
// COMPLETE MAIN APPLICATION - APP.JS
// Version 2.0
// ======================================================


// ======================================================
// 1. APPLICATION VARIABLES
// ======================================================

let editingEntryId = null;
let applicationReady = false;


// ======================================================
// 2. DATE FUNCTION
// ======================================================

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ======================================================
// 3. NAVIGATION
// ======================================================

function showPage(pageName) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(function(page) {

        page.classList.remove("active");

    });

    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) {

        console.error("Page not found:", pageName);

        return;

    }

    selectedPage.classList.add("active");


    // Refresh records when opening Records Management
    if (pageName === "records" && applicationReady) {

        displayRecords();

    }


    // Refresh dashboard when opening Dashboard
    if (pageName === "dashboard" && applicationReady) {

        updateDashboard();

    }

}


// ======================================================
// 4. LOAD WASHINGTON AND OREGON CITY DROPDOWNS
// ======================================================

function loadCityDropdowns() {

    const fromSelect = document.getElementById("fromCity");

    const toSelect = document.getElementById("toCity");


    if (!fromSelect || !toSelect) {

        throw new Error("City dropdown elements are missing from index.html.");

    }


    // Clear existing options
    fromSelect.replaceChildren();

    toSelect.replaceChildren();


    // Default options
    fromSelect.add(new Option("Select Starting City", ""));

    toSelect.add(new Option("Select Destination City", ""));


    // Load city list
    if (typeof washingtonCities === "undefined" ||
        !Array.isArray(washingtonCities)) {

        throw new Error("City list not loaded. Check cities.js.");

    }


    // Sort cities alphabetically
    const sortedCities = [...new Set(washingtonCities)]
        .sort(function(a, b) {

            return a.localeCompare(b);

        });


    sortedCities.forEach(function(city) {

        fromSelect.add(new Option(city, city));

        toSelect.add(new Option(city, city));

    });


    // Manual entry option
    fromSelect.add(
        new Option("Other / Enter Manually", "OTHER")
    );

    toSelect.add(
        new Option("Other / Enter Manually", "OTHER")
    );


    console.log("City dropdowns loaded:", sortedCities.length);

}


// ======================================================
// 5. MANUAL CITY ENTRY
// ======================================================

function setupCityFields() {

    const fromSelect = document.getElementById("fromCity");

    const toSelect = document.getElementById("toCity");

    const customFrom = document.getElementById("customFromCity");

    const customTo = document.getElementById("customToCity");


    fromSelect.addEventListener("change", function() {

        const manual = this.value === "OTHER";

        customFrom.style.display = manual ? "block" : "none";

        if (!manual) {

            customFrom.value = "";

        }

    });


    toSelect.addEventListener("change", function() {

        const manual = this.value === "OTHER";

        customTo.style.display = manual ? "block" : "none";

        if (!manual) {

            customTo.value = "";

        }

    });

}


// ======================================================
// 6. GET SELECTED CITY
// ======================================================

function getSelectedCity(selectId, customId) {

    const selected = document.getElementById(selectId).value;

    const custom = document.getElementById(customId).value.trim();


    if (selected === "OTHER") {

        return custom;

    }

    return selected;

}


// ======================================================
// 7. SET CITY WHEN EDITING A RECORD
// ======================================================

function setCityField(selectId, customId, city) {

    const select = document.getElementById(selectId);

    const custom = document.getElementById(customId);


    const matchingOption = Array.from(select.options).find(
        function(option) {

            return option.value === city;

        }
    );


    if (matchingOption) {

        select.value = city;

        custom.value = "";

        custom.style.display = "none";

    }

    else {

        // City not in dropdown: use manual entry
        select.value = "OTHER";

        custom.value = city;

        custom.style.display = "block";

    }

}


// ======================================================
// 8. CLEAR NEW ENTRY FORM
// ======================================================

function clearEntryForm() {

    document.getElementById("entryDate").value = getTodayDate();

    document.getElementById("fromCity").value = "";

    document.getElementById("toCity").value = "";

    document.getElementById("customFromCity").value = "";

    document.getElementById("customToCity").value = "";

    document.getElementById("customFromCity").style.display = "none";

    document.getElementById("customToCity").style.display = "none";

    document.getElementById("miles").value = "";

    document.getElementById("income").value = "";

    document.getElementById("notes").value = "";


    editingEntryId = null;


    document.querySelector(".save-button").textContent = "Save Entry";


    document.getElementById("cancelEditButton").style.display = "none";

}


// ======================================================
// 9. VALIDATE ENTRY
// ======================================================

function validateEntry(entry, milesText, incomeText) {

    if (!entry.date) {

        alert("Please select an entry date.");

        return false;

    }

    if (!entry.fromCity || !entry.toCity) {

        alert("Please select both starting and destination locations.");

        return false;

    }

    if (entry.fromCity.toLowerCase() === entry.toCity.toLowerCase()) {

        alert("Starting and destination locations cannot be the same.");

        return false;

    }

    if (milesText === "" || !Number.isFinite(entry.miles) || entry.miles <= 0) {

        alert("Please enter a valid distance greater than zero.");

        return false;

    }

    if (incomeText === "" || !Number.isFinite(entry.income) || entry.income < 0) {

        alert("Please enter a valid income amount.");

        return false;

    }

    return true;

}


// ======================================================
// 10. SAVE NEW ENTRY OR UPDATE EXISTING ENTRY
// ======================================================

async function addNewEntry() {

    if (!applicationReady) {

        alert("Please wait until the database is ready.");

        return;

    }


    const date = document.getElementById("entryDate").value;

    const fromCity = getSelectedCity("fromCity", "customFromCity");

    const toCity = getSelectedCity("toCity", "customToCity");

    const milesText = document.getElementById("miles").value;

    const incomeText = document.getElementById("income").value;


    const entry = {

        date: date,

        fromCity: fromCity,

        toCity: toCity,

        miles: Number(milesText),

        income: Number(incomeText),

        notes: document.getElementById("notes").value.trim()

    };


    if (!validateEntry(entry, milesText, incomeText)) {

        return;

    }


    try {

        if (editingEntryId !== null) {

            // Preserve the original database ID
            entry.id = editingEntryId;

            await updateEntry(entry);

            alert("Record updated successfully!");

        }

        else {

            await saveEntry(entry);

            alert("New route entry saved successfully!");

        }


        // Reset form after successful save
        clearEntryForm();


        // Refresh all totals and records
        await updateDashboard();

        await displayRecords();


        // Return to records after saving an edit
        showPage("records");

    }

    catch(error) {

        console.error("Save/update error:", error);

        alert("Unable to save the record. Please check the database.");

    }

}


// ======================================================
// 11. DISPLAY ALL SAVED RECORDS
// ======================================================

async function displayRecords() {

    if (!applicationReady) return;


    try {

        const entries = await getAllEntries();

        const tableBody = document.getElementById("recordsTableBody");

        tableBody.replaceChildren();


        let totalIncome = 0;

        let totalMiles = 0;


        // Latest date first
        entries.sort(function(a, b) {

            return b.date.localeCompare(a.date) || b.id - a.id;

        });


        entries.forEach(function(entry) {

            totalIncome += Number(entry.income);

            totalMiles += Number(entry.miles);


            const row = document.createElement("tr");


            const values = [

                entry.date,

                entry.fromCity,

                entry.toCity,

                Number(entry.miles).toFixed(1),

                "$" + Number(entry.income).toFixed(2)

            ];


            values.forEach(function(value) {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });


            // Action buttons
            const actionCell = document.createElement("td");


            const editButton = document.createElement("button");

            editButton.textContent = "Edit";

            editButton.className = "edit-button";

            editButton.type = "button";

            editButton.addEventListener("click", function() {

                editRecord(entry.id);

            });


            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.className = "delete-button";

            deleteButton.type = "button";

            deleteButton.addEventListener("click", function() {

                removeRecord(entry.id);

            });


            actionCell.appendChild(editButton);

            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);

            tableBody.appendChild(row);

        });


        // Update summary
        document.getElementById("recordsTotal").textContent =
            "$" + totalIncome.toFixed(2);

        document.getElementById("recordsMiles").textContent =
            totalMiles.toFixed(1);

        document.getElementById("recordsCount").textContent =
            entries.length;


    }

    catch(error) {

        console.error("Records display error:", error);

        alert("Unable to display saved records.");

    }

}


// ======================================================
// 12. EDIT AN EXISTING RECORD
// ======================================================

async function editRecord(id) {

    try {

        const entries = await getAllEntries();


        const entry = entries.find(function(item) {

            return Number(item.id) === Number(id);

        });


        if (!entry) {

            alert("Record not found in the database.");

            return;

        }


        // Set editing mode
        editingEntryId = entry.id;


        // Populate all original values
        document.getElementById("entryDate").value = entry.date;

        setCityField("fromCity", "customFromCity", entry.fromCity);

        setCityField("toCity", "customToCity", entry.toCity);

        document.getElementById("miles").value = entry.miles;

        document.getElementById("income").value = entry.income;

        document.getElementById("notes").value = entry.notes || "";


        // Change button appearance
        document.querySelector(".save-button").textContent =
            "Save Changes";

        document.getElementById("cancelEditButton").style.display =
            "inline-block";


        // Open entry screen
        showPage("entry");


        console.log("Now editing record ID:", entry.id);

    }

    catch(error) {

        console.error("Edit error:", error);

        alert("Unable to load this record for editing.");

    }

}


// ======================================================
// 13. DELETE ONE RECORD
// ======================================================

async function removeRecord(id) {

    const confirmed = confirm(
        "Are you sure you want to permanently delete this route entry?"
    );


    if (!confirmed) return;


    try {

        await deleteEntry(id);

        await displayRecords();

        await updateDashboard();


        alert("Record deleted successfully!");

    }

    catch(error) {

        console.error("Delete error:", error);

        alert("Unable to delete this record.");

    }

}


// ======================================================
// 14. CANCEL EDITING
// ======================================================

function cancelEditing() {

    clearEntryForm();

    showPage("records");

}


// ======================================================
// 15. UPDATE DASHBOARD TOTALS
// ======================================================

async function updateDashboard() {

    if (!applicationReady) return;


    const entries = await getAllEntries();

    const today = getTodayDate();

    const currentMonth = today.substring(0, 7);


    let todayTotal = 0;

    let monthlyTotal = 0;


    entries.forEach(function(entry) {

        const amount = Number(entry.income);


        if (entry.date === today) {

            todayTotal += amount;

        }


        if (entry.date.substring(0, 7) === currentMonth) {

            monthlyTotal += amount;

        }

    });


    document.getElementById("todayIncome").textContent =
        "$" + todayTotal.toFixed(2);

    document.getElementById("monthlyIncome").textContent =
        "$" + monthlyTotal.toFixed(2);

}


// ======================================================
// 16. INITIALIZE APPLICATION
// ======================================================

async function initializeApplication() {

    try {

        console.log("Starting application...");


        // Open database first
        await openDatabase();


        // Load city dropdowns
        loadCityDropdowns();


        // Activate manual city fields
        setupCityFields();


        // Set today's date
        document.getElementById("entryDate").value = getTodayDate();


        // Connect Save button
        document.querySelector(".save-button")
            .addEventListener("click", addNewEntry);


        // Connect Cancel Editing button
        document.getElementById("cancelEditButton")
            .addEventListener("click", cancelEditing);


        // Database is now ready
        applicationReady = true;


        // Load initial information
        await updateDashboard();

        await displayRecords();


        console.log("Application initialized successfully.");

    }

    catch(error) {

        console.error("Application initialization failed:", error);

        alert(
            "Application could not start correctly. " +
            "Please check the database and city list files."
        );

    }

}


// ======================================================
// 17. START APPLICATION
// ======================================================

initializeApplication();


// ======================================================
// END OF APP.JS
// ======================================================
