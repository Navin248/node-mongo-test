require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const path = require('path');
const Person = require('./models/person');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static('public'));

// Database Connection
// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/personDB')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

// Routes

// GET /person: List all people
app.get('/person', async (req, res) => {
    try {
        const people = await Person.find();
        res.render('index', { people });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// GET /person/create: Create Form (Supplementary for POST)
app.get('/person/create', (req, res) => {
    res.render('create');
});

// POST /person: Create a person
app.post('/person', async (req, res) => {
    try {
        const { name, age, gender, mobile } = req.body;
        const person = new Person({ name, age, gender, mobile });
        await person.save();
        res.redirect('/person');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// GET /person/edit/:id: Edit Form
app.get('/person/edit/:id', async (req, res) => {
    try {
        const person = await Person.findById(req.params.id);
        if (!person) return res.status(404).send('Person not found');
        res.render('edit', { person });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// PUT /person/:id: Update person
app.put('/person/:id', async (req, res) => {
    try {
        const { name, age, gender, mobile } = req.body;
        await Person.findByIdAndUpdate(req.params.id, { name, age, gender, mobile });
        res.redirect('/person');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// DELETE /person/:id: Delete Page (Confirmation)
app.get('/person/delete/:id', async (req, res) => {
    try {
        const person = await Person.findById(req.params.id);
        if (!person) return res.status(404).send('Person not found');
        res.render('delete', { person });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// DELETE /person/:id: Handle Delete
app.delete('/person/:id', async (req, res) => {
    try {
        await Person.findByIdAndDelete(req.params.id);
        res.redirect('/person');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Root Redirect
app.get('/', (req, res) => res.redirect('/person'));

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
