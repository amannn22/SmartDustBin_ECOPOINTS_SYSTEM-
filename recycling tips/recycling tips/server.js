require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.static('public')); // In case we move client files there

const DATA_FILE = path.join(__dirname, 'data.json');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper to read data
// Helper to read data
const readData = () => {
    if (!fs.existsSync(DATA_FILE)) {
        const initialData = {
            today: { water: 0, trees: 0, carbon: 0, count: 0, plastic: 0, paper: 0, metal: 0, organic: 0 },
            total: { water: 0, trees: 0, carbon: 0, count: 0, plastic: 0, paper: 0, metal: 0, organic: 0 },
            history: [] // Last 7 days tracking
        };
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
        return initialData;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
};

// Helper to write data
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// Impact Constants
const IMPACT = {
    plastic: { water: 3, carbon: 0.15, trees: 0 },
    paper: { water: 10, carbon: 0.08, trees: 0.01 },
    metal: { water: 15, carbon: 0.25, trees: 0 },
    organic: { water: 1, carbon: 0.05, trees: 0 }
};

// API Endpoints
app.get('/api/impact', (req, res) => {
    res.json(readData());
});

app.post('/api/recycle', (req, res) => {
    const { type } = req.body;
    if (!IMPACT[type]) return res.status(400).json({ error: 'Invalid waste type' });

    const data = readData();
    ['today', 'total'].forEach(period => {
        data[period].water += IMPACT[type].water;
        data[period].carbon += IMPACT[type].carbon;
        data[period].trees += IMPACT[type].trees;
        data[period].count += 1;
        data[period][type] = (data[period][type] || 0) + 1;
    });

    writeData(data);
    res.json({ success: true, current: data });
});

app.post('/api/detect', async (req, res) => {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: 'No image provided' });

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = "Identify the main material in this image for recycling purposes. Return ONLY a single word: plastic, paper, metal, organic, or unknown.";
        
        const result = await model.generateContent([
            prompt,
            { inlineData: { data: image.split(',')[1], mimeType: "image/jpeg" } }
        ]);

        const text = result.response.text().toLowerCase().trim();
        const type = ['plastic', 'paper', 'metal', 'organic'].includes(text) ? text : 'unknown';

        res.json({ type });
    } catch (error) {
        console.error('Detection error:', error);
        res.status(500).json({ error: 'Failed to detect material' });
    }
});

app.get('/api/advice', async (req, res) => {
    const data = readData();
    const stats = data.today;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `Based on these sustainability stats: ${JSON.stringify(stats)}, provide a one-sentence professional sustainability tip for the user. Be encouraging but elite.`;
        
        const result = await model.generateContent(prompt);
        res.json({ advice: result.response.text().trim() });
    } catch (error) {
        res.json({ advice: "Consistency is the key to a greener planet. Keep pushing!" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
