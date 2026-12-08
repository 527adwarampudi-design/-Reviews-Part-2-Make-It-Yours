
/* ==========================================
   JUNIPER & GRAIN - MAIN JAVASCRIPT
========================================== */

// Google Apps Script Web App URLs

const MENU_API = "https://script.google.com/macros/s/AKfycbwXROpVONbwGyXE_9OggCYznSzMSWdmvajZ4JmQVQFq8ysqLrsloKBpvd4NBo6dZESyzA/exec";

const REVIEWS_API = "https://script.google.com/macros/s/AKfycbzznpnU0roH-oR4MdgHxU0VHCzl4AWqrL20xwIdYLMCTyvHaCCQB5Xa9V-rqfsRRCOM/exec";


// ==========================================
// 1. MENU FUNCTIONALITY
// ==========================================

let menuItems = [];

async function loadMenu() {
    const menuContainer = document.getElementById("menuContainer");

    try {
        const response = await fetch(MENU_API);

        if (!response.ok) {
            throw new Error("Unable to load menu.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Menu data is not in the expected format.");
        }

        menuItems = data;

        createCategoryFilters();
        displayMenu(menuItems);

    } catch (error) {
        console.error("Error loading menu:", error);

        if (menuContainer) {
            menuContainer.textContent =
                "Sorry, the menu could not be loaded. Please try again later.";
        }
    }
}


// Display menu items

function displayMenu(items) {
    const menuContainer = document.getElementById("menuContainer");

    if (!menuContainer) return;

    menuContainer.innerHTML = "";

    if (items.length === 0) {
        menuContainer.innerHTML = "<p>No menu items found.</p>";
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "menu-card";

        const image = document.createElement("img");
        image.src = item.image || "";
        image.alt = item.name || "Menu item";

        const content = document.createElement("div");
        content.className = "menu-card-content";

        const heading = document.createElement("h3");
        heading.textContent = item.name || "";

        const description = document.createElement("p");
        description.textContent = item.description || "";

        const price = document.createElement("span");
        price.className = "menu-price";
        price.textContent = item.price || "";

        content.append(heading, description, price);
        card.append(image, content);

        menuContainer.appendChild(card);
    });
}


// ==========================================
// 2. MENU CATEGORY FILTERS
// ==========================================

function createCategoryFilters() {
    const filtersContainer = document.getElementById("filters");

    if (!filtersContainer) return;

    filtersContainer.innerHTML = "";

    const categories = [
        "all",
        ...new Set(
            menuItems
                .map(item => item.category)
                .filter(category => category)
                .map(category => String(category).trim())
        )
    ];

    categories.forEach(category => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent =
            category === "all"
                ? "All"
                : category.charAt(0).toUpperCase() + category.slice(1);

        button.className = category === "all" ? "active" : "";

        button.addEventListener("click", () => {
            document.querySelectorAll("#filters button").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            filterMenu(category);
        });

        filtersContainer.appendChild(button);
    });
}


function filterMenu(category) {
    const searchInput = document.getElementById("search-input");

    const searchValue = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    let filteredItems = menuItems;

    if (category.toLowerCase() !== "all") {
        filteredItems = filteredItems.filter(item =>
            String(item.category || "").toLowerCase() ===
            category.toLowerCase()
        );
    }

    if (searchValue) {
        filteredItems = filteredItems.filter(item =>
            String(item.name || "").toLowerCase().includes(searchValue) ||
            String(item.description || "").toLowerCase().includes(searchValue)
        );
    }

    displayMenu(filteredItems);
}


// ==========================================
// 3. MENU SEARCH
// ==========================================

function searchMenu() {
    const searchInput = document.getElementById("search-input");

    if (!searchInput) return;

    const searchValue = searchInput.value.trim().toLowerCase();

    const activeFilter = document.querySelector("#filters button.active");

    const category = activeFilter
        ? activeFilter.textContent.trim().toLowerCase()
        : "all";

    let filteredItems = menuItems;

    if (category !== "all") {
        filteredItems = filteredItems.filter(item =>
            String(item.category || "").toLowerCase() === category
        );
    }

    filteredItems = filteredItems.filter(item =>
        String(item.name || "").toLowerCase().includes(searchValue) ||
        String(item.description || "").toLowerCase().includes(searchValue)
    );

    displayMenu(filteredItems);
}


// ==========================================
// 4. CUSTOMER REVIEWS
// ==========================================

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");


// BONUS FEATURE VARIABLES

let allReviews = [];
let selectedRating = "all";
let sortOrder = "high-low";


// ==========================================
// 5. REVIEW HELPER FUNCTIONS
// ==========================================

function clean(text) {
    return String(text ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


function stars(rating) {
    const count = Math.min(
        5,
        Math.max(0, Math.round(Number(rating)) || 0)
    );

    return "★".repeat(count) + "☆".repeat(5 - count);
}


function showMessage(text, type) {
    if (!message) return;

    message.textContent = text;
    message.className = "message " + type;
}


// ==========================================
// 6. BONUS: CREATE REVIEW CONTROLS
// ==========================================

function createReviewControls() {

    if (!reviewsBox || document.getElementById("review-controls")) {
        return;
    }

    const controls = document.createElement("div");

    controls.id = "review-controls";
    controls.className = "review-controls";

    controls.innerHTML = `
        <div class="review-control">

            <label for="rating-filter">
                Filter by Rating
            </label>

            <select id="rating-filter">
                <option value="all">All Ratings</option>
                <option value="5">★★★★★ 5 Stars</option>
                <option value="4">★★★★ 4 Stars</option>
                <option value="3">★★★ 3 Stars</option>
                <option value="2">★★ 2 Stars</option>
                <option value="1">★ 1 Star</option>
            </select>

        </div>

        <div class="review-control">

            <label for="review-sort">
                Sort Reviews
            </label>

            <select id="review-sort">
                <option value="high-low">
                    Highest Rated First
                </option>

                <option value="low-high">
                    Lowest Rated First
                </option>
            </select>

        </div>
    `;

    reviewsBox.parentElement.insertBefore(controls, reviewsBox);

    document.getElementById("rating-filter").addEventListener("change", function() {

        selectedRating = this.value;

        displayFilteredReviews();

    });

    document.getElementById("review-sort").addEventListener("change", function() {

        sortOrder = this.value;

        displayFilteredReviews();

    });
}


// ==========================================
// 7. GET REVIEWS FROM GOOGLE SHEETS
// ==========================================

async function loadReviews() {

    const response = await fetch(REVIEWS_API);

    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }

    return await response.json();
}


// ==========================================
// 8. DISPLAY CUSTOMER REVIEWS
// ==========================================

function showReviews(reviews) {

    if (!reviewsBox || !summary) return;

    allReviews = Array.isArray(reviews) ? reviews : [];

    if (allReviews.length === 0) {

        summary.textContent = "";

        reviewsBox.innerHTML =
            "<p>No reviews yet. Please leave us one!</p>";

        return;
    }

    // Calculate average rating

    const total = allReviews.reduce(
        (sum, review) => sum + (Number(review.rating) || 0),
        0
    );

    const average = (total / allReviews.length).toFixed(1);

    summary.textContent =
        average + " out of 5 | " + allReviews.length + " reviews";

    // Create filter and sort controls

    createReviewControls();

    // Display reviews

    displayFilteredReviews();
}


// ==========================================
// 9. BONUS: FILTER AND SORT REVIEWS
// ==========================================

function displayFilteredReviews() {

    if (!reviewsBox) return;

    let filteredReviews = [...allReviews];

    // Filter by star rating

    if (selectedRating !== "all") {

        filteredReviews = filteredReviews.filter(review =>
            Math.round(Number(review.rating)) === Number(selectedRating)
        );

    }

    // Sort by rating

    if (sortOrder === "high-low") {

        filteredReviews.sort((a, b) =>
            Number(b.rating) - Number(a.rating)
        );

    } else if (sortOrder === "low-high") {

        filteredReviews.sort((a, b) =>
            Number(a.rating) - Number(b.rating)
        );

    }

    // Check if reviews match the filter

    if (filteredReviews.length === 0) {

        reviewsBox.innerHTML =
            "<p class='no-reviews'>No reviews match this rating. Try another filter!</p>";

        return;
    }

    // Create review cards

    let html = "";

    filteredReviews.forEach(review => {

        html += `
            <article class="review">

                <h3>${clean(review.name)}</h3>

                <span class="stars"
                    aria-label="${Number(review.rating) || 0} out of 5 stars">
                    ${stars(review.rating)}
                </span>

                <p>${clean(review.comment)}</p>

                <p class="date">${clean(review.date || "")}</p>

            </article>
        `;

    });

    reviewsBox.innerHTML = html;
}


// ==========================================
// 10. START AND LOAD REVIEWS
// ==========================================

async function startReviews() {

    if (!reviewsBox) return;

    reviewsBox.innerHTML = "<p>Loading reviews...</p>";

    try {

        const reviews = await loadReviews();

        showReviews(reviews);

    } catch (error) {

        console.error("Error loading reviews:", error);

        reviewsBox.innerHTML =
            "<p>Sorry, we couldn't load the reviews. Please try again later.</p>";

    }
}


// ==========================================
// 11. POST NEW CUSTOMER REVIEW
// ==========================================

async function sendReview(review) {

    const response = await fetch(REVIEWS_API, {
        method: "POST",
        body: JSON.stringify(review)
    });

    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }

    const reply = await response.json();

    if (reply.result !== "success") {

        throw new Error(
            reply.message ||
            "The sheet didn't save the review. Please try again later."
        );

    }
}


// ==========================================
// 12. HANDLE REVIEW FORM SUBMISSION
// ==========================================

async function postReview(event) {

    event.preventDefault();

    if (!form || !submitButton) return;

    // Collect information from the form

    const review = {
        name: document.getElementById("name").value.trim(),
        rating: document.getElementById("rating").value,
        comment: document.getElementById("comment").value.trim()
    };

    // Check required fields

    if (review.name === "" || review.comment === "") {

        showMessage(
            "Please fill in your name and comment.",
            "error"
        );

        return;
    }

    if (review.rating === "") {

        showMessage(
            "Please select a rating.",
            "error"
        );

        return;
    }

    // Disable button while submitting

    submitButton.disabled = true;

    showMessage("Sending your review...", "");

    try {

        // Send review to Google Sheets

        await sendReview(review);

        showMessage(
            "Thanks, " + review.name + "! Your review is posted!",
            "success"
        );

        // Clear the form

        form.reset();

        // Reload reviews from Google Sheets

        await startReviews();

    } catch (error) {

        console.error("Error submitting review:", error);

        showMessage(
            "Sorry, we couldn't post your review. Please try again later.",
            "error"
        );

    } finally {

        // Enable button again

        submitButton.disabled = false;

    }
}


// ==========================================
// 13. INITIALIZE WEBSITE
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    // Load menu

    loadMenu();

    // Connect menu search

    const searchInput = document.getElementById("search-input");

    if (searchInput) {

        searchInput.addEventListener("input", searchMenu);

    }

    // Load customer reviews

    if (reviewsBox) {

        startReviews();

    }

    // Connect review form

    if (form) {

        form.addEventListener("submit", postReview);

    }

});
