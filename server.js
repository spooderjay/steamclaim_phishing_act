const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI;

// Set up detailed logging
mongoose.set('debug', true);

mongoose.connect(mongoURI)
    .then(() => console.log('Successfully connected to MongoDB'))
    .catch(err => {
        console.error('CRITICAL: Error connecting to MongoDB!');
        console.error('Error Details:', err.message);
        console.error('Full Error:', JSON.stringify(err, null, 2));
        if (err.message.includes('ECONNREFUSED')) {
            console.log('\nTIP: This usually means your DNS is failing to resolve MongoDB Atlas SRV records.');
            console.log('TIP: I have updated your .env to use a standard connection string to bypass this.');
        }
        if (err.message.includes('IP not whitelisted')) {
            console.log('\nTIP: Please ensure your IP address is whitelisted in MongoDB Atlas Network Access.');
        }
    });

// Schema
const credentialSchema = new mongoose.Schema({
    username: { type: String, required: true },
    password: { type: String, required: true },
    datetime: { type: Date, default: Date.now }
});

const Credential = mongoose.model('Credential', credentialSchema);

// Routes
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Capture current datetime
        const datetime = new Date();

        const newCredential = new Credential({
            username,
            password,
            datetime
        });

        await newCredential.save();
        console.log(`Captured: ${username} at ${datetime}`);
        
        // Respond with success
        res.status(200).json({ message: 'Success' });
    } catch (error) {
        console.error('Error saving credential:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

// Export the Express API
module.exports = app;
