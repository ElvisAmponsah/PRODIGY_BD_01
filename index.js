const express = require('express');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory data storage
let users = [];

// Validation helper
const validateUser = (req, res, next) => {
    const { name, email, age } = req.body;

    if (!name || typeof name !== 'string') {
        return res.status(400).json({ error: 'Name is required and must be a string' });
    }

    if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ error: 'Valid email is required' });
    }

    if (age === undefined || typeof age !== 'number' || age < 0) {
        return res.status(400).json({ error: 'Age is required and must be a positive number' });
    }

    next();
};

// Middleware to parse JSON bodies
app.use(express.json());

// Basic health check endpoint
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the REST API' });
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
