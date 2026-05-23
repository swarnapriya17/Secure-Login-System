// SIMULATED BACKEND DATABASE (Stored safely inside memory scope)
const MockDatabase = {
    users: {}, // Schema: { username: { passwordHash: string, salt: string } }
    
    // SQL Injection Shield: Simulated parameterized binding
    // Instead of raw string concatenation ("SELECT * WHERE user = " + input)
    // We explicitly scrub patterns or check direct keys, rendering SQL exploitation useless.
    hasUser: function(username) {
        const sanitized = username.trim().replace(/['";\-\-]/g, ""); 
        return sanitized in this.users;
    }
};

// Cryptography Engine Emulation
function simulateBcryptHash(password, providedSalt = null) {
    // Generate a pseudo-random cryptographic salt iteration
    const salt = providedSalt || btoa(Math.random().toString()).substring(0, 16);
    // Produce mock hash computation sequence
    let hash = password;
    for (let i = 0; i < 10; i++) { // Emulates computational work factor iterations
        hash = btoa(hash + salt);
    }
    return { hash: "📂$2b$10$" + hash.substring(0, 30), salt };
}

// Global System Tracking Application States
let currentMode = 'login';
let currentActive2FA = "";
let countdownSeconds = 30;

// 1. INPUT VALIDATION & SECURITY SANITIZATION
function validateInputs(username, password) {
    if (username.length < 4 || password.length < 6) {
        showFeedback("Username must be >= 4 chars & Password >= 6 chars.", "danger");
        return false;
    }
    // Strict alphanumeric filtering validation
    const alphanumericPattern = /^[a-zA-Z0-9_@.]+$/;
    if (!alphanumericPattern.test(username)) {
        showFeedback("SQL Injection / Malicious characters blocked in Username field!", "danger");
        return false;
    }
    return true;
}

// 2. AUTHENTICATION TRANSACTION CONTROLLER
function handleAuthSubmit(event) {
    event.preventDefault();
    const userVal = document.getElementById('username').value;
    const passVal = document.getElementById('password').value;
    const tfaInput = document.getElementById('twoFactorCode').value;

    if (!validateInputs(userVal, passVal)) return;

    if (currentMode === 'register') {
        // Registration execution logic
        if (MockDatabase.hasUser(userVal)) {
            return showFeedback("Account entity registration conflict: Username taken.", "danger");
        }
        
        // Transform the user's password using our secure hashing function
        const cryptoPayload = simulateBcryptHash(passVal);
        MockDatabase.users[userVal] = {
            hash: cryptoPayload.hash,
            salt: cryptoPayload.salt
        };
        
        showFeedback("Account registered successfully! Please Sign In.", "success");
        switchTab('login');
    } else {
        // Login execution logic
        if (!MockDatabase.hasUser(userVal)) {
            return showFeedback("Access Denied: Invalid credentials pattern matching.", "danger");
        }

        const userRecord = MockDatabase.users[userVal];
        // Compute and verify hash matches historical records exactly
        const verificationAttempt = simulateBcryptHash(passVal, userRecord.salt);

        if (verificationAttempt.hash !== userRecord.hash) {
            return showFeedback("Access Denied: Invalid credentials pattern matching.", "danger");
        }

        // Optional Requirement Feature: 2FA Authentication Challenge
        const tfaGroupField = document.getElementById('2faGroup');
        if (tfaGroupField.style.display === 'none') {
            tfaGroupField.style.display = 'block';
            tfaGroupField.querySelector('input').setAttribute('required', 'true');
            showFeedback("Password authenticated. Please enter your 2FA token.", "success");
            return;
        }

        if (tfaInput !== currentActive2FA) {
            return showFeedback("Multi-Factor authentication mismatch! Authorization failed.", "danger");
        }

        // Create Secure Session Transition
        showFeedback("Session authorized!", "success");
        launchProtectedDashboard(userVal);
    }
}

// 3. SECURE SESSION MANAGEMENT CONTROLLERS
function launchProtectedDashboard(username) {
    document.getElementById('authContainer').style.display = 'none';
    document.getElementById('dashboardContainer').style.display = 'block';
    document.getElementById('userDisplay').innerText = username;
}

function handleLogout() {
    // Clear credentials inputs fields
    document.getElementById('username').value = "";
    document.getElementById('password').value = "";
    const codeField = document.getElementById('twoFactorCode');
    codeField.value = "";
    codeField.removeAttribute('required');

    // Tear down UI dashboard displays
    document.getElementById('2faGroup').style.display = 'none';
    document.getElementById('dashboardContainer').style.display = 'none';
    document.getElementById('authContainer').style.display = 'block';
    showFeedback("Session token destroyed. Logged out safely.", "success");
}

// 4. MULTI-FACTOR AUTHENTICATION COMPONENT SIMULATOR
function run2faEngine() {
    function generateNewToken() {
        // Generate pseudo-random numbers mimicking a cryptographic seed array
        currentActive2FA = Math.floor(100000 + Math.random() * 900000).toString();
        document.getElementById('current2faToken').innerText = currentActive2FA;
        countdownSeconds = 30;
    }

    setInterval(() => {
        countdownSeconds--;
        const progressFill = document.getElementById('progressFill');
        if (progressFill) {
            progressFill.style.width = (countdownSeconds / 30) * 100 + "%";
        }
        if (countdownSeconds <= 0) {
            generateNewToken();
        }
    }, 1000);

    generateNewToken();
}

// Tab Mode Switching Configuration Helpers
function switchTab(mode) {
    currentMode = mode;
    document.getElementById('msgFeedback').innerText = "";
    document.getElementById('2faGroup').style.display = 'none';
    document.getElementById('twoFactorCode').removeAttribute('required');
    
    if (mode === 'register') {
        document.getElementById('tabRegister').classList.add('active');
        document.getElementById('tabLogin').classList.remove('active');
        document.getElementById('formTitle').innerText = 'Create Security Profile';
        document.getElementById('submitBtn').innerText = 'Register System Account';
    } else {
        document.getElementById('tabLogin').classList.add('active');
        document.getElementById('tabRegister').classList.remove('active');
        document.getElementById('formTitle').innerText = 'Welcome Back';
        document.getElementById('submitBtn').innerText = 'Authenticate';
    }
}

function showFeedback(text, type) {
    const feedback = document.getElementById('msgFeedback');
    feedback.innerText = text;
    feedback.className = `feedback-msg ${type}`;
}

// Launch application sync timelines on initialization
window.onload = function() {
    run2faEngine();
};