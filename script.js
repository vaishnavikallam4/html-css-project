// MediCare - Doctor Appointment Management System
// JavaScript functionality

// ==================== Global Variables ====================
let currentUser = null;
let appointments = [];
let doctors = [];
let reports = [];

// Protected pages that require login
const protectedPages = [
    'doctor-list.html',
    'patient-dashboard.html',
    'book-appointment.html',
    'appointment-history.html',
    'upload-report.html',
    'admin-dashboard.html'
];

// Admin Credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123',
    email: 'admin@medicare.com',
    role: 'admin'
};

// ==================== Utility Functions ====================

// Show alert message
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alert-container');
    if (!alertContainer) return;
    
    const iconMap = {
        'success': 'check-circle',
        'error': 'times-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <i class="fas fa-${iconMap[type]}"></i>
        <div>${message}</div>
    `;
    
    alertContainer.innerHTML = '';
    alertContainer.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}

// Generate random ID
function generateId() {
    return 'ID-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Generate queue number
function generateQueueNumber() {
    return '#Q-' + Math.floor(Math.random() * 900 + 100);
}

// Format date
function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
}

// Save to localStorage
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Get from localStorage
function getFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

// Toggle feature card details
function toggleFeatureDetails(card) {
    // Close all other cards first
    const allCards = document.querySelectorAll('.feature-card');
    allCards.forEach(otherCard => {
        if (otherCard !== card) {
            otherCard.classList.remove('active');
        }
    });
    
    // Toggle the clicked card
    card.classList.toggle('active');
}

// ==================== Authentication Guard ====================

// Update navigation menu based on login status
function updateNavigationForLoginStatus() {
    const currentUser = getFromStorage('currentUser');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!navMenu) return;
    
    // Check if we're on index page
    const isIndexPage = window.location.pathname.endsWith('index.html') || 
                        window.location.pathname.endsWith('/');
    
    if (isIndexPage && currentUser) {
        // User is logged in on homepage - show dashboard link instead of login/register
        const loginBtn = navMenu.querySelector('.btn-login');
        const registerBtn = navMenu.querySelector('.btn-register');
        
        if (loginBtn && registerBtn) {
            loginBtn.innerHTML = '<i class=\"fas fa-tachometer-alt\"></i> Dashboard';
            loginBtn.href = 'patient-dashboard.html';
            loginBtn.onclick = null;
            
            registerBtn.innerHTML = '<i class=\"fas fa-sign-out-alt\"></i> Logout';
            registerBtn.href = '#';
            registerBtn.onclick = function(e) {
                e.preventDefault();
                logout();
            };
        }
    }
}

// Check if user is logged in and redirect
function checkLoginAndRedirect(destination) {
    event.preventDefault();
    
    const currentUser = getFromStorage('currentUser');
    
    if (!currentUser) {
        // User not logged in - show alert and redirect to login
        alert('⚠️ Please login first to access this section!\n\nYou need to be logged in to view doctors, services, and other features.');
        
        // Save the intended destination
        sessionStorage.setItem('redirectAfterLogin', destination);
        
        // Redirect to login page
        window.location.href = 'login.html';
        return false;
    } else {
        // User is logged in - allow access
        if (destination.startsWith('#')) {
            // Internal anchor link
            const element = document.querySelector(destination);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            // External page
            window.location.href = destination;
        }
    }
}

// Check authentication on page load for protected pages
function checkPageAccess() {
    const currentPage = window.location.pathname.split('/').pop();
    
    // Check if current page is protected
    if (protectedPages.includes(currentPage)) {
        const currentUser = getFromStorage('currentUser');
        
        if (!currentUser) {
            // Not logged in - redirect to login
            alert('⚠️ Access Denied!\n\nYou must be logged in to access this page.\nPlease login or register to continue.');
            window.location.href = 'login.html';
        }
    }
}

// ==================== Navigation ====================

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
    // Check page access on load
    checkPageAccess();
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }
    
    // Close menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
    
    // Check if user is logged in
    currentUser = getFromStorage('currentUser');
    if (currentUser && document.getElementById('patientName')) {
        document.getElementById('patientName').textContent = currentUser.name;
    }
    
    // Update navigation based on login status
    updateNavigationForLoginStatus();
});

// ==================== Authentication ====================

// Registration Form Handler
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(registerForm);
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        
        // Validate passwords
        if (password !== confirmPassword) {
            showAlert('Passwords do not match!', 'error');
            return;
        }
        
        // Validate Aadhaar
        const aadhaar = formData.get('aadhaar');
        if (!/^\d{12}$/.test(aadhaar)) {
            showAlert('Please enter a valid 12-digit Aadhaar number', 'error');
            return;
        }
        
        // Validate phone
        const phone = formData.get('phone');
        if (!/^\d{10}$/.test(phone)) {
            showAlert('Please enter a valid 10-digit phone number', 'error');
            return;
        }
        
        // Create user object
        const user = {
            id: generateId(),
            name: formData.get('fullName'),
            aadhaar: aadhaar,
            phone: phone,
            email: formData.get('email'),
            dob: formData.get('dob'),
            gender: formData.get('gender'),
            address: formData.get('address'),
            password: password,
            registeredDate: new Date().toISOString()
        };
        
        // Get existing users
        let users = getFromStorage('users') || [];
        
        // Check if user already exists
        const userExists = users.some(u => u.aadhaar === aadhaar || u.email === user.email);
        if (userExists) {
            showAlert('User with this Aadhaar or Email already exists!', 'error');
            return;
        }
        
        // Save user
        users.push(user);
        saveToStorage('users', users);
        
        showAlert('Registration successful! Redirecting to login...', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    });
}

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(loginForm);
        const loginId = formData.get('loginId');
        const password = formData.get('password');
        
        // Check if it's admin login
        if ((loginId === ADMIN_CREDENTIALS.username || loginId === ADMIN_CREDENTIALS.email) && 
            password === ADMIN_CREDENTIALS.password) {
            // Admin login successful
            const adminUser = {
                id: 'ADMIN-001',
                name: 'Administrator',
                username: ADMIN_CREDENTIALS.username,
                email: ADMIN_CREDENTIALS.email,
                role: 'admin'
            };
            saveToStorage('currentUser', adminUser);
            showAlert('Admin login successful! Redirecting to admin dashboard...', 'success');
            setTimeout(() => {
                window.location.href = 'admin-dashboard.html';
            }, 1500);
            return;
        }
        
        // Get users from storage (for patient login)
        const users = getFromStorage('users') || [];
        
        // Find user
        const user = users.find(u => 
            (u.aadhaar === loginId || u.email === loginId) && u.password === password
        );
        
        if (user) {
            saveToStorage('currentUser', user);
            showAlert('Login successful! Redirecting...', 'success');
            
            // Check if there's a redirect destination
            const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
            
            setTimeout(() => {
                if (redirectUrl) {
                    sessionStorage.removeItem('redirectAfterLogin');
                    if (redirectUrl.startsWith('#')) {
                        window.location.href = 'index.html' + redirectUrl;
                    } else {
                        window.location.href = redirectUrl;
                    }
                } else {
                    window.location.href = 'patient-dashboard.html';
                }
            }, 1500);
        } else {
            showAlert('Invalid credentials! Please try again.', 'error');
        }
    });
}

// Switch login type
function switchLoginType(type) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.closest('.filter-btn').classList.add('active');
    
    const loginIdLabel = document.getElementById('loginIdLabel');
    const loginIdInput = document.getElementById('loginId');
    
    if (type === 'admin') {
        loginIdLabel.textContent = 'Admin Username';
        loginIdInput.placeholder = 'Enter admin username';
    } else {
        loginIdLabel.textContent = 'Aadhaar Number / Email';
        loginIdInput.placeholder = 'Enter your Aadhaar or Email';
    }
}

// Demo login
function demoLogin(type) {
    if (type === 'admin') {
        const adminUser = {
            id: 'ADMIN-001',
            name: 'Admin',
            role: 'admin',
            email: 'admin@medicare.com'
        };
        saveToStorage('currentUser', adminUser);
        window.location.href = 'admin-dashboard.html';
    } else {
        const demoUser = {
            id: 'DEMO-001',
            name: 'Demo Patient',
            aadhaar: '123456789012',
            email: 'demo@medicare.com'
        };
        saveToStorage('currentUser', demoUser);
        
        // Check if there's a redirect destination
        const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
        if (redirectUrl) {
            sessionStorage.removeItem('redirectAfterLogin');
            if (redirectUrl.startsWith('#')) {
                window.location.href = 'index.html' + redirectUrl;
            } else {
                window.location.href = redirectUrl;
            }
        } else {
            window.location.href = 'patient-dashboard.html';
        }
    }
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// ==================== Doctor Listing ====================

// Filter doctors by specialization
function filterBySpecialization(specialty) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const cards = document.querySelectorAll('.doctor-card');
    cards.forEach(card => {
        if (specialty === 'all' || card.dataset.specialty === specialty) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Search doctors
function filterDoctors() {
    const searchTerm = document.getElementById('searchDoctors').value.toLowerCase();
    const cards = document.querySelectorAll('.doctor-card');
    
    cards.forEach(card => {
        const name = card.querySelector('.doctor-name').textContent.toLowerCase();
        const specialty = card.querySelector('.doctor-specialty').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || specialty.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Book appointment from doctor card
function bookAppointment(doctorName, specialty) {
    // Save selected doctor to session
    sessionStorage.setItem('selectedDoctor', JSON.stringify({
        name: doctorName,
        specialty: specialty
    }));
    window.location.href = 'book-appointment.html';
}

// ==================== Appointment Booking ====================

// Update priority alert for emergency
function updatePriority() {
    const appointmentType = document.getElementById('appointmentType').value;
    const emergencyAlert = document.getElementById('emergencyAlert');
    
    if (appointmentType === 'emergency') {
        emergencyAlert.style.display = 'block';
    } else {
        emergencyAlert.style.display = 'none';
    }
}

// Load doctors by specialization
function loadDoctorsBySpecialization() {
    const specialization = document.getElementById('specialization').value;
    const doctorSelect = document.getElementById('doctor');
    
    // Sample doctors data
    const doctorsData = {
        'Cardiologist': ['Dr. Rajesh Kumar', 'Dr. Arun Mehta'],
        'Dentist': ['Dr. Priya Sharma', 'Dr. Neha Gupta'],
        'Neurologist': ['Dr. Amit Patel', 'Dr. Suresh Iyer'],
        'Dermatologist': ['Dr. Sneha Reddy', 'Dr. Kavita Singh'],
        'Pediatrician': ['Dr. Sunita Verma', 'Dr. Ravi Kumar'],
        'Orthopedic': ['Dr. Vikram Singh', 'Dr. Arjun Desai'],
        'ENT': ['Dr. Meera Nair', 'Dr. Deepak Sharma'],
        'Gynecologist': ['Dr. Anjali Kapoor', 'Dr. Pooja Patel']
    };
    
    doctorSelect.innerHTML = '<option value="">Select Doctor</option>';
    
    if (specialization && doctorsData[specialization]) {
        doctorsData[specialization].forEach(doctor => {
            const option = document.createElement('option');
            option.value = doctor;
            option.textContent = doctor;
            doctorSelect.appendChild(option);
        });
    }
}

// Load available time slots
function loadAvailableSlots() {
    const timeSlotSelect = document.getElementById('timeSlot');
    
    // Sample time slots
    const slots = [
        '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
        '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM',
        '04:30 PM', '05:00 PM'
    ];
    
    timeSlotSelect.innerHTML = '<option value="">Select Time Slot</option>';
    
    slots.forEach(slot => {
        const option = document.createElement('option');
        option.value = slot;
        option.textContent = slot;
        timeSlotSelect.appendChild(option);
    });
}

// Booking form handler
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
    // Pre-fill selected doctor if coming from doctor list
    const selectedDoctor = sessionStorage.getItem('selectedDoctor');
    if (selectedDoctor) {
        const doctor = JSON.parse(selectedDoctor);
        document.getElementById('specialization').value = doctor.specialty;
        loadDoctorsBySpecialization();
        setTimeout(() => {
            document.getElementById('doctor').value = doctor.name;
        }, 100);
        sessionStorage.removeItem('selectedDoctor');
    }
    
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(bookingForm);
        
        // Get current logged-in patient
        const currentUser = getFromStorage('currentUser');
        if (!currentUser) {
            showAlert('Please login to book an appointment', 'error');
            window.location.href = 'login.html';
            return;
        }
        
        const appointment = {
            id: generateId(),
            queueNumber: generateQueueNumber(),
            patientAadhaar: currentUser.aadhaar, // Link to patient
            patientName: currentUser.name,
            type: formData.get('appointmentType'),
            specialization: formData.get('specialization'),
            doctor: formData.get('doctor'),
            date: formData.get('appointmentDate'),
            time: formData.get('timeSlot'),
            symptoms: formData.get('symptoms'),
            phone: formData.get('patientPhone'),
            status: 'confirmed',
            bookedDate: new Date().toISOString()
        };
        
        // Get existing appointments
        let appointments = getFromStorage('appointments') || [];
        appointments.push(appointment);
        saveToStorage('appointments', appointments);
        
        showAlert(`Appointment booked successfully! Your queue number is ${appointment.queueNumber}`, 'success');
        
        setTimeout(() => {
            window.location.href = 'appointment-history.html';
        }, 2000);
    });
}

// ==================== Appointment History ====================

// Filter appointments
function filterAppointments(status) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const rows = document.querySelectorAll('#appointmentsTableBody tr');
    rows.forEach(row => {
        if (status === 'all' || row.dataset.status === status) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// View appointment details
function viewDetails(queueNumber) {
    alert(`Viewing details for appointment ${queueNumber}\n\nThis feature would show a detailed modal with complete appointment information.`);
}

// Cancel appointment
function cancelAppointment(queueNumber) {
    if (confirm(`Are you sure you want to cancel appointment ${queueNumber}?`)) {
        showAlert(`Appointment ${queueNumber} has been cancelled successfully.`, 'success');
        // In a real application, update the appointment status in storage
    }
}

// Book again with same doctor
function bookAgain(doctorName) {
    sessionStorage.setItem('selectedDoctor', JSON.stringify({
        name: doctorName,
        specialty: 'General'
    }));
    window.location.href = 'book-appointment.html';
}

// ==================== Medical Reports ====================

// File upload handling
const reportFile = document.getElementById('reportFile');
if (reportFile) {
    const dropZone = document.getElementById('dropZone');
    
    reportFile.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--primary-color)';
        dropZone.style.background = 'rgba(79, 70, 229, 0.05)';
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = '#e2e8f0';
        dropZone.style.background = 'transparent';
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#e2e8f0';
        dropZone.style.background = 'transparent';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            reportFile.files = files;
            handleFileSelect();
        }
    });
}

function handleFileSelect() {
    const file = reportFile.files[0];
    if (file) {
        const filePreview = document.getElementById('filePreview');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');
        
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        filePreview.style.display = 'block';
    }
}

function removeFile() {
    document.getElementById('reportFile').value = '';
    document.getElementById('filePreview').style.display = 'none';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Report upload form
const reportUploadForm = document.getElementById('reportUploadForm');
if (reportUploadForm) {
    reportUploadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(reportUploadForm);
        
        // Get current logged-in patient
        const currentUser = getFromStorage('currentUser');
        if (!currentUser) {
            showAlert('Please login to upload reports', 'error');
            window.location.href = 'login.html';
            return;
        }
        
        const report = {
            id: generateId(),
            patientAadhaar: currentUser.aadhaar, // Link to patient
            patientName: currentUser.name,
            type: formData.get('reportType'),
            title: formData.get('reportTitle'),
            date: formData.get('reportDate'),
            doctor: formData.get('doctorName'),
            notes: formData.get('reportNotes'),
            uploadDate: new Date().toISOString()
        };
        
        // Get existing reports
        let reports = getFromStorage('reports') || [];
        reports.push(report);
        saveToStorage('reports', reports);
        
        showAlert('Report uploaded successfully!', 'success');
        reportUploadForm.reset();
        document.getElementById('filePreview').style.display = 'none';
        
        setTimeout(() => {
            window.location.href = 'upload-report.html';
        }, 1500);
    });
}

// Filter reports
function filterReportType(type) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const cards = document.querySelectorAll('#reportsGrid .dashboard-card');
    cards.forEach(card => {
        if (type === 'all' || card.dataset.type === type) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Search reports
function filterReports() {
    const searchTerm = document.getElementById('searchReports').value.toLowerCase();
    const cards = document.querySelectorAll('#reportsGrid .dashboard-card');
    
    cards.forEach(card => {
        const title = card.querySelector('h4').textContent.toLowerCase();
        
        if (title.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// ==================== Patient Dashboard Data Loading ====================

function loadPatientDashboard() {
    const currentUser = getFromStorage('currentUser');
    
    // Redirect to login if not logged in
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Get all appointments and reports from storage
    const allAppointments = getFromStorage('appointments') || [];
    const allReports = getFromStorage('reports') || [];
    
    // Filter for current patient only
    const patientAppointments = allAppointments.filter(apt => apt.patientAadhaar === currentUser.aadhaar);
    const patientReports = allReports.filter(rep => rep.patientAadhaar === currentUser.aadhaar);
    
    // Calculate statistics
    const totalAppointments = patientAppointments.length;
    const upcomingAppointments = patientAppointments.filter(apt => {
        const aptDate = new Date(apt.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return aptDate >= today && apt.status !== 'cancelled';
    }).length;
    const totalReports = patientReports.length;
    
    // Count unique doctors consulted
    const uniqueDoctors = new Set(patientAppointments.map(apt => apt.doctor));
    const doctorsConsulted = uniqueDoctors.size;
    
    // Update dashboard statistics
    const totalAppointmentsEl = document.getElementById('totalAppointments');
    const upcomingAppointmentsEl = document.getElementById('upcomingAppointments');
    const totalReportsEl = document.getElementById('totalReports');
    const doctorsConsultedEl = document.getElementById('doctorsConsulted');
    
    if (totalAppointmentsEl) totalAppointmentsEl.textContent = totalAppointments;
    if (upcomingAppointmentsEl) upcomingAppointmentsEl.textContent = upcomingAppointments;
    if (totalReportsEl) totalReportsEl.textContent = totalReports;
    if (doctorsConsultedEl) doctorsConsultedEl.textContent = doctorsConsulted;
    
    // Load upcoming appointments table
    loadUpcomingAppointmentsTable(patientAppointments);
    
    // Load recent reports
    loadRecentReports(patientReports);
}

function loadUpcomingAppointmentsTable(appointments) {
    const tableBody = document.getElementById('upcomingAppointmentsTable');
    if (!tableBody) return;
    
    // Filter for upcoming appointments only
    const upcoming = appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return aptDate >= today && apt.status !== 'cancelled';
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (upcoming.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem; color: var(--gray);">
                    <i class="fas fa-calendar-times" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
                    No upcoming appointments. <a href="book-appointment.html" style="color: var(--primary-color);">Book one now</a>
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = upcoming.map(apt => `
        <tr>
            <td><strong>${apt.queueNumber}</strong></td>
            <td>${apt.doctor}</td>
            <td>${apt.specialization}</td>
            <td>${formatDate(apt.date)}</td>
            <td>${apt.time}</td>
            <td><span class="badge badge-${apt.status === 'confirmed' ? 'success' : 'pending'}">${capitalizeFirst(apt.status)}</span></td>
            <td>
                <button onclick="cancelAppointment('${apt.queueNumber}')" style="padding: 0.5rem 1rem; background: var(--danger-color); color: white; border: none; border-radius: 5px; cursor: pointer;">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </td>
        </tr>
    `).join('');
}

function loadRecentReports(reports) {
    const reportsGrid = document.querySelector('#reportsGrid, .dashboard-grid:last-child');
    if (!reportsGrid || !document.querySelector('h2:has(i.fa-file-medical-alt)')) return;
    
    // Sort by upload date (most recent first) and take top 3
    const recentReports = reports
        .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
        .slice(0, 3);
    
    if (recentReports.length === 0) {
        reportsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--gray);">
                <i class="fas fa-file-upload" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
                No medical reports uploaded yet. <a href="upload-report.html" style="color: var(--primary-color);">Upload your first report</a>
            </div>
        `;
        return;
    }
    
    // Find the parent container
    const reportsSection = reportsGrid.closest('div');
    if (reportsSection) {
        // Replace only the grid content
        const gridContainer = reportsSection.querySelector('.dashboard-grid');
        if (gridContainer) {
            gridContainer.innerHTML = recentReports.map(report => `
                <div class="dashboard-card">
                    <i class="fas fa-file-pdf" style="font-size: 3rem; color: #dc2626; margin-bottom: 1rem;"></i>
                    <h4 style="color: var(--dark); margin-bottom: 0.5rem;">${report.title}</h4>
                    <p style="color: var(--gray); font-size: 0.9rem; margin-bottom: 0.5rem;">Type: ${report.type}</p>
                    <p style="color: var(--gray); font-size: 0.9rem; margin-bottom: 1rem;">Uploaded: ${formatDate(report.uploadDate)}</p>
                    <button style="padding: 0.5rem 1.5rem; background: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            `).join('');
        }
    }
}

// Helper functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ==================== Appointment History Page ====================

function loadAppointmentHistory() {
    const currentUser = getFromStorage('currentUser');
    
    // Redirect to login if not logged in
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Get all appointments and filter for current patient
    const allAppointments = getFromStorage('appointments') || [];
    const patientAppointments = allAppointments.filter(apt => apt.patientAadhaar === currentUser.aadhaar);
    
    const tableBody = document.getElementById('appointmentsTableBody');
    if (!tableBody) return;
    
    if (patientAppointments.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 3rem; color: var(--gray);">
                    <i class="fas fa-calendar-times" style="font-size: 4rem; margin-bottom: 1rem; display: block; opacity: 0.5;"></i>
                    <h3 style="margin-bottom: 0.5rem;">No Appointments Yet</h3>
                    <p>You haven't booked any appointments. <a href="book-appointment.html" style="color: var(--primary-color); text-decoration: underline;">Book your first appointment now</a></p>
                </td>
            </tr>
        `;
        
        // Update stats
        updateAppointmentStats(patientAppointments);
        return;
    }
    
    // Sort by date (most recent first)
    const sortedAppointments = patientAppointments.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    tableBody.innerHTML = sortedAppointments.map(apt => {
        const aptDate = new Date(apt.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let status = apt.status || 'confirmed';
        let dataStatus = 'upcoming';
        
        if (status === 'cancelled') {
            dataStatus = 'cancelled';
        } else if (aptDate < today) {
            dataStatus = 'completed';
            status = 'completed';
        }
        
        const badgeClass = status === 'confirmed' ? 'success' : 
                          status === 'completed' ? 'info' : 
                          status === 'cancelled' ? 'danger' : 'pending';
        
        return `
            <tr data-status="${dataStatus}">
                <td><strong>${apt.queueNumber}</strong></td>
                <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-user-md" style="color: var(--primary-color);"></i>
                        <div>
                            <div style="font-weight: 600;">${apt.doctor}</div>
                        </div>
                    </div>
                </td>
                <td>${apt.specialization}</td>
                <td>
                    <div>${formatDate(apt.date)}</div>
                    <div style="font-size: 0.85rem; color: var(--gray);">${apt.time}</div>
                </td>
                <td>${capitalizeFirst(apt.type || 'Regular')}</td>
                <td><span class="badge badge-${badgeClass}">${capitalizeFirst(status)}</span></td>
                <td>
                    <button onclick="viewAppointmentDetails('${apt.id}')" style="padding: 0.4rem 0.8rem; background: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer; margin-right: 0.5rem;">
                        <i class="fas fa-eye"></i> View
                    </button>
                    ${dataStatus === 'upcoming' ? `
                        <button onclick="cancelAppointmentById('${apt.id}')" style="padding: 0.4rem 0.8rem; background: var(--danger-color); color: white; border: none; border-radius: 5px; cursor: pointer;">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    ` : ''}
                </td>
            </tr>
        `;
    }).join('');
    
    // Update stats
    updateAppointmentStats(patientAppointments);
}

function updateAppointmentStats(appointments) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const stats = {
        total: appointments.length,
        upcoming: appointments.filter(apt => {
            const aptDate = new Date(apt.date);
            return aptDate >= today && apt.status !== 'cancelled';
        }).length,
        completed: appointments.filter(apt => {
            const aptDate = new Date(apt.date);
            return aptDate < today && apt.status !== 'cancelled';
        }).length,
        cancelled: appointments.filter(apt => apt.status === 'cancelled').length
    };
    
    // Update stat cards if they exist
    const statCards = document.querySelectorAll('.stat-card .card-value');
    if (statCards.length >= 4) {
        statCards[0].textContent = stats.total;
        statCards[1].textContent = stats.upcoming;
        statCards[2].textContent = stats.completed;
        statCards[3].textContent = stats.cancelled;
    }
}

function viewAppointmentDetails(appointmentId) {
    const allAppointments = getFromStorage('appointments') || [];
    const appointment = allAppointments.find(apt => apt.id === appointmentId);
    
    if (!appointment) {
        showAlert('Appointment not found', 'error');
        return;
    }
    
    const details = `
Appointment Details:
━━━━━━━━━━━━━━━━━━━━━━
Queue Number: ${appointment.queueNumber}
Doctor: ${appointment.doctor}
Specialization: ${appointment.specialization}
Type: ${capitalizeFirst(appointment.type || 'Regular')}

Date: ${formatDate(appointment.date)}
Time: ${appointment.time}

Symptoms: ${appointment.symptoms || 'Not specified'}
Phone: ${appointment.phone}
Status: ${capitalizeFirst(appointment.status || 'Confirmed')}

Booked on: ${formatDate(appointment.bookedDate)}
    `;
    
    alert(details);
}

function cancelAppointmentById(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) {
        return;
    }
    
    const allAppointments = getFromStorage('appointments') || [];
    const appointmentIndex = allAppointments.findIndex(apt => apt.id === appointmentId);
    
    if (appointmentIndex === -1) {
        showAlert('Appointment not found', 'error');
        return;
    }
    
    allAppointments[appointmentIndex].status = 'cancelled';
    saveToStorage('appointments', allAppointments);
    
    showAlert('Appointment cancelled successfully', 'success');
    
    // Reload the appointment history
    loadAppointmentHistory();
}

// ==================== Upload Report Page ====================

function loadPatientReports() {
    const currentUser = getFromStorage('currentUser');
    
    // Redirect to login if not logged in
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Get all reports and filter for current patient
    const allReports = getFromStorage('reports') || [];
    const patientReports = allReports.filter(rep => rep.patientAadhaar === currentUser.aadhaar);
    
    const reportsGrid = document.getElementById('reportsGrid');
    if (!reportsGrid) return;
    
    if (patientReports.length === 0) {
        reportsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--gray);">
                <i class="fas fa-file-upload" style="font-size: 4rem; margin-bottom: 1rem; display: block; opacity: 0.5;"></i>
                <h3 style="margin-bottom: 0.5rem;">No Reports Uploaded</h3>
                <p>You haven't uploaded any medical reports yet. Use the form above to upload your first report.</p>
            </div>
        `;
        return;
    }
    
    // Sort by upload date (most recent first)
    const sortedReports = patientReports.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
    
    reportsGrid.innerHTML = sortedReports.map(report => `
        <div class="dashboard-card" data-type="${report.type}">
            <i class="fas fa-file-pdf" style="font-size: 3rem; color: #dc2626; margin-bottom: 1rem;"></i>
            <h4 style="color: var(--dark); margin-bottom: 0.5rem;">${report.title}</h4>
            <div style="background: #f1f5f9; padding: 0.75rem; border-radius: 8px; margin-bottom: 1rem;">
                <p style="color: var(--gray); font-size: 0.85rem; margin-bottom: 0.25rem;">
                    <i class="fas fa-calendar"></i> Report Date: ${formatDate(report.date)}
                </p>
                <p style="color: var(--gray); font-size: 0.85rem; margin-bottom: 0.25rem;">
                    <i class="fas fa-user-md"></i> Doctor: ${report.doctor}
                </p>
                <p style="color: var(--gray); font-size: 0.85rem; margin-bottom: 0.25rem;">
                    <i class="fas fa-tag"></i> Type: ${report.type}
                </p>
                <p style="color: var(--gray); font-size: 0.85rem;">
                    <i class="fas fa-upload"></i> Uploaded: ${formatDate(report.uploadDate)}
                </p>
            </div>
            ${report.notes ? `
                <p style="color: var(--gray); font-size: 0.9rem; margin-bottom: 1rem; font-style: italic;">
                    "${report.notes}"
                </p>
            ` : ''}
            <div style="display: flex; gap: 0.5rem;">
                <button onclick="downloadReport('${report.id}')" style="flex: 1; padding: 0.6rem; background: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">
                    <i class="fas fa-download"></i> Download
                </button>
                <button onclick="deleteReport('${report.id}')" style="padding: 0.6rem 1rem; background: var(--danger-color); color: white; border: none; border-radius: 5px; cursor: pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function downloadReport(reportId) {
    showAlert('Download started! In a real application, the PDF file would be downloaded.', 'success');
}

function deleteReport(reportId) {
    if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
        return;
    }
    
    const allReports = getFromStorage('reports') || [];
    const updatedReports = allReports.filter(rep => rep.id !== reportId);
    
    saveToStorage('reports', updatedReports);
    showAlert('Report deleted successfully', 'success');
    
    // Reload reports
    loadPatientReports();
}

// Report actions
function viewReport(reportId) {
    alert(`Viewing report: ${reportId}\n\nThis would open the report in a new window or modal.`);
}

function downloadReport(reportId) {
    showAlert(`Downloading report: ${reportId}`, 'info');
    // In real application, trigger file download
}

function deleteReport(reportId) {
    if (confirm('Are you sure you want to delete this report?')) {
        showAlert(`Report deleted successfully.`, 'success');
        // In real application, remove from storage and update UI
    }
}

// ==================== Emergency Appointment ====================

function requestEmergency() {
    if (confirm('Request an emergency priority appointment?\n\nYou will be given priority in the queue. Additional charges may apply.')) {
        sessionStorage.setItem('emergencyAppointment', 'true');
        window.location.href = 'book-appointment.html';
    }
}

// ==================== Admin Dashboard ====================

function showSection(section) {
    // Map sections to their corresponding elements on the page
    const sectionMap = {
        'appointments': 'today-appointments',
        'doctors': 'top-doctors', 
        'patients': 'today-appointments' // Can be expanded to a dedicated patient section
    };
    
    const targetId = sectionMap[section];
    
    if (targetId) {
        const element = document.getElementById(targetId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            // Highlight the section briefly
            element.style.transition = 'background 0.5s';
            element.style.background = 'rgba(102, 126, 234, 0.1)';
            setTimeout(() => {
                element.style.background = '';
            }, 2000);
        }
    } else {
        // For sections that don't exist yet, show a friendly message
        showAlert(`${section.charAt(0).toUpperCase() + section.slice(1)} section coming soon!`, 'info');
    }
}

// ==================== Smooth Scroll ====================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ==================== Set minimum date for appointment booking ====================

const appointmentDateInput = document.getElementById('appointmentDate');
if (appointmentDateInput) {
    const today = new Date().toISOString().split('T')[0];
    appointmentDateInput.setAttribute('min', today);
}

const dobInput = document.getElementById('dob');
if (dobInput) {
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() - 1);
    dobInput.setAttribute('max', maxDate.toISOString().split('T')[0]);
}

// ==================== Initialize ====================

console.log('MediCare System Initialized ✓');

// ==================== Feature Details Modal ====================

const featureDetails = {
    '247booking': {
        icon: 'fa-clock',
        title: '24/7 Booking',
        subtitle: 'Book appointments anytime, day or night',
        sections: [
            {
                title: 'How It Works',
                icon: 'fa-cogs',
                content: 'Our platform is available round the clock, allowing you to schedule appointments at your convenience. Whether it\'s 3 AM or 3 PM, the system is always ready to serve you.',
                items: []
            },
            {
                title: 'Key Benefits',
                icon: 'fa-star',
                content: '',
                items: [
                    {
                        icon: 'fa-check-circle',
                        title: 'No Time Restrictions',
                        desc: 'Book appointments even outside clinic hours'
                    },
                    {
                        icon: 'fa-calendar-check',
                        title: 'Instant Confirmation',
                        desc: 'Get immediate booking confirmation'
                    },
                    {
                        icon: 'fa-mobile-alt',
                        title: 'Mobile Friendly',
                        desc: 'Access from any device, anywhere'
                    },
                    {
                        icon: 'fa-clock',
                        title: 'Real-time Availability',
                        desc: 'See live doctor schedules and available slots'
                    }
                ]
            },
            {
                title: 'Example Scenario',
                icon: 'fa-lightbulb',
                content: 'It\'s 11 PM and you remember you need to book a doctor\'s appointment for tomorrow morning. Instead of waiting until the next day to call the clinic, simply log in to MediCare, browse available slots, and confirm your booking instantly. You\'ll receive a confirmation immediately!',
                items: []
            }
        ]
    },
    'reminders': {
        icon: 'fa-bell',
        title: 'Smart Reminders',
        subtitle: 'Never miss an appointment again',
        sections: [
            {
                title: 'How It Works',
                icon: 'fa-cogs',
                content: 'Our intelligent reminder system sends you timely notifications before your scheduled appointments via SMS and email, ensuring you never miss an important medical consultation.',
                items: []
            },
            {
                title: 'Reminder Schedule',
                icon: 'fa-calendar-alt',
                content: '',
                items: [
                    {
                        icon: 'fa-bell',
                        title: '24 Hours Before',
                        desc: 'First reminder sent one day in advance'
                    },
                    {
                        icon: 'fa-bell',
                        title: '2 Hours Before',
                        desc: 'Second reminder for last-minute preparation'
                    },
                    {
                        icon: 'fa-envelope',
                        title: 'Email Notification',
                        desc: 'Detailed appointment info sent to your email'
                    },
                    {
                        icon: 'fa-sms',
                        title: 'SMS Alert',
                        desc: 'Quick text message reminder on your phone'
                    }
                ]
            },
            {
                title: 'What You Receive',
                icon: 'fa-info-circle',
                content: 'Each reminder includes doctor name, appointment time, clinic location, and any special instructions. You can also reschedule directly from the reminder if needed.',
                items: []
            }
        ]
    },
    'records': {
        icon: 'fa-file-medical',
        title: 'Digital Records',
        subtitle: 'Access your health records anytime',
        sections: [
            {
                title: 'What Are Digital Records?',
                icon: 'fa-question-circle',
                content: 'All your medical reports, prescriptions, and test results are stored securely in digital format. Access them instantly from any device without carrying physical copies.',
                items: []
            },
            {
                title: 'Features',
                icon: 'fa-list-check',
                content: '',
                items: [
                    {
                        icon: 'fa-upload',
                        title: 'Upload Reports',
                        desc: 'Upload PDF, images of prescriptions and lab reports'
                    },
                    {
                        icon: 'fa-download',
                        title: 'Download Anytime',
                        desc: 'Download your records whenever needed'
                    },
                    {
                        icon: 'fa-share-alt',
                        title: 'Share with Doctors',
                        desc: 'Easily share your medical history with healthcare providers'
                    },
                    {
                        icon: 'fa-cloud',
                        title: 'Cloud Storage',
                        desc: 'Secure cloud backup ensures your data is never lost'
                    }
                ]
            },
            {
                title: 'Security & Privacy',
                icon: 'fa-shield-alt',
                content: 'Your medical records are encrypted and stored securely. Only you and authorized healthcare providers can access them. We comply with all healthcare data protection regulations.',
                items: []
            }
        ]
    },
    'search': {
        icon: 'fa-search',
        title: 'Easy Search',
        subtitle: 'Find the right doctor quickly',
        sections: [
            {
                title: 'Search Capabilities',
                icon: 'fa-search-plus',
                content: 'Our advanced search system helps you find the perfect doctor based on multiple criteria including specialization, location, availability, and patient ratings.',
                items: []
            },
            {
                title: 'Filter Options',
                icon: 'fa-filter',
                content: '',
                items: [
                    {
                        icon: 'fa-stethoscope',
                        title: 'By Specialization',
                        desc: 'Cardiology, Dermatology, Pediatrics, and 20+ more'
                    },
                    {
                        icon: 'fa-star',
                        title: 'By Rating',
                        desc: 'See top-rated doctors based on patient reviews'
                    },
                    {
                        icon: 'fa-calendar',
                        title: 'By Availability',
                        desc: 'Find doctors with immediate or future availability'
                    },
                    {
                        icon: 'fa-map-marker-alt',
                        title: 'By Location',
                        desc: 'Search for doctors near your area'
                    }
                ]
            },
            {
                title: 'Example',
                icon: 'fa-lightbulb',
                content: 'Need a Cardiologist urgently? Use the search filter to select "Cardiology", set availability to "Today", and see all available cardiologists with their ratings, experience, and next available slot.',
                items: []
            }
        ]
    },
    'emergency': {
        icon: 'fa-exclamation-triangle',
        title: 'Emergency Priority',
        subtitle: 'Get urgent medical attention faster',
        sections: [
            {
                title: 'What Is Emergency Priority?',
                icon: 'fa-question-circle',
                content: 'For urgent medical situations, our emergency priority feature allows you to jump the queue and get faster access to doctors. This ensures critical cases receive immediate attention.',
                items: []
            },
            {
                title: 'How It Works',
                icon: 'fa-cogs',
                content: '',
                items: [
                    {
                        icon: 'fa-bomb',
                        title: 'Mark as Emergency',
                        desc: 'Flag your appointment as emergency during booking'
                    },
                    {
                        icon: 'fa-arrows-up-to-line',
                        title: 'Priority Queue',
                        desc: 'Your appointment moves to the top of the queue'
                    },
                    {
                        icon: 'fa-phone',
                        title: 'Immediate Contact',
                        desc: 'Clinic staff contacts you within 15 minutes'
                    },
                    {
                        icon: 'fa-user-md',
                        title: 'Fast-track Consultation',
                        desc: 'Get seen by a doctor as soon as possible'
                    }
                ]
            },
            {
                title: 'When to Use',
                icon: 'fa-info-circle',
                content: 'Use emergency priority for acute conditions like severe chest pain, difficulty breathing, sudden severe headache, or any condition requiring immediate medical attention. Regular checkups should use standard booking.',
                items: []
            }
        ],
        highlight: {
            title: 'Important Note',
            icon: 'fa-exclamation-circle',
            content: 'Emergency priority bookings may incur an additional consultation fee. For life-threatening emergencies, please call emergency services (911/108) or visit the nearest emergency room.'
        }
    },
    'aadhaar': {
        icon: 'fa-shield-alt',
        title: 'Aadhaar Secure',
        subtitle: 'Government-verified secure authentication',
        sections: [
            {
                title: 'What Is Aadhaar Authentication?',
                icon: 'fa-question-circle',
                content: 'Aadhaar is India\'s unique identification system. We use your 12-digit Aadhaar number to verify your identity, ensuring that medical records are linked to the correct person and preventing fraud.',
                items: []
            },
            {
                title: 'Security Features',
                icon: 'fa-lock',
                content: '',
                items: [
                    {
                        icon: 'fa-user-shield',
                        title: 'Identity Verification',
                        desc: 'Confirms you are who you claim to be'
                    },
                    {
                        icon: 'fa-key',
                        title: 'Encrypted Storage',
                        desc: 'Your Aadhaar is stored with military-grade encryption'
                    },
                    {
                        icon: 'fa-eye-slash',
                        title: 'Privacy Protected',
                        desc: 'Aadhaar number is masked in all displays'
                    },
                    {
                        icon: 'fa-check-double',
                        title: 'Government Compliant',
                        desc: 'Follows all UIDAI guidelines and regulations'
                    }
                ]
            },
            {
                title: 'Why We Need It',
                icon: 'fa-lightbulb',
                content: 'Aadhaar authentication prevents duplicate records, ensures accurate patient identification across hospitals, and provides a secure way to access your medical history. It\'s your digital health identity.',
                items: []
            }
        ],
        highlight: {
            title: 'Your Privacy Matters',
            icon: 'fa-user-lock',
            content: 'We never share your Aadhaar number with third parties. It\'s used solely for authentication and is stored securely in compliance with government regulations.'
        }
    }
};

function showFeatureDetails(featureKey) {
    const feature = featureDetails[featureKey];
    if (!feature) return;
    
    const modal = document.getElementById('featureModal');
    const modalBody = document.getElementById('featureModalBody');
    
    let sectionsHTML = '';
    feature.sections.forEach(section => {
        sectionsHTML += `
            <div class="feature-section">
                <h3><i class="fas ${section.icon}"></i> ${section.title}</h3>
                ${section.content ? `<p>${section.content}</p>` : ''}
                ${section.items.length > 0 ? `
                    <ul class="feature-list">
                        ${section.items.map(item => `
                            <li>
                                <i class="fas ${item.icon}"></i>
                                <div>
                                    <strong>${item.title}</strong>
                                    <span>${item.desc}</span>
                                </div>
                            </li>
                        `).join('')}
                    </ul>
                ` : ''}
            </div>
        `;
    });
    
    let highlightHTML = '';
    if (feature.highlight) {
        highlightHTML = `
            <div class="feature-highlight-box">
                <h4><i class="fas ${feature.highlight.icon}"></i> ${feature.highlight.title}</h4>
                <p>${feature.highlight.content}</p>
            </div>
        `;
    }
    
    modalBody.innerHTML = `
        <div class="feature-detail-header">
            <div class="feature-detail-icon">
                <i class="fas ${feature.icon}"></i>
            </div>
            <h2 class="feature-detail-title">${feature.title}</h2>
            <p class="feature-detail-subtitle">${feature.subtitle}</p>
        </div>
        <div class="feature-detail-body">
            ${sectionsHTML}
            ${highlightHTML}
        </div>
    `;
    
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeFeatureModal() {
    const modal = document.getElementById('featureModal');
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('featureModal');
    if (event.target === modal) {
        closeFeatureModal();
    }
}

// Close modal with ESC key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeFeatureModal();
    }
});
