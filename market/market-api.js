// CONFIGURATION
// RAPIDAPI CONFIG (Professional Alternative Source)
// You can get your own key from https://rapidapi.com/joshisatish55/api/mandi-prices-india/
const RAPIDAPI_KEY = 'YOUR_RAPIDAPI_KEY_HERE'; 

async function fetchMarketData(filters = {}) {
    console.log("--- Starting Data Acquisition ---");
    console.log("Filters Applied:", filters);

    // Try Source: RapidAPI (Real-time Mandi Price API)
    if (RAPIDAPI_KEY && RAPIDAPI_KEY !== 'YOUR_RAPIDAPI_KEY_HERE') {
        try {
            console.log("Attempting Source (RapidAPI)...");
            const response = await fetch("https://mandi-prices-india.p.rapidapi.com/mandi", {
                method: "GET",
                headers: {
                    "X-RapidAPI-Key": RAPIDAPI_KEY,
                    "X-RapidAPI-Host": "mandi-prices-india.p.rapidapi.com"
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data && data.records && data.records.length > 0) {
                    console.log("Source Success: Records found", data.records.length);
                    return data.records;
                }
            } else {
                console.warn(`Source failed with status: ${response.status}`);
            }
        } catch (e) {
            console.error("Source Error:", e.message);
        }
    } else {
        console.warn("RapidAPI Key is missing or default. Please provide a valid key.");
    }

    // Fallback: Mock Data (Ensures the app always works during development)
    console.log("All live sources failed/unavailable/missing key. Using high-quality fallback data for demo.");
    return getMockData(filters);
}

function getMockData(filters) {
    const mockRecords = [
        { state: "Maharashtra", district: "Pune", market: "APMC Pune", commodity: "Potato", min_price: "1200", max_price: "1800", modal_price: "1500" },
        { state: "Maharashtra", district: "Nashik", market: "Lasalgaon", commodity: "Onion", min_price: "800", max_price: "1400", modal_price: "1100" },
        { state: "Gujarat", district: "Ahmedabad", market: "Ahmedabad", commodity: "Wheat", min_price: "2100", max_price: "2500", modal_price: "2300" },
        { state: "Rajasthan", district: "Jaipur", market: "Jaipur", commodity: "Tomato", min_price: "1500", max_price: "2200", modal_price: "1900" },
        { state: "Uttar Pradesh", district: "Agra", market: "Agra", commodity: "Potato", min_price: "1100", max_price: "1600", modal_price: "1350" },
        { state: "Punjab", district: "Amritsar", market: "Amritsar", commodity: "Rice", min_price: "3200", max_price: "4000", modal_price: "3600" }
    ];

    // Simple filtering logic for mock data
    return mockRecords.filter(r => {
        const stateMatch = !filters.state || filters.state.includes("*") || filters.state.includes("Select") || r.state.toLowerCase() === filters.state.toLowerCase();
        const commMatch = !filters.commodity || filters.commodity.includes("*") || filters.commodity.includes("Select") || r.commodity.toLowerCase() === filters.commodity.toLowerCase();
        return stateMatch && commMatch;
    });
}

async function handleDailyReport() {
    // Detect which table is present on the current page
    const tableBody = document.querySelector('#report-table-body') || document.querySelector('#analysis-table-body');
    if (!tableBody) return;

    const colSpan = tableBody.id === 'report-table-body' ? 7 : 5;
    tableBody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center;">Fetching live data from available sources...</td></tr>`;

    const filters = {
        state: document.querySelector('#state-select')?.value,
        commodity: document.querySelector('#commodity-select')?.value,
        district: document.querySelector('#district-select')?.value,
        market: document.querySelector('#market-select')?.value
    };

    const result = await fetchMarketData(filters);

    if (!result || result.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center;">No data found. Try different filters or refresh.</td></tr>`;
        return;
    }

    if (tableBody.id === 'report-table-body') {
        tableBody.innerHTML = result.map(record => `
            <tr>
                <td style="padding:10px;">${record.state || '-'}</td>
                <td style="padding:10px;">${record.district || '-'}</td>
                <td style="padding:10px;">${record.market || '-'}</td>
                <td style="padding:10px;">${record.commodity || '-'}</td>
                <td style="padding:10px;">₹${record.min_price || '-'}</td>
                <td style="padding:10px;">₹${record.max_price || '-'}</td>
                <td style="padding:10px;">₹${record.modal_price || '-'}</td>
            </tr>
        `).join('');
    } else {
        // Handle #analysis-table-body (Monthly/Weekly views)
        tableBody.innerHTML = result.map(record => `
            <tr>
                <td style="padding:10px;">${record.market || '-'} (${record.state || '-'})</td>
                <td style="padding:10px;">₹${record.min_price || '-'}</td>
                <td style="padding:10px;">₹${record.max_price || '-'}</td>
                <td style="padding:10px;">₹${record.modal_price || '-'}</td>
                <td style="padding:10px;">${record.price_status || 'Stable'}</td>
            </tr>
        `).join('');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const submitBtn = document.querySelector('.submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleDailyReport();
        });
    }
});
