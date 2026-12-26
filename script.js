// Disable browser scroll position restoration
if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

// Always start from the top after page load or refresh
window.addEventListener("pageshow", function () {
    if (window.location.hash) {
        history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search
        );
    }

    window.scrollTo(0, 0);
});

// Dynamic Hospital Search and Filter

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("hospitalSearch");
    const searchButton = document.getElementById("hospitalSearchBtn");
    const typeFilter = document.getElementById("hospitalTypeFilter");
    const resultsCount = document.getElementById("hospitalResultsCount");
    const hospitalCards = document.querySelectorAll(".hospital-card");
    const hospitalContainer = document.querySelector(".hospitals-container");

    if (!searchInput || !searchButton || !typeFilter ||
        !resultsCount || !hospitalContainer) {
        return;
    }

    const noResults = document.createElement("p");
    noResults.textContent = "No hospitals found. Try another search.";
    noResults.style.cssText =
        "display:none; text-align:center; padding:25px; color:#64748b;";
    hospitalContainer.appendChild(noResults);

    function searchHospitals() {

        const searchText = searchInput.value.trim().toLowerCase();
        const selectedType = typeFilter.value.toLowerCase();

        let visibleCount = 0;

        hospitalCards.forEach(function (card) {

            const hospitalName =
                card.querySelector("h3").textContent.toLowerCase();

            const hospitalDetails =
                card.querySelector(".hospital-info").textContent.toLowerCase();

            const hospitalType =
                card.querySelector(".hospital-tag").textContent.toLowerCase();

            const matchesSearch =
                hospitalName.includes(searchText) ||
                hospitalDetails.includes(searchText);

            const matchesType =
                selectedType === "all" ||
                hospitalType.includes(selectedType);

            if (matchesSearch && matchesType) {
                card.style.display = "";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        resultsCount.textContent =
            visibleCount + (visibleCount === 1
                ? " hospital found"
                : " hospitals found");

        noResults.style.display =
            visibleCount === 0 ? "block" : "none";
    }

    searchButton.addEventListener("click", searchHospitals);

    searchInput.addEventListener("input", searchHospitals);

    typeFilter.addEventListener("change", searchHospitals);

    resultsCount.textContent =
        hospitalCards.length + " demo hospitals available";
});

// Hospital Details Popup Functionality

window.showHospitalDetails = function (button) {

    const card = button.closest(".hospital-card");

    if (!card) return;

    const name = card.querySelector("h3").textContent;
    const type = card.querySelector(".hospital-tag").textContent;
    const image = card.querySelector(".hospital-image img");
    const paragraphs = card.querySelectorAll(".hospital-info p");

    const modal = document.getElementById("hospitalDetailsModal");

    document.getElementById("modalHospitalName").textContent = name;
    document.getElementById("modalHospitalType").textContent = type;

    document.getElementById("modalHospitalImage").src = image.src;
    document.getElementById("modalHospitalImage").alt = name;

    document.getElementById("modalHospitalLocation").textContent =
        paragraphs[0]?.textContent || "Location information unavailable";

    document.getElementById("modalHospitalSpecialities").textContent =
        paragraphs[1]?.textContent || "Speciality information unavailable";

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
};


// Close Hospital Details Popup

window.closeHospitalDetails = function () {

    document.getElementById("hospitalDetailsModal").style.display = "none";

    document.body.style.overflow = "";
};


// Close popup when clicking outside

document.getElementById("hospitalDetailsModal").addEventListener("click", function (event) {

    if (event.target === this) {
        closeHospitalDetails();
    }

});


// Close popup using Escape key

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeHospitalDetails();
    }

});

// Doctors Search and Filter Functionality

const doctorSearch = document.getElementById("doctorSearch");
const specializationFilter = document.getElementById("specializationFilter");

const doctorCards = document.querySelectorAll(".doctor-card");

function filterDoctors() {

    const searchValue = doctorSearch.value.toLowerCase().trim();
    const selectedSpecialization = specializationFilter.value;

    doctorCards.forEach((card) => {

        const doctorName = card.querySelector("h3").textContent.toLowerCase();
        const specialization = card.querySelector(".doctor-info p").textContent.toLowerCase();

        const matchesSearch =
            doctorName.includes(searchValue) ||
            specialization.includes(searchValue);

        const matchesSpecialization =
            selectedSpecialization === "all" ||
            specialization === selectedSpecialization.toLowerCase();

        if (matchesSearch && matchesSpecialization) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }

    });
}

doctorSearch.addEventListener("input", filterDoctors);
specializationFilter.addEventListener("change", filterDoctors);


