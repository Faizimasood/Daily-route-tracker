
// ======================================================
// DAILY ROUTE INCOME TRACKER
// COMPLETE DATABASE MODULE
// database.js
// Version 2.0
// ======================================================

const DATABASE_NAME = "DailyRouteIncomeDatabase";
const DATABASE_VERSION = 1;

let db = null;


// ======================================================
// 1. OPEN EXISTING DATABASE OR CREATE NEW DATABASE
// ======================================================

function openDatabase() {

    return new Promise((resolve, reject) => {

        if (!window.indexedDB) {

            reject(new Error("IndexedDB is not supported by this browser."));

            return;

        }

        const request = window.indexedDB.open(
            DATABASE_NAME,
            DATABASE_VERSION
        );


        // Create stores only when the database is first created
        request.onupgradeneeded = function(event) {

            const database = event.target.result;


            if (!database.objectStoreNames.contains("entries")) {

                const entriesStore = database.createObjectStore(
                    "entries",
                    {
                        keyPath: "id",
                        autoIncrement: true
                    }
                );

                entriesStore.createIndex(
                    "date",
                    "date",
                    {
                        unique: false
                    }
                );

            }


            if (!database.objectStoreNames.contains("cities")) {

                database.createObjectStore(
                    "cities",
                    {
                        keyPath: "name"
                    }
                );

            }

        };


        request.onsuccess = function(event) {

            db = event.target.result;


            // Close connection if another tab upgrades the database
            db.onversionchange = function() {

                db.close();

                db = null;

                console.warn("Database connection closed for an upgrade.");

            };


            console.log("Database opened successfully.");

            console.log("Database name:", DATABASE_NAME);

            console.log("Database version:", db.version);

            console.log("Available stores:", Array.from(db.objectStoreNames));


            if (!db.objectStoreNames.contains("entries")) {

                reject(new Error("The entries database table is missing."));

                return;

            }


            resolve(db);

        };


        request.onerror = function(event) {

            const error = event.target.error;

            console.error("Database opening error:", error);

            reject(error);

        };


        request.onblocked = function() {

            console.error("Database opening is blocked by another browser tab.");

        };

    });

}


// ======================================================
// 2. CHECK DATABASE CONNECTION
// ======================================================

function checkDatabaseConnection() {

    if (!db) {

        throw new Error("Database is not connected.");

    }

    if (!db.objectStoreNames.contains("entries")) {

        throw new Error("Entries table does not exist.");

    }

}


// ======================================================
// 3. SAVE NEW ENTRY
// ======================================================

function saveEntry(entry) {

    return new Promise((resolve, reject) => {

        try {

            checkDatabaseConnection();


            const transaction = db.transaction(
                ["entries"],
                "readwrite"
            );

            const store = transaction.objectStore("entries");

            const request = store.add(entry);

            let savedId = null;


            request.onsuccess = function() {

                savedId = request.result;

            };


            transaction.oncomplete = function() {

                resolve(savedId);

            };


            transaction.onerror = function() {

                reject(transaction.error || request.error);

            };


            transaction.onabort = function() {

                reject(transaction.error || new Error("Saving was cancelled."));

            };

        }

        catch(error) {

            reject(error);

        }

    });

}


// ======================================================
// 4. RETRIEVE ALL ENTRIES
// ======================================================

function getAllEntries() {

    return new Promise((resolve, reject) => {

        try {

            checkDatabaseConnection();


            const transaction = db.transaction(
                ["entries"],
                "readonly"
            );

            const store = transaction.objectStore("entries");

            const request = store.getAll();


            request.onsuccess = function() {

                resolve(request.result || []);

            };


            request.onerror = function() {

                reject(request.error);

            };

        }

        catch(error) {

            reject(error);

        }

    });

}


// ======================================================
// 5. UPDATE EXISTING ENTRY
// ======================================================

function updateEntry(entry) {

    return new Promise((resolve, reject) => {

        try {

            checkDatabaseConnection();


            if (entry.id === undefined || entry.id === null) {

                reject(new Error("Cannot update a record without an ID."));

                return;

            }


            const transaction = db.transaction(
                ["entries"],
                "readwrite"
            );

            const store = transaction.objectStore("entries");

            const request = store.put(entry);


            request.onsuccess = function() {

                console.log("Updated record ID:", entry.id);

            };


            transaction.oncomplete = function() {

                resolve(entry.id);

            };


            transaction.onerror = function() {

                reject(transaction.error || request.error);

            };


            transaction.onabort = function() {

                reject(transaction.error || new Error("Update was cancelled."));

            };

        }

        catch(error) {

            reject(error);

        }

    });

}


// ======================================================
// 6. DELETE INDIVIDUAL ENTRY
// ======================================================

function deleteEntry(id) {

    return new Promise((resolve, reject) => {

        try {

            checkDatabaseConnection();


            const transaction = db.transaction(
                ["entries"],
                "readwrite"
            );

            const store = transaction.objectStore("entries");

            const request = store.delete(id);


            request.onsuccess = function() {

                console.log("Deleted record ID:", id);

            };


            transaction.oncomplete = function() {

                resolve(true);

            };


            transaction.onerror = function() {

                reject(transaction.error || request.error);

            };


            transaction.onabort = function() {

                reject(transaction.error || new Error("Deletion was cancelled."));

            };

        }

        catch(error) {

            reject(error);

        }

    });

}


// ======================================================
// 7. END OF DATABASE MODULE
// ======================================================
