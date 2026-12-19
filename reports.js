
// ======================================================
// DAILY ROUTE INCOME TRACKER
// FINANCIAL REPORTS MODULE
// reports.js
// Version 1.0
// ======================================================


// ======================================================
// 1. HELPER FUNCTIONS
// ======================================================

function reportMoney(amount) {

    return "$" + Number(amount).toFixed(2);

}


function reportDate(date) {

    return new Date(date + "T12:00:00").toLocaleDateString();

}


function getLocalDateString(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ======================================================
// 2. DISPLAY REPORT TABLE
// ======================================================

function populateReportTable(tableBodyId, entries) {

    const tableBody = document.getElementById(tableBodyId);

    tableBody.replaceChildren();


    if (entries.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent = "No records found for this period.";

        row.appendChild(cell);

        tableBody.appendChild(row);

        return;

    }


    entries.forEach(function(entry) {

        const row = document.createElement("tr");


        const values = [

            reportDate(entry.date),

            entry.fromCity,

            entry.toCity,

            Number(entry.miles).toFixed(1),

            reportMoney(entry.income)

        ];


        values.forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        tableBody.appendChild(row);

    });

}


// ======================================================
// 3. CALCULATE REPORT TOTALS
// ======================================================

function calculateReportTotals(entries) {

    let totalIncome = 0;

    let totalMiles = 0;


    entries.forEach(function(entry) {

        totalIncome += Number(entry.income);

        totalMiles += Number(entry.miles);

    });


    return {

        income: totalIncome,

        miles: totalMiles,

        routes: entries.length,

        average: entries.length > 0
            ? totalIncome / entries.length
            : 0

    };

}


// ======================================================
// 4. MONTHLY CALENDAR REPORT
// ======================================================

async function generateMonthlyReport() {

    try {

        const selectedMonth =
            document.getElementById("reportMonth").value;


        if (!selectedMonth) {

            alert("Please select a month.");

            return;

        }


        const entries = await getAllEntries();


        const monthlyEntries = entries.filter(function(entry) {

            return entry.date.substring(0, 7) === selectedMonth;

        });


        monthlyEntries.sort(function(a, b) {

            return a.date.localeCompare(b.date) || a.id - b.id;

        });


        const totals = calculateReportTotals(monthlyEntries);


        document.getElementById("reportTotalIncome").textContent =
            reportMoney(totals.income);

        document.getElementById("reportTotalMiles").textContent =
            totals.miles.toFixed(1);

        document.getElementById("reportTotalRoutes").textContent =
            totals.routes;

        document.getElementById("reportAverageIncome").textContent =
            reportMoney(totals.average);


        populateReportTable(
            "monthlyReportBody",
            monthlyEntries
        );


        console.log("Monthly report generated:", selectedMonth);

    }

    catch(error) {

        console.error("Monthly report error:", error);

        alert("Unable to generate the monthly report.");

    }

}


// ======================================================
// 5. ROLLING 30-DAY REPORT
// ======================================================

async function generate30DayReport() {

    try {

        const entries = await getAllEntries();


        const today = new Date();

        today.setHours(0, 0, 0, 0);


        const startDate = new Date(today);

        startDate.setDate(startDate.getDate() - 29);


        const startString = getLocalDateString(startDate);

        const endString = getLocalDateString(today);


        const last30Days = entries.filter(function(entry) {

            return entry.date >= startString &&
                   entry.date <= endString;

        });


        last30Days.sort(function(a, b) {

            return a.date.localeCompare(b.date) || a.id - b.id;

        });


        const totals = calculateReportTotals(last30Days);


        document.getElementById("reportTotalIncome").textContent =
            reportMoney(totals.income);

        document.getElementById("reportTotalMiles").textContent =
            totals.miles.toFixed(1);

        document.getElementById("reportTotalRoutes").textContent =
            totals.routes;

        document.getElementById("reportAverageIncome").textContent =
            reportMoney(totals.average);


        populateReportTable(
            "monthlyReportBody",
            last30Days
        );


        alert(
            "30-day report generated.\n" +
            "Period: " + reportDate(startString) +
            " to " + reportDate(endString)
        );

    }

    catch(error) {

        console.error("30-day report error:", error);

        alert("Unable to generate the 30-day report.");

    }

}


// ======================================================
// 6. CUSTOM DATE RANGE SEARCH
// ======================================================

async function runDateSearch() {

    try {

        const startDate =
            document.getElementById("searchFrom").value;

        const endDate =
            document.getElementById("searchTo").value;


        if (!startDate || !endDate) {

            alert("Please select both start and end dates.");

            return;

        }


        if (startDate > endDate) {

            alert("Start date cannot be later than end date.");

            return;

        }


        const entries = await getAllEntries();


        const filteredEntries = entries.filter(function(entry) {

            return entry.date >= startDate &&
                   entry.date <= endDate;

        });


        filteredEntries.sort(function(a, b) {

            return a.date.localeCompare(b.date) || a.id - b.id;

        });


        const totals = calculateReportTotals(filteredEntries);


        document.getElementById("searchTotalIncome").textContent =
            reportMoney(totals.income);

        document.getElementById("searchTotalMiles").textContent =
            totals.miles.toFixed(1);

        document.getElementById("searchTotalRoutes").textContent =
            totals.routes;


        populateReportTable(
            "searchResultsBody",
            filteredEntries
        );


        console.log("Date search completed:", filteredEntries);

    }

    catch(error) {

        console.error("Date search error:", error);

        alert("Unable to search records.");

    }

}


// ======================================================
// 7. PRINT REPORT / SAVE AS PDF
// ======================================================

function exportReportToPDF() {

    window.print();

}


// ======================================================
// 8. INITIALIZE REPORTS
// ======================================================

function initializeReports() {

    // Set current month automatically
    const today = new Date();

    const currentMonth =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0");


    document.getElementById("reportMonth").value =
        currentMonth;


    // Monthly report button
    document.getElementById("generateMonthlyReport")
        .addEventListener("click", generateMonthlyReport);


    // Rolling 30-day report button
    document.getElementById("generate30DayReport")
        .addEventListener("click", generate30DayReport);


    // Custom date search
    document.getElementById("runDateSearch")
        .addEventListener("click", runDateSearch);


    // PDF buttons
    document.getElementById("printMonthlyReport")
        .addEventListener("click", exportReportToPDF);

    document.getElementById("printSearchReport")
        .addEventListener("click", exportReportToPDF);


    console.log("Financial reports module initialized.");

}


// ======================================================
// 9. START REPORT MODULE
// ======================================================

document.addEventListener(
    "DOMContentLoaded",
    initializeReports
);


// ======================================================
// END OF REPORTS MODULE
// ======================================================
