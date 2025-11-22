const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const session = require('express-session');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));

// Configure session
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: true
}));

// MySQL connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'YOUR_PASSWORD',
    database: 'testdb'
});

connection.connect((err) => {
    if (err) console.error('MySQL connection failed:', err);
    else console.log('Connected to MySQL!');
});

// Serve login form
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/login.html');
});

// Handle login
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const sql = 'SELECT * FROM users WHERE username = ? OR email = ?';
    connection.execute(sql, [username, username], (err, results) => {
        if (err) throw err;

        if (results.length > 0) {
            const user = results[0];

            bcrypt.compare(password, user.password, (err, match) => {
                if (match) {
                    req.session.user = user;
                    res.send('Login successful!');
                } else {
                    res.send('Incorrect password.');
                }
            });
        } else {
            res.send('User not found.');
        }
    });
});

// Start server
app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
