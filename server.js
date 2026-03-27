require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper to read/write impact data
const DATA_FILE = path.join(__dirname, 'data.json');
const readData = () => {
    if (!fs.existsSync(DATA_FILE)) {
        const initialData = {
            today: { water: 0, trees: 0, carbon: 0, count: 0, plastic: 0, paper: 0, metal: 0, organic: 0 },
            total: { water: 0, trees: 0, carbon: 0, count: 0, plastic: 0, paper: 0, metal: 0, organic: 0 },
            history: [] 
        };
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
        return initialData;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
};
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

const IMPACT = {
    plastic: { water: 3, carbon: 0.15, trees: 0 },
    paper: { water: 10, carbon: 0.08, trees: 0.01 },
    metal: { water: 15, carbon: 0.25, trees: 0 },
    organic: { water: 1, carbon: 0.05, trees: 0 }
};

const User = require('./models/User');
const OTP = require('./models/OTP');
const Rating = require('./models/Rating');

const app = express();
const PORT = process.env.PORT || 5000;

// Helper Function: Generate 6-character referral code
const generateReferralCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname)); // Serve static files from root

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
})
.then(() => console.log('MongoDB Connected to Shuddhi Cluster'))
.catch(err => {
    console.error('\x1b[31m%s\x1b[0m', 'MONGODB ATLAS CONNECTION ERROR:');
    console.error('The server will continue to run without a lifestyle database connection.');
    console.error('Error Details:', err.message);
    if (err.message.includes('IP address') || err.message.includes('whitelist')) {
        console.warn('\x1b[33m%s\x1b[0m', 'TIP: Check if your current IP is whitelisted in MongoDB Atlas.');
    }
});

app.listen(PORT, () => console.log(`Shuddhi Backend Server running on port ${PORT}`));

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Helper Function: Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Helper Function: Send OTP Email
const sendOTPEmail = async (email, otp, type) => {
    const subject = type === 'register' ? 'Verify your Shuddhi Registration' : 
                    type === 'login' ? 'Secure Login for Shuddhi' : 
                    'Reset your Shuddhi Password';
    
    let actionText = '';
    if (type === 'register') actionText = 'completing your registration';
    else if (type === 'login') actionText = 'logging into your account';
    else if (type === 'forgot') actionText = 'resetting your password';

    const html = `
        <div style="font-family: Arial, sans-serif; text-align: center; color: #333;">
            <h2 style="color: #2e7d32;">Shuddhi Smart Bin System</h2>
            <p>Your One-Time Password (OTP) for ${actionText} is:</p>
            <h1 style="background: #e8f5e9; padding: 10px; display: inline-block; letter-spacing: 5px; color: #4caf50;">${otp}</h1>
            <p style="font-size: 12px; color: #666;">This OTP will expire in 5 minutes. Do not share it with anyone.</p>
        </div>
    `;

    try {
        await transporter.sendMail({
            from: `"Shuddhi Admin" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: subject,
            html: html
        });
        console.log(`OTP sent to ${email}`);
    } catch (error) {
        console.error('NON-CRITICAL EMAIL ERROR:', error.message);
    }
};

// =======================
// AUTHENTICATION APIs
// =======================

// 1. Register API
app.post('/api/auth/register', async (req, res) => {
    const { username, email, password, referredBy } = req.body;
    try {
        let userExists = await User.findOne({ email });
        if (userExists && userExists.isVerified) {
            return res.status(400).json({ message: 'User already exists and is verified.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newReferralCode = generateReferralCode();

        let user;
        if (userExists && !userExists.isVerified) {
            user = userExists;
            user.username = username;
            user.password = hashedPassword;
            user.ecoPoints = 100;
            user.scans = 0;
            user.referralCode = newReferralCode;
            user.history = [{ type: 'bonus', title: 'Welcome bonus for registering', points: 100, date: new Date() }];
        } else {
            user = new User({
                username,
                email,
                password: hashedPassword,
                isVerified: false,
                ecoPoints: 100,
                scans: 0,
                referralCode: newReferralCode,
                history: [{ type: 'bonus', title: 'Welcome bonus for registering', points: 100, date: new Date() }]
            });
        }
        
        await user.save();

        const otpCode = generateOTP();
        await OTP.deleteMany({ email });
        const otpEntry = new OTP({ email, otp: otpCode });
        await otpEntry.save();

        await sendOTPEmail(email, otpCode, 'register');

        res.status(200).json({ message: 'OTP sent to your email. Please verify to complete registration.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error during registration: ' + error.message });
    }
});

// 2. Verify Registration OTP
app.post('/api/auth/verify-registration', async (req, res) => {
    const { email, otp } = req.body;
    try {
        const otpRecord = await OTP.findOne({ email, otp });
        if (!otpRecord) return res.status(400).json({ message: 'Invalid or expired OTP.' });

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found.' });

        user.isVerified = true;
        await user.save();
        await OTP.deleteMany({ email });

        res.status(200).json({ message: 'Registration verified successfully! You can now log in.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error during verification: ' + error.message });
    }
});

// 3. Login API (Cleaned)
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(404).json({ message: 'Invalid username or password.' });
        }

        if (!user.isVerified) return res.status(401).json({ message: 'Account not verified. Please register again.' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid username or password.' });

        const otpCode = generateOTP();
        await OTP.deleteMany({ email: user.email });
        const otpEntry = new OTP({ email: user.email, otp: otpCode });
        await otpEntry.save();

        await sendOTPEmail(user.email, otpCode, 'login');

        res.status(200).json({ 
            message: 'Login credentials valid. OTP sent to your registered email.', 
            email: user.email 
        });
    } catch (error) {
        console.error('LOGIN_FAIL_LOG:', error);
        res.status(500).json({ message: 'Server error during login: ' + error.message });
    }
});

// 4. Verify Login OTP
app.post('/api/auth/verify-login', async (req, res) => {
    const { email, otp } = req.body;
    try {
        const otpRecord = await OTP.findOne({ email, otp });
        if (!otpRecord) return res.status(400).json({ message: 'Invalid or expired OTP.' });

        const user = await User.findOne({ email }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found.' });

        await OTP.deleteMany({ email });

        res.status(200).json({ 
            message: 'Login successful!', 
            user: { username: user.username, ecoPoints: user.ecoPoints, email: user.email, referralCode: user.referralCode } 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error during login verification: ' + error.message });
    }
});

// Admin Login
app.post('/api/auth/admin-login', async (req, res) => {
    const { email, password } = req.body;
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ecopoints.com';
    const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';

    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
        res.status(200).json({ message: 'Admin authenticated successfully', role: 'admin' });
    } else {
        res.status(401).json({ message: 'Invalid admin credentials.' });
    }
});

// Forgot Password
app.post('/api/auth/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found.' });

        const otpCode = generateOTP();
        await OTP.deleteMany({ email }); 
        const otpEntry = new OTP({ email, otp: otpCode });
        await otpEntry.save();

        await sendOTPEmail(user.email, otpCode, 'forgot');
        res.status(200).json({ message: 'OTP sent to your email.' });
    } catch (error) {
        res.status(500).json({ message: 'Forgot password error: ' + error.message });
    }
});

// Reset Password
app.post('/api/auth/reset-password', async (req, res) => {
    const { email, otp, newPassword } = req.body;
    try {
        const otpRecord = await OTP.findOne({ email, otp });
        if (!otpRecord) return res.status(400).json({ message: 'Invalid or expired OTP.' });

        const user = await User.findOne({ email });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();
        await OTP.deleteMany({ email });

        res.status(200).json({ message: 'Password reset successful!' });
    } catch (error) {
        res.status(500).json({ message: 'Reset password error: ' + error.message });
    }
});

// Settings Update
app.put('/api/user/settings', async (req, res) => {
    const { currentEmail, oldUsername, username, emailNotifications, locationServices, publicProfile } = req.body;
    try {
        let user = await User.findOne({ email: currentEmail });
        if (!user && oldUsername) user = await User.findOne({ username: oldUsername });
        if (!user) return res.status(404).json({ message: 'User not found.' });
        
        if (username) user.username = username;
        if (emailNotifications !== undefined) user.emailNotifications = emailNotifications;
        if (locationServices !== undefined) user.locationServices = locationServices;
        if (publicProfile !== undefined) user.publicProfile = publicProfile;

        await user.save();
        res.status(200).json({ message: 'Settings updated successfully.', user });
    } catch (error) {
        res.status(500).json({ message: 'Update error: ' + error.message });
    }
});

// Profile Update for Interactive View
app.put('/api/user/profile-update', async (req, res) => {
    const { email, username } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found.' });
        
        if (username) user.username = username;
        await user.save();
        
        res.status(200).json({ 
            message: 'Profile updated successfully!', 
            user: { username: user.username, email: user.email } 
        });
    } catch (error) {
        res.status(500).json({ message: 'Profile update error: ' + error.message });
    }
});

// Get Leaderboard
app.get('/api/leaderboard', async (req, res) => {
    try {
        const topUsers = await User.find({ isVerified: true })
            .select('username ecoPoints scans')
            .sort({ ecoPoints: -1 })
            .limit(10);
        res.status(200).json(topUsers);
    } catch (error) {
        res.status(500).json({ message: 'Leaderboard error: ' + error.message });
    }
});

// User Data
app.get('/api/user/data', async (req, res) => {
    const email = req.query.email;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.status(200).json({ ecoPoints: user.ecoPoints, scans: user.scans, history: user.history });
    } catch (error) {
        res.status(500).json({ message: 'Data error: ' + error.message });
    }
});

// Simulated IoT refreshing
app.get('/api/impact', (req, res) => res.json(readData()));

// Helper to check public IP (useful for whitelisting)
app.get('/api/debug/ip', (req, res) => {
    const https = require('https');
    https.get('https://api.ipify.org?format=json', (resp) => {
        let data = '';
        resp.on('data', (chunk) => { data += chunk; });
        resp.on('end', () => {
            try {
                const json = JSON.parse(data);
                res.json({ public_ip: json.ip, message: "Use this IP to whitelist in MongoDB Atlas Network Access." });
            } catch (error) {
                res.status(500).json({ error: "Could not parse IP response." });
            }
        });
    }).on("error", (err) => {
        res.status(500).json({ error: "Could not determine public IP: " + err.message });
    });
});

app.post('/api/recycle', (req, res) => {
    const { type } = req.body;
    if (!IMPACT[type]) return res.status(400).json({ error: 'Invalid' });
    const data = readData();
    ['today', 'total'].forEach(p => {
        data[p].water += IMPACT[type].water;
        data[p].carbon += IMPACT[type].carbon;
        data[p].trees += IMPACT[type].trees;
        data[p].count += 1;
        data[p][type] = (data[p][type] || 0) + 1;
    });
    writeData(data);
    res.json({ success: true, current: data });
});

app.post('/api/detect', async (req, res) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(["Identify waste: plastic, paper, metal, organic.", { inlineData: { data: req.body.image.split(',')[1], mimeType: "image/jpeg" } }]);
        const type = result.response.text().toLowerCase().trim();
        res.json({ type: ['plastic', 'paper', 'metal', 'organic'].includes(type) ? type : 'unknown' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/user/intelligence', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.query.email });
        if (!user) return res.status(404).json({ message: 'User not found' });
        
        const history = user.history || [];
        const impact = { 
            co2: (history.length * 0.1).toFixed(2), 
            water: (history.length * 2), 
            trees: (history.length * 0.005).toFixed(3),
            energy: (history.length * 0.25).toFixed(1)
        };

        // Waste Type Breakdown
        const wasteBreakdown = { Plastic: 0, Paper: 0, Metal: 0, Glass: 0, Generic: 0 };
        history.forEach(item => {
            if (item.type && item.type.includes('scan')) {
                const title = (item.title || '').toLowerCase();
                if (title.includes('plastic')) wasteBreakdown.Plastic++;
                else if (title.includes('paper') || title.includes('cardboard')) wasteBreakdown.Paper++;
                else if (title.includes('metal') || title.includes('aluminum') || title.includes('can')) wasteBreakdown.Metal++;
                else if (title.includes('glass')) wasteBreakdown.Glass++;
                else wasteBreakdown.Generic++;
            }
        });

        // Weekly Trends (Last 7 Days)
        const weeklyTrends = {};
        const now = new Date();
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            weeklyTrends[dayName] = 0;
            
            history.forEach(item => {
                const itemDate = new Date(item.date).toISOString().split('T')[0];
                if (itemDate === dateStr && item.points > 0) {
                    weeklyTrends[dayName] += item.points;
                }
            });
        }

        // Behavior Analysis
        const hours = history.map(h => new Date(h.date).getHours());
        const peakHour = hours.length > 0 ? hours.sort((a,b) =>
            hours.filter(v => v===a).length - hours.filter(v => v===b).length
        ).pop() : '--';
        
        const mostRecycled = Object.entries(wasteBreakdown).sort((a,b) => b[1] - a[1])[0][0];
        
        // Streak Calculation
        let currentStreak = 0;
        const activeDays = [...new Set(history.map(h => new Date(h.date).toDateString()))];
        let checkDate = new Date();
        while (activeDays.includes(checkDate.toDateString())) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
        }

        // Milestone Logic
        const nextMilestone = 500 * Math.ceil((user.ecoPoints + 1) / 500);
        const milestoneProgress = ((user.ecoPoints / nextMilestone) * 100).toFixed(0);

        // Badge Logic
        const badges = [
            { id: 'early_adopter', title: 'Shuddhi Starter', earned: true, icon: 'fa-seedling', color: '#4caf50' },
            { id: 'point_master', title: 'Point Collector', earned: user.ecoPoints >= 500, icon: 'fa-coins', color: '#ffd700' },
            { id: 'serial_scanner', title: 'Serial Scanner', earned: user.scans >= 10, icon: 'fa-qrcode', color: '#2196f3' },
            { id: 'earth_hero', title: 'EarthShuddhi Hero', earned: user.ecoPoints >= 2000, icon: 'fa-globe-americas', color: '#ff9800' },
            { id: 'recycling_pro', title: 'Recycling Pro', earned: user.scans >= 50, icon: 'fa-recycle', color: '#9c27b0' },
            { id: 'streak_king', title: 'Streak King', earned: currentStreak >= 5, icon: 'fa-bolt', color: '#ff4081' }
        ];

        res.status(200).json({ 
            summary: { 
                user_level: user.ecoPoints > 2000 ? "Shuddhi Warrior" : (user.ecoPoints > 500 ? "Shuddhi Amateur" : "Shuddhi Starter"),
                total_points: user.ecoPoints, 
                eco_score: Math.min(100, (user.scans * 2) + Math.floor(user.ecoPoints / 50))
            }, 
            impact,
            recycling_statistics: {
                waste_type_breakdown: wasteBreakdown,
                weekly_trends: weeklyTrends
            },
            behavior_analysis: {
                peak_hour: peakHour !== '--' ? `${peakHour}:00` : '--',
                most_recycled_category: mostRecycled,
                frequency: (history.length / 30).toFixed(1) + " scans/day"
            },
            streak_data: {
                current_streak: currentStreak
            },
            badges,
            milestone: {
                next: nextMilestone,
                progress: milestoneProgress
            }
        });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.post('/api/user/scan', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(404).json({ message: 'User not found' });
        user.ecoPoints += req.body.points;
        user.scans += 1;
        user.history.unshift({ type: req.body.type || 'scan', title: req.body.title || 'QR scan', points: req.body.points, date: new Date() });
        await user.save();
        res.status(200).json({ message: 'Success', ecoPoints: user.ecoPoints, scans: user.scans });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.post('/api/user/redeem', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.ecoPoints < req.body.cost) return res.status(400).json({ message: 'Insufficient' });
        user.ecoPoints -= req.body.cost;
        user.history.unshift({ type: 'redeem', title: req.body.title || 'Redeem', points: -req.body.cost, date: new Date() });
        await user.save();
        res.status(200).json({ message: 'Success', ecoPoints: user.ecoPoints });
    } catch (error) { res.status(500).json({ message: error.message }); }
});
