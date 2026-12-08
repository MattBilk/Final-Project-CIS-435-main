const express = require('express')
const cors = require('cors')
const sqlite3 = require('sqlite3').verbose()
const db = new sqlite3.Database('./store.db')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const JWT_SECRET = 'class-project-secret'

db.on('open', () => {
    console.log('Database connected')
})
const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
    res.send('Backend running')
})

app.get('/products', (req, res) => {
    db.all('SELECT * FROM products', (err, rows) => {
        res.json(rows)
    })
})

app.post('/register', (req, res) => {
    const { first_name, email, password } = req.body

    if (!first_name || !email || !password) {
        return res.status(400).send('Fill out all required fields')
    }

    bcrypt.hash(password, 10, (err, hash) => {
        if (err) {
            return res.status(500).send('Account could not be created')
        }

        db.run(
            'INSERT INTO users (first_name, email, password_hash) VALUES (?, ?, ?)',
            [first_name, email, hash],
            (err) => {
                if (err) {
                return res.status(400).send('Email already in use')
                }
                
                res.send('Account created successfully')

            }
        )
    })
})

app.post('/login', (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).send('Email and password are required')
    }

    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) {
            return res.status(500).send('Database error')
        }

        if (!user) {
            return res.status(400).send('Invalid email or password')
        }

        bcrypt.compare(password, user.password_hash, (err, result) => {
            if (err) {
                return res.status(500).send('Login failed')
            }

            if (!result) {
                return res.status(400).send('Invalid email or password')
            }

            const token = jwt.sign(
                { id: user.id },
                JWT_SECRET,
                { expiresIn: '1h' }
            )

            res.json({
                message: 'Login successfully',
                token,
                user: {
                    id: user.id,
                    first_name: user.first_name,
                    email: user.email,
                    is_admin: user.is_admin
                }
            })
        })
    })
})

app.listen(5000, () => {
    console.log('Server running on port 5000')
})

db.run(`
  CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price REAL NOT NULL
)

`, () => {
    db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
    if (row.count === 0) {
        const products = [
            ['Shirt', 25],
            ['Hoodie', 50],
            ['Pants', 45],
            ['Shorts', 30],
            ['Shoes', 75],
        ]
    const statement = db.prepare (
        'INSERT INTO products (name, price) VALUES (?, ?)'
    )

    products.forEach(product => {
        statement.run(product[0], product[1])
    })

    statement.finalize()

    db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
        console.log(row.count)
    })

} 
else {
    console.log('Products exist: ', row.count)
}
    })
})

db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        is_admin INTEGER NOT NULL DEFAULT 0
    )
`)