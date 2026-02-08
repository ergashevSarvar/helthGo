
const axios = require('axios');

// Configuration - ADJUST THESE BEFORE RUNNING
const BASE_URL = 'http://localhost:8080/api';
// Use a known Admin login to perform test actions
const LOGIN_USER = 'admin';
const LOGIN_PASS = '123';

// CONSTANTS - You likely need to customize these IDs based on your local DB
// Finding these might require a separate query or manual lookup
const DOCTOR_ID = "2c91808194e4142a0194e415a77e0000";
const PATIENT_ID = "2c91808194e4142a0194e415a77e0005";
const TEST_DATE = "2026-02-12"; // Ensure this is a future working day
const TEST_TIME = "10:00";
const TEST_END_TIME = "10:20";

async function runTest() {
    console.log('--- STARTING TIME SLOT REPRODUCTION TEST ---');

    try {
        // 1. Authenticate
        console.log('1. Authenticating...');
        const authRes = await axios.post(`${BASE_URL}/auth/login`, {
            login: LOGIN_USER,
            password: LOGIN_PASS
        });
        const token = authRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('   Authenticated. Token acquired.');

        // 2. Initial Check
        console.log(`2. Checking availability for ${TEST_DATE}...`);
        // Use getAvailableTimeSlotsV2 as Telegram does
        const availRes1 = await axios.post(`${BASE_URL}/booking/getAvailableTimeSlotsV2`, {
            doctorId: DOCTOR_ID,
            date: TEST_DATE,
            isExtended: false
        }, { headers });

        let times1 = [];
        // The response structure might be { [date]: [ { times: [...] } ] }
        if (availRes1.data[TEST_DATE] && availRes1.data[TEST_DATE].length > 0) {
            times1 = availRes1.data[TEST_DATE][0].times;
        } else if (availRes1.data.times) {
            times1 = availRes1.data.times;
        }

        console.log(`   Initial slots: ${JSON.stringify(times1)}`);
        if (!times1.includes(TEST_TIME)) {
            console.warn(`   WARNING: Slot ${TEST_TIME} is ALREADY unavailable! We cannot definitively test 're-availability' unless we pick a free slot.`);
        }

        // 3. Create Booking
        console.log(`3. Creating booking at ${TEST_TIME}...`);
        const bookingPayload = {
            doctorId: DOCTOR_ID,
            patientId: PATIENT_ID,
            startTime: `${TEST_DATE}T${TEST_TIME}`,
            finishedTime: `${TEST_DATE}T${TEST_END_TIME}`,
            status: 0,
            statusPayment: 0,
            bookType: "TG" // Simulate Telegram booking
        };

        const createRes = await axios.post(`${BASE_URL}/booking/save`, bookingPayload, { headers });
        const bookingId = createRes.data.data.id;
        console.log(`   Booking created! ID: ${bookingId}`);

        // 4. Verify Slot Taken
        console.log('4. Verifying slot is GONE...');
        const availRes2 = await axios.post(`${BASE_URL}/booking/getAvailableTimeSlotsV2`, {
            doctorId: DOCTOR_ID,
            date: TEST_DATE,
            isExtended: false
        }, { headers });

        let times2 = [];
        if (availRes2.data[TEST_DATE]) times2 = availRes2.data[TEST_DATE][0].times;

        const isGone = !times2.includes(TEST_TIME);
        console.log(`   Slot ${TEST_TIME} is gone: ${isGone}`);
        if (!isGone) {
            console.error('   FATAL: Slot did not disappear after booking!');
            // return; // Continue anyway to try delete
        }

        // 5. Delete Booking
        console.log('5. Deleting booking...');
        // Note: DELETE method usually takes ID in path, sometimes body for comment
        // Checking Controller... deleteBooking takes @PathVariable id, @RequestBody Map<String, String> payload
        await axios.delete(`${BASE_URL}/booking/delete/${bookingId}`, {
            headers,
            data: { comment: "Test Delete" }
        });
        console.log('   Booking deleted.');

        // 6. Verify Slot Returned
        console.log('6. Verifying slot RETURNED...');
        const availRes3 = await axios.post(`${BASE_URL}/booking/getAvailableTimeSlotsV2`, {
            doctorId: DOCTOR_ID,
            date: TEST_DATE,
            isExtended: false
        }, { headers });

        let times3 = [];
        if (availRes3.data[TEST_DATE]) times3 = availRes3.data[TEST_DATE][0].times;

        const isReturned = times3.includes(TEST_TIME);
        console.log(`   Slot ${TEST_TIME} is back: ${isReturned}`);

        if (isReturned) {
            console.log('   SUCCESS: Slot is available again.');
        } else {
            console.error('   FAILURE: Slot remains unavailable.');
            console.log('   Available slots:', times3);
        }

    } catch (err) {
        console.error('An error occurred:', err.message);
        if (err.response) {
            console.error('Response Status:', err.response.status);
            console.error('Response Data:', err.response.data);
        }
    }
}

runTest();
