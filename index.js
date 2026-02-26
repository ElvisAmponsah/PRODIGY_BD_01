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

// CREATE: Add a new user
app.post('/users', validateUser, (req, res) => {
    const { name, email, age } = req.body;

    // Check if email already exists
    if (users.find(u => u.email === email)) {
        return res.status(409).json({ error: 'User with this email already exists' });
    }

    const newUser = { id: uuidv4(), name, email, age };
    users.push(newUser);
    res.status(201).json(newUser);
});

// READ: Get all users
app.get('/users', (req, res) => {
    res.json(users);
});

// READ: Get a user by ID
app.get('/users/:id', (req, res) => {
    const user = users.find(u => u.id === req.params.id);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
});

// UPDATE: Modify an existing user by ID
app.put('/users/:id', validateUser, (req, res) => {
    const { id } = req.params;
    const { name, email, age } = req.body;

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }

    // Check if email already exists for a different user
    if (users.find(u => u.email === email && u.id !== id)) {
        return res.status(409).json({ error: 'Email already in use by another user' });
    }

    users[userIndex] = { id, name, email, age };
    res.json(users[userIndex]);
});

// DELETE: Remove a user by ID
app.delete('/users/:id', (req, res) => {
    const { id } = req.params;

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }

    users.splice(userIndex, 1);
    res.status(204).send();
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
