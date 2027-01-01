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
// Doctor Profile Popup Functionality

function viewDoctorProfile(button) {

    const doctorCard = button.closest(".doctor-card");

    const doctorName = doctorCard.querySelector("h3").textContent;

    const specialization = doctorCard.querySelector(".doctor-info p").textContent;

    const experience = doctorCard.querySelector(".doctor-info span").textContent;

    document.getElementById("popupDoctorName").textContent = doctorName;

    document.getElementById("popupDoctorSpecialization").textContent = specialization;

    document.getElementById("popupDoctorExperience").textContent = experience;

    document.getElementById("doctorProfilePopup").style.display = "flex";
}


// Close Doctor Profile Popup

function closeDoctorProfile() {

    document.getElementById("doctorProfilePopup").style.display = "none";

}

// Show Appointment Booking Form

function showAppointmentForm() {

    const appointmentForm = document.getElementById("appointmentForm");

    appointmentForm.style.display = "block";

    appointmentForm.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


// Set minimum appointment date to today

const appointmentDateInput = document.getElementById("appointmentDate");

if (appointmentDateInput) {

    const today = new Date();

    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    appointmentDateInput.min = localDate;

}


// Submit Appointment


async function submitAppointment(event) {

    event.preventDefault();

    const patientName = document.getElementById("patientName").value.trim();
    const patientMobile = document.getElementById("patientMobile").value.trim();
    const appointmentDate = document.getElementById("appointmentDate").value;
    const appointmentTime = document.getElementById("appointmentTime").value;
    const doctorName = document.getElementById("popupDoctorName").textContent;
    const specialization = document.getElementById("popupDoctorSpecialization").textContent;

    if (!/^[0-9]{10}$/.test(patientMobile)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    const submitButton = document.querySelector("#appointmentForm button[type='submit']");

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {

        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError) throw userError;

        if (!user) {
            alert("Please login before booking an appointment.");
            return;
        }

        const { error } = await supabaseClient
            .from("appointments")
            .insert([{
                patient_id: user.id,
                patient_name: patientName,
                patient_mobile: patientMobile,
                doctor_name: doctorName,
                specialization: specialization,
                appointment_date: appointmentDate,
                appointment_time: appointmentTime
            }]);

        if (error) throw error;

        alert(
            "Appointment Request Submitted Successfully!\n\n" +
            "Your appointment has been saved."
        );

        document.getElementById("appointmentForm").reset();
        document.getElementById("appointmentForm").style.display = "none";
        closeDoctorProfile();

    } catch (error) {

        console.error("Appointment Error:", error);
        alert("Appointment submission failed: " + error.message);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Submit Appointment";

    }
}

// ==================================
// SUPABASE CONNECTION
// ==================================

const SUPABASE_URL = "https://kpyxomrqpdybfjkmpkle.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fTJOICabPth57lOtgqoqGQ_34lvBaub";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
);
// Check existing patient login session on page load
supabaseClient.auth.getSession().then(({ data, error }) => {

    if (error) {
        console.error("Session Error:", error);
        return;
    }

    if (data.session) {
        document.getElementById("patientLogoutBtn").style.display = "inline-block";
        document.getElementById("myAppointmentsLink").style.display = "inline-block";
document.getElementById("myAppointments").classList.add("dashboard-visible");
        loadMyAppointments();
        document.getElementById("myAppointments").style.display = "block";
        document.getElementById("myAppointments").classList.add("dashboard-visible");
    }

});
// ==================================
// LOGIN AND REGISTER POPUP
// ==================================

let authMode = "login";

function openAuthPopup(mode) {
    authMode = mode;

    document.getElementById("authPopup").style.display = "flex";

    document.getElementById("authTitle").textContent =
        mode === "register" ? "Patient Registration" : "Patient Login";

    document.getElementById("authSubmitBtn").textContent =
        mode === "register" ? "Register" : "Login";

    document.getElementById("authName").style.display =
        mode === "register" ? "block" : "none";

    document.getElementById("authName").required =
        mode === "register";

    document.getElementById("authMessage").textContent = "";
    document.getElementById("authForm").reset();
}

function closeAuthPopup() {
    document.getElementById("authPopup").style.display = "none";
}

document.getElementById("loginBtn").addEventListener("click", function () {
    openAuthPopup("login");
});

document.getElementById("registerBtn").addEventListener("click", function () {
    openAuthPopup("register");
});

// ==================================
// PATIENT AUTHENTICATION
// ==================================

document.getElementById("authForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("authName").value.trim();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;

    const message = document.getElementById("authMessage");
    const submitButton = document.getElementById("authSubmitBtn");

    submitButton.disabled = true;
    message.textContent = "Please wait...";

    try {
        if (authMode === "register") {

            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
    emailRedirectTo: "https://techlynx-healthcare.github.io/techlynx-healthcare/",
    data: {
                        full_name: name
                    }
                }
            });

            if (error) throw error;

            message.textContent = data.session
                ? "Registration successful! You are logged in."
                : "Registration successful! Please check your email to verify your account.";

        } else {

            const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: password
});


            if (error) throw error;

            message.textContent = "Login successful! Welcome to Techlynx Healthcare.";

// Show My Appointments link after login
document.getElementById("patientLogoutBtn").style.display = "inline-block";
document.getElementById("myAppointmentsLink").style.display = "inline-block";
document.getElementById("myAppointments").classList.add("dashboard-visible");
document.getElementById("myAppointments").style.display = "block";
await loadMyAppointments();
setTimeout(closeAuthPopup, 1500);
        }

    } catch (error) {

        message.textContent = error.message;

    } finally {

        submitButton.disabled = false;
    }
});
// My Appointments Dashboard
document.getElementById("myAppointmentsLink").addEventListener("click", async function (event) {

    event.preventDefault();

    const dashboard = document.getElementById("myAppointments");

    dashboard.style.display = "block";

    dashboard.scrollIntoView({
        behavior: "smooth"
    });

    await loadMyAppointments();
});


// Load Patient Appointments from Supabase

async function loadMyAppointments() {

    const appointmentsList = document.getElementById("appointmentsList");

    appointmentsList.textContent = "Loading your appointments...";

    try {

        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError) throw userError;

        if (!user) {
            appointmentsList.textContent = "Please login to view your appointments.";
            return;
        }

        // Patient Profile
        const patientName =
            user.user_metadata?.full_name || "Patient";

        document.getElementById("patientWelcomeName").textContent =
            "Welcome, " + patientName + "!";

        document.getElementById("dashboardPatientName").textContent =
            patientName;

        document.getElementById("dashboardPatientEmail").textContent =
            user.email || "Not available";

        // Fetch Appointments
        const { data, error } = await supabaseClient
            .from("appointments")
            .select("id, patient_name, doctor_name, specialization, appointment_date, appointment_time, status")
            .eq("patient_id", user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const appointments = data || [];

        // Appointment Summary
        document.getElementById("totalAppointments").textContent =
            appointments.length;

        document.getElementById("pendingAppointments").textContent =
            appointments.filter(a => a.status === "Pending").length;

        document.getElementById("confirmedAppointments").textContent =
            appointments.filter(a => a.status === "Confirmed").length;

        document.getElementById("rejectedAppointments").textContent =
            appointments.filter(a => a.status === "Rejected").length;

        // Display Appointment Cards
        appointmentsList.innerHTML = "";

        if (appointments.length === 0) {
            appointmentsList.textContent = "No appointments found.";
            return;
        }

        appointments.forEach(function (appointment) {

            const card = document.createElement("div");
            card.className = "appointment-card";

            const details = [
                ["Patient", appointment.patient_name],
                ["Doctor", appointment.doctor_name],
                ["Specialization", appointment.specialization || "Not available"],
                ["Date", appointment.appointment_date],
                ["Time", appointment.appointment_time],
                ["Status", appointment.status]
            ];

            details.forEach(function (detail) {

                const paragraph = document.createElement("p");
                paragraph.textContent = detail[0] + ": " + detail[1];

                card.appendChild(paragraph);

            });

           
            if (appointment.status === "Pending") {
    const cancelButton = document.createElement("button");
    cancelButton.textContent = "Cancel Appointment";
    cancelButton.className = "cancel-appointment-btn";

    cancelButton.onclick = async function () {
        if (!confirm("Are you sure you want to cancel this appointment?")) return;

        const { error } = await supabaseClient
            .from("appointments")
            .update({ status: "Cancelled" })
            .eq("id", appointment.id)
            .eq("patient_id", (await supabaseClient.auth.getUser()).data.user.id)
            .eq("status", "Pending");

        if (error) {
            alert("Cancellation failed: " + error.message);
            return;
        }

        alert("Appointment cancelled successfully!");
await loadMyAppointments();
};

card.appendChild(cancelButton);
}

appointmentsList.appendChild(card);

});

} catch (error) {

        console.error("Appointments Error:", error);

        appointmentsList.textContent =
            "Unable to load appointments: " + error.message;

    }
}
document.getElementById("patientLogoutBtn")?.addEventListener("click", async function () {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }
    document.getElementById("myAppointments").style.display = "none";
    document.getElementById("myAppointments").classList.remove("dashboard-visible");
    document.getElementById("myAppointmentsLink").style.display = "none";
    document.getElementById("loginBtn").style.display = "inline-block";
    document.getElementById("registerBtn").style.display = "inline-block";
    document.getElementById("patientLogoutBtn").style.display = "none";
    alert("Logged out successfully!");
});

/* =====================================
   TECHLYNX HOSPITAL PORTAL
   UI INTERACTIONS
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const registerSection = document.getElementById("hospitalRegisterSection");
    const loginSection = document.getElementById("hospitalLoginSection");
    const dashboard = document.getElementById("hospitalDashboard");

    const registerForm = document.getElementById("hospitalRegisterForm");
    const loginForm = document.getElementById("hospitalLoginForm");

    const showLogin = document.getElementById("showHospitalLogin");
    const showRegister = document.getElementById("showHospitalRegister");
    const logout = document.getElementById("hospitalLogout");

    if (!registerSection || !loginSection || !dashboard) return;

    showLogin.addEventListener("click", function (e) {
        e.preventDefault();
        registerSection.hidden = true;
        loginSection.hidden = false;
        dashboard.hidden = true;
    });

    showRegister.addEventListener("click", function (e) {
        e.preventDefault();
        registerSection.hidden = false;
        loginSection.hidden = true;
        dashboard.hidden = true;
    });
    async function loadHospitalDashboard(user) {
        const { data: hospital, error } = await supabaseClient
            .from("hospitals")
            .select("*")
            .eq("id", user.id)
            .single();

        if (error || !hospital) {
            throw new Error("Hospital profile not found. Please contact support.");
        }

        document.getElementById("hospitalWelcome").textContent =
            "Welcome, " + hospital.hospital_name;

        document.getElementById("hospitalProfileInfo").textContent =
            "Location: " + hospital.hospital_location +
            " | Email: " + hospital.hospital_email +
            " | Phone: " + hospital.hospital_phone +
            " | Type: " + hospital.hospital_type;

        registerSection.hidden = true;
        loginSection.hidden = true;
        dashboard.hidden = false;
    }

    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const message = document.getElementById("hospitalRegisterMessage");
        message.textContent = "Registering hospital...";

        const hospitalName = document.getElementById("hospitalName").value.trim();
        const hospitalLocation = document.getElementById("hospitalLocation").value.trim();
        const hospitalEmail = document.getElementById("hospitalEmail").value.trim();
        const hospitalPhone = document.getElementById("hospitalPhone").value.trim();
        const hospitalType = document.getElementById("hospitalType").value;
        const password = document.getElementById("hospitalPassword").value;

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email: hospitalEmail,
                password: password,
                options: {
                    emailRedirectTo: "https://techlynx-healthcare.github.io/techlynx-healthcare/",
                    data: {
                        account_type: "hospital",
                        hospital_name: hospitalName,
                        hospital_location: hospitalLocation,
                        hospital_phone: hospitalPhone,
                        hospital_type: hospitalType
                    }
                }
            });

            if (error) throw error;

            if (data.session) {
                await loadHospitalDashboard(data.user);
                message.textContent = "Hospital registration successful!";
            } else {
                message.textContent =
                    "Registration successful! Please verify your email, then login.";
                registerSection.hidden = true;
                loginSection.hidden = false;
            }

        } catch (error) {
            message.textContent = error.message;
        }
    });

    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const message = document.getElementById("hospitalLoginMessage");
        message.textContent = "Logging in...";

        const email = document.getElementById("hospitalLoginEmail").value.trim();
        const password = document.getElementById("hospitalLoginPassword").value;

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            await loadHospitalDashboard(data.user);
            message.textContent = "Login successful!";

        } catch (error) {
            message.textContent = error.message;
        }
    });

    // HOSPITAL DOCTOR MANAGEMENT
    const addDoctorForm = document.getElementById("addDoctorForm");
    const hospitalDoctorsList = document.getElementById("hospitalDoctorsList");

    async function loadHospitalDoctors() {
        if (!hospitalDoctorsList) return;

        const { data: { user } } = await supabaseClient.auth.getUser();

        if (!user) return;

        const { data: doctors, error } = await supabaseClient
            .from("doctors")
            .select("*")
            .eq("hospital_id", user.id)
            .order("created_at", { ascending: false });

        if (error) {
            hospitalDoctorsList.textContent = error.message;
            return;
        }

        hospitalDoctorsList.innerHTML = "";

        if (!doctors || doctors.length === 0) {
            hospitalDoctorsList.textContent = "No doctors added yet.";
            return;
        }

        doctors.forEach(function (doctor) {
            const card = document.createElement("div");
            const details = document.createElement("p");
            const deleteButton = document.createElement("button");

            details.textContent =
                doctor.doctor_name + " | " +
                doctor.specialization + " | " +
                doctor.qualification + " | " +
                doctor.experience_years + " Years | Fee: " +
                doctor.consultation_fee;

            deleteButton.textContent = "Delete Doctor";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit Doctor";

            editButton.addEventListener("click", async function () {
                const doctorName = prompt("Doctor Name:", doctor.doctor_name);
                if (doctorName === null) return;

                const specialization = prompt("Specialization:", doctor.specialization);
                if (specialization === null) return;

                const qualification = prompt("Qualification:", doctor.qualification || "");
                if (qualification === null) return;

                const experience = prompt("Experience:", doctor.experience_years);
                if (experience === null) return;

                const fee = prompt("Consultation Fee:", doctor.consultation_fee);
                if (fee === null) return;

                const phone = prompt("Contact Number:", doctor.phone || "");
                if (phone === null) return;

                const { error } = await supabaseClient
                    .from("doctors")
                    .update({
                        doctor_name: doctorName.trim(),
                        specialization: specialization.trim(),
                        qualification: qualification.trim(),
                        experience_years: Number(experience) || 0,
                        consultation_fee: Number(fee) || 0,
                        phone: phone.trim()
                    })
                    .eq("id", doctor.id)
                    .eq("hospital_id", user.id);

                if (error) {
                    alert(error.message);
                    return;
                }

                alert("Doctor details updated successfully!");
                await loadHospitalDoctors();
            });

            card.appendChild(editButton);

            deleteButton.addEventListener("click", async function () {
                if (!confirm("Delete this doctor?")) return;

                const { error } = await supabaseClient
                    .from("doctors")
                    .delete()
                    .eq("id", doctor.id)
                    .eq("hospital_id", user.id);

                if (error) {
                    alert(error.message);
                    return;
                }

                loadHospitalDoctors();
            });

            card.appendChild(details);
            card.appendChild(deleteButton);
            hospitalDoctorsList.appendChild(card);
        });

        const totalDoctors = document.getElementById("hospitalTotalDoctors");
        if (totalDoctors) totalDoctors.textContent = doctors.length;
    }

    if (addDoctorForm) {
        addDoctorForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            const message = document.getElementById("doctorMessage");
            message.textContent = "Adding doctor...";

            const { data: { user }, error: userError } =
                await supabaseClient.auth.getUser();

            if (userError || !user) {
                message.textContent = "Please login as a hospital.";
                return;
            }

            const { error } = await supabaseClient.from("doctors").insert({
                hospital_id: user.id,
                doctor_name: document.getElementById("doctorName").value.trim(),
                specialization: document.getElementById("doctorSpecialization").value.trim(),
                qualification: document.getElementById("doctorQualification").value.trim(),
                experience_years: Number(document.getElementById("doctorExperience").value) || 0,
                consultation_fee: Number(document.getElementById("doctorFee").value) || 0,
                phone: document.getElementById("doctorPhone").value.trim()
            });

            if (error) {
                message.textContent = error.message;
                return;
            }

            message.textContent = "Doctor added successfully!";
            addDoctorForm.reset();
            await loadHospitalDoctors();
        });

        loadHospitalDoctors();
    }
    logout.addEventListener("click", async function () {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert(error.message);
            return;
        }

        dashboard.hidden = true;
        loginSection.hidden = false;
        registerSection.hidden = true;
        loginForm.reset();
    });




});
