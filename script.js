// UI Elements
const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');
const container = document.getElementById('container');
const dynamicGreeting = document.getElementById('dynamic-greeting');
const createAccountGreeting = document.getElementById('create-account-greeting');

// Backend URL
const API_URL = `${window.API_BASE_URL || 'http://localhost:5000'}/api/auth`;

// Panel slide logic
if (signUpButton && signInButton && container) {
    signUpButton.addEventListener('click', () => {
        container.classList.add("right-panel-active");
        setTimeout(() => {
            if(createAccountGreeting) typeWriter(createAccountGreeting, 'Create Account', 60);
        }, 300);
    });

    signInButton.addEventListener('click', () => {
        container.classList.remove("right-panel-active");
        setTimeout(() => {
            setDynamicGreeting();
        }, 300);
    });
}

// Mobile specific toggles
const mobileToLogin = document.getElementById('mobile-to-login');
const mobileToSignup = document.getElementById('mobile-to-signup');

if (mobileToLogin && mobileToSignup && container) {
    mobileToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        container.classList.add("right-panel-active");
        setTimeout(() => {
            if(createAccountGreeting) typeWriter(createAccountGreeting, 'Create Account', 60);
        }, 300);
    });

    mobileToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        container.classList.remove("right-panel-active");
        setTimeout(() => {
            setDynamicGreeting();
        }, 300);
    });
}

// Custom alert message helper
function showMessage(elementId, text, isSuccess) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.innerText = text;
    el.style.color = isSuccess ? 'var(--accent)' : '#ff5252';
    setTimeout(() => { el.innerText = ''; }, 5000);
}

// ==============================
// REGISTRATION LOGIC
// ==============================
const regForm = document.getElementById('reg-form');
const regOtpSection = document.getElementById('reg-otp-section');
const regSubmitBtn = document.getElementById('reg-submit-btn');

if (regForm) {
    regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('reg-username').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const referredBy = document.getElementById('reg-referral').value;

        if(!username || !email || !password) return showMessage('reg-message', 'Please fill in all fields.', false);

        regSubmitBtn.innerText = 'Sending OTP...';
        regSubmitBtn.disabled = true;

        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, referredBy })
            });
            const data = await res.json();

            if (res.ok) {
                // Show OTP Section
                document.querySelectorAll('#reg-form .input-group:not(#reg-otp-section .input-group)').forEach(el => el.style.display = 'none');
                regSubmitBtn.style.display = 'none';
                regOtpSection.style.display = 'block';
                showMessage('reg-message', data.message, true);
            } else {
                showMessage('reg-message', data.message, false);
            }
        } catch (err) {
            showMessage('reg-message', 'Server error. Is the backend running?', false);
        } finally {
            regSubmitBtn.innerText = 'Sign Up';
            regSubmitBtn.disabled = false;
        }
    });
}

// Verify Registration OTP
const verifyRegBtn = document.getElementById('verify-reg-btn');
const cancelRegBtn = document.getElementById('cancel-reg-btn');

if (verifyRegBtn) {
    verifyRegBtn.addEventListener('click', async () => {
        const email = document.getElementById('reg-email').value;
        const otp = document.getElementById('reg-otp-input').value;

        if (!otp) return showMessage('reg-message', 'Please enter the OTP.', false);

        verifyRegBtn.innerText = 'Verifying...';
        
        try {
            const res = await fetch(`${API_URL}/verify-registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp })
            });
            const data = await res.json();

            if (res.ok) {
                showMessage('reg-message', data.message + ' Redirecting to Login...', true);
                setTimeout(() => {
                    // Reset form and slide to login
                    regForm.reset();
                    document.querySelectorAll('#reg-form .input-group').forEach(el => el.style.display = 'block');
                    regSubmitBtn.style.display = 'block';
                    regOtpSection.style.display = 'none';
                    signInButton.click(); // Trigger slide to Login
                }, 2000);
            } else {
                showMessage('reg-message', data.message, false);
            }
        } catch (err) {
            showMessage('reg-message', 'Verification failed.', false);
        } finally {
            verifyRegBtn.innerText = 'Verify & Complete';
        }
    });
}

if(cancelRegBtn) {
    cancelRegBtn.addEventListener('click', () => {
        document.querySelectorAll('#reg-form .input-group').forEach(el => el.style.display = 'block');
        regSubmitBtn.style.display = 'block';
        regOtpSection.style.display = 'none';
    });
}

// ==============================
// LOGIN LOGIC
// ==============================
const loginForm = document.getElementById('login-form');
const loginOtpSection = document.getElementById('login-otp-section');
const loginSubmitBtn = document.getElementById('login-submit-btn');
const forgotPassLink = document.getElementById('forgot-pass-link');
let currentLoginEmail = ''; // To store email returned from first login step

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        if(!username || !password) return showMessage('login-message', 'Please enter your username and password.', false);

        loginSubmitBtn.innerText = 'Verifying credentials...';
        loginSubmitBtn.disabled = true;

        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (res.ok) {
                currentLoginEmail = data.email;
                // Show OTP section
                document.querySelectorAll('#login-form .input-group:not(#login-otp-section .input-group)').forEach(el => el.style.display = 'none');
                loginSubmitBtn.style.display = 'none';
                forgotPassLink.style.display = 'none';
                loginOtpSection.style.display = 'block';
                showMessage('login-message', data.message, true);
            } else {
                showMessage('login-message', data.message, false);
            }
        } catch (err) {
            showMessage('login-message', 'Server error. Is the backend running?', false);
        } finally {
            loginSubmitBtn.innerText = 'Sign In';
            loginSubmitBtn.disabled = false;
        }
    });
}

// Verify Login OTP
const verifyLoginBtn = document.getElementById('verify-login-btn');
const cancelLoginBtn = document.getElementById('cancel-login-btn');

if (verifyLoginBtn) {
    verifyLoginBtn.addEventListener('click', async () => {
        const otp = document.getElementById('login-otp-input').value;

        if (!otp) return showMessage('login-message', 'Please enter the OTP.', false);

        verifyLoginBtn.innerText = 'Logging in...';
        
        try {
            const res = await fetch(`${API_URL}/verify-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: currentLoginEmail, otp })
            });
            const data = await res.json();

            if (res.ok) {
                showMessage('login-message', `Welcome back ${data.user.username}! You have ${data.user.ecoPoints} points!`, true);
                
                // Simulate redirecting to a dashboard
                setTimeout(() => {
                    // In a real app, you would also receive a JWT token here
                    localStorage.setItem('ecoUsername', data.user.username);
                    localStorage.setItem('ecoEmail', data.user.email);
                    localStorage.setItem('ecoPoints', data.user.ecoPoints !== undefined ? data.user.ecoPoints : 2540); // fallback mock points
                    
                    // Store preferences if they exist from backend
                    if(data.user.emailNotifications !== undefined) localStorage.setItem('ecoPrefEmail', data.user.emailNotifications);
                    if(data.user.locationServices !== undefined) localStorage.setItem('ecoPrefLocation', data.user.locationServices);
                    if(data.user.publicProfile !== undefined) localStorage.setItem('ecoPrefPublic', data.user.publicProfile);

                    // Redirect to dashboard
                    window.location.href = 'user-dashboard.html';
                }, 1500);
            } else {
                showMessage('login-message', data.message, false);
            }
        } catch (err) {
            showMessage('login-message', 'Login failed.', false);
        } finally {
            verifyLoginBtn.innerText = 'Verify & Login';
        }
    });
}

if(cancelLoginBtn) {
    cancelLoginBtn.addEventListener('click', () => {
        document.querySelectorAll('#login-form .input-group').forEach(el => el.style.display = 'block');
        loginSubmitBtn.style.display = 'block';
        forgotPassLink.style.display = 'block';
        loginOtpSection.style.display = 'none';
        document.querySelectorAll('.social-container, span').forEach(el => el.style.display = '');
    });
}

// ==============================
// FORGOT PASSWORD LOGIC
// ==============================
const forgotPassSection = document.getElementById('forgot-pass-section');
const resetPassSection = document.getElementById('reset-pass-section');
const forgotSubmitBtn = document.getElementById('forgot-submit-btn');
const verifyResetBtn = document.getElementById('verify-reset-btn');
const cancelForgotBtn = document.getElementById('cancel-forgot-btn');
const cancelResetBtn = document.getElementById('cancel-reset-btn');

let currentResetEmail = '';

if (forgotPassLink) {
    forgotPassLink.addEventListener('click', (e) => {
        e.preventDefault();
        // Hide normal login form, show forgot password section
        document.querySelectorAll('#login-form .input-group:not(#forgot-pass-section .input-group):not(#reset-pass-section .input-group):not(#admin-login-section .input-group)').forEach(el => el.style.display = 'none');
        document.querySelectorAll('#login-form > .social-container, #login-form > span').forEach(el => el.style.display = 'none');
        loginSubmitBtn.style.display = 'none';
        document.getElementById('login-links-container').style.display = 'none';
        forgotPassSection.style.display = 'block';
    });
}

if (forgotSubmitBtn) {
    forgotSubmitBtn.addEventListener('click', async () => {
        const email = document.getElementById('forgot-email').value;
        if(!email) return showMessage('login-message', 'Please enter your email.', false);

        forgotSubmitBtn.innerText = 'Sending OTP...';
        forgotSubmitBtn.disabled = true;

        try {
            const res = await fetch(`${API_URL}/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();

            if (res.ok) {
                currentResetEmail = email;
                forgotPassSection.style.display = 'none';
                resetPassSection.style.display = 'block';
                showMessage('login-message', data.message, true);
            } else {
                showMessage('login-message', data.message, false);
            }
        } catch (err) {
            showMessage('login-message', 'Server error. Is the backend running?', false);
        } finally {
            forgotSubmitBtn.innerText = 'Send OTP';
            forgotSubmitBtn.disabled = false;
        }
    });
}

const restoreLoginView = () => {
    document.querySelectorAll('#login-form .input-group:not(#login-otp-section .input-group):not(#forgot-pass-section .input-group):not(#reset-pass-section .input-group):not(#admin-login-section .input-group)').forEach(el => el.style.display = 'block');
    document.querySelectorAll('#login-form > .social-container, #login-form > span').forEach(el => el.style.display = '');
    loginSubmitBtn.style.display = 'block';
    const linksContainer = document.getElementById('login-links-container');
    if(linksContainer) linksContainer.style.display = 'flex';
    forgotPassSection.style.display = 'none';
    resetPassSection.style.display = 'none';
    loginOtpSection.style.display = 'none';
    const adminSection = document.getElementById('admin-login-section');
    if(adminSection) adminSection.style.display = 'none';
};

if (verifyResetBtn) {
    verifyResetBtn.addEventListener('click', async () => {
        const otp = document.getElementById('reset-otp-input').value;
        const newPassword = document.getElementById('reset-new-password').value;

        if (!otp || !newPassword) return showMessage('login-message', 'Please enter OTP and new password.', false);

        verifyResetBtn.innerText = 'Resetting...';
        verifyResetBtn.disabled = true;

        try {
            const res = await fetch(`${API_URL}/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: currentResetEmail, otp, newPassword })
            });
            const data = await res.json();

            if (res.ok) {
                showMessage('login-message', data.message, true);
                setTimeout(() => {
                    restoreLoginView();
                    document.getElementById('forgot-email').value = '';
                    document.getElementById('reset-otp-input').value = '';
                    document.getElementById('reset-new-password').value = '';
                }, 2000);
            } else {
                showMessage('login-message', data.message, false);
            }
        } catch (err) {
            showMessage('login-message', 'Failed to reset password.', false);
        } finally {
            verifyResetBtn.innerText = 'Reset Password';
            verifyResetBtn.disabled = false;
        }
    });
}

if (cancelForgotBtn) cancelForgotBtn.addEventListener('click', restoreLoginView);
if (cancelResetBtn) cancelResetBtn.addEventListener('click', restoreLoginView);


// ==============================
// ADMIN LOGIN LOGIC
// ==============================
const adminPortalLink = document.getElementById('admin-portal-link');
const adminLoginSection = document.getElementById('admin-login-section');
const adminSubmitBtn = document.getElementById('admin-submit-btn');
const cancelAdminBtn = document.getElementById('cancel-admin-btn');

if (adminPortalLink) {
    adminPortalLink.addEventListener('click', (e) => {
        e.preventDefault();
        // Hide normal login form, show admin login section
        document.querySelectorAll('#login-form .input-group:not(#admin-login-section .input-group)').forEach(el => el.style.display = 'none');
        document.querySelectorAll('#login-form > .social-container, #login-form > span').forEach(el => el.style.display = 'none');
        loginSubmitBtn.style.display = 'none';
        const linksContainer = document.getElementById('login-links-container');
        if(linksContainer) linksContainer.style.display = 'none';
        adminLoginSection.style.display = 'block';
    });
}

if (adminSubmitBtn) {
    adminSubmitBtn.addEventListener('click', async () => {
        const email = document.getElementById('admin-email').value;
        const password = document.getElementById('admin-password').value;

        if(!email || !password) return showMessage('login-message', 'Please enter admin credentials.', false);

        adminSubmitBtn.innerText = 'Authenticating...';
        adminSubmitBtn.disabled = true;

        try {
            const res = await fetch(`${API_URL}/admin-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                showMessage('login-message', data.message + ' Redirecting...', true);
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 1500);
            } else {
                showMessage('login-message', data.message, false);
            }
        } catch (err) {
            showMessage('login-message', 'Server error while contacting admin auth.', false);
        } finally {
            adminSubmitBtn.innerText = 'Access Dashboard';
            adminSubmitBtn.disabled = false;
        }
    });
}

if (cancelAdminBtn) cancelAdminBtn.addEventListener('click', restoreLoginView);


// ==============================
// VISUAL ANIMATIONS
// ==============================

// Typewriter Effect
function typeWriter(element, htmlContent, speed = 50) {
    if(!element) return;
    element.innerHTML = '';
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    
    const textNode = tempDiv.textContent.trim();
    const iconHTML = tempDiv.querySelector('i') ? tempDiv.querySelector('i').outerHTML + ' ' : '';
    
    element.innerHTML = iconHTML;
    
    const textSpan = document.createElement('span');
    element.appendChild(textSpan);
    
    const cursor = document.createElement('span');
    cursor.innerHTML = '|';
    cursor.style.color = 'var(--accent-neon)';
    cursor.style.fontWeight = '300';
    cursor.style.animation = 'blink-caret 0.8s step-end infinite';
    element.appendChild(cursor);

    let i = 0;
    function type() {
        if (i < textNode.length) {
            textSpan.innerHTML += textNode.charAt(i);
            i++;
            setTimeout(type, speed);
        } else {
            setTimeout(() => {
                if(element.contains(cursor)) cursor.remove();
            }, 3000); // Remove cursor after 3 seconds of blinking
        }
    }
    
    setTimeout(type, 200);
}

// Dynamic Greeting based on Time of Day
function setDynamicGreeting() {
    if (!dynamicGreeting) return;
    
    const hour = new Date().getHours();
    let greeting = 'Welcome Back!';

    if (hour >= 5 && hour < 12) {
        greeting = 'Good Morning!';
    } else if (hour >= 12 && hour < 18) {
        greeting = 'Good Afternoon!';
    } else if (hour >= 18 && hour <= 23) {
        greeting = 'Good Evening!';
    }

    let iconClass = hour >= 5 && hour < 18 ? 'fa-sun' : 'fa-moon';
    let iconColor = hour >= 5 && hour < 18 ? '#fbc02d' : '#90caf9';

    const fullContent = `<i class="fas ${iconClass}" style="font-size: 1.5rem; color:${iconColor}; margin-right:8px;"></i> ${greeting}`;
    typeWriter(dynamicGreeting, fullContent, 60);
}

setDynamicGreeting();

// Background Particle Engine (Floating Leaves)
function createLeaf() {
    const leavesContainer = document.getElementById('leaves-container');
    if (!leavesContainer) return;

    const leaf = document.createElement('div');
    leaf.classList.add('leaf');
    
    // Randomize initial positions and animations
    leaf.style.left = Math.random() * 100 + "vw";
    
    // Randomize animation duration between 10s and 20s
    leaf.style.animationDuration = Math.random() * 10 + 10 + "s";
    
    // Size variation
    const size = Math.random() * 15 + 10 + "px";
    leaf.style.width = size;
    leaf.style.height = size;
    
    // Random hue rotation for slight color variation
    const hue = Math.random() * 40 - 20; // -20deg to 20deg
    leaf.style.filter = `hue-rotate(${hue}deg) drop-shadow(0 0 5px var(--accent-neon))`;

    leavesContainer.appendChild(leaf);

    // Remove leaf when animation completes
    setTimeout(() => {
        leaf.remove();
    }, parseFloat(leaf.style.animationDuration) * 1000);
}

// Create leaves periodically
setInterval(createLeaf, 800);

// Initialize a few leaves statically so it doesn't look empty immediately
for(let i = 0; i < 15; i++) {
    setTimeout(createLeaf, Math.random() * 3000);
}

// Input styling logic
const inputs = document.querySelectorAll('input');
inputs.forEach(input => {
    input.addEventListener('focus', () => {
        if(input.parentElement && input.parentElement.classList.contains('input-group')) {
            input.parentElement.style.transform = "scale(1.02)";
            input.parentElement.style.transition = "transform 0.3s ease";
        }
    });
    
    input.addEventListener('blur', () => {
        if(input.parentElement && input.parentElement.classList.contains('input-group')) {
            input.parentElement.style.transform = "scale(1)";
        }
    });
});
