const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const express = require('express')
const cors = require('cors')
const sqlite3 = require('sqlite3').verbose()
const db = new sqlite3.Database('./store.db')
const JWT_SECRET = process.env.JWT_SECRET || 'cis435-local-development-secret'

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

app.post('/register', async (req, res) => {
    const { username, last_name, password } = req.body

    if (
        typeof username !== 'string' ||
        typeof last_name !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !last_name.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: 'All fields are required'
        })
    }

    if (password.length < 6 || Buffer.byteLength(password) > 72) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters and at most 72 bytes'
        })
    }

    try {
        const password_hash = await bcrypt.hash(password, 10)

        db.run(
            `INSERT INTO users (username, last_name, password_hash)
             VALUES (?, ?, ?)`,
            [username.trim(), last_name.trim(), password_hash],
            function (err) {
                if (err) {
                    if (err.code === 'SQLITE_CONSTRAINT') {
                        return res.status(409).json({
                            message: 'Username already exists'
                        })
                    }

                    return res.status(500).json({
                        message: 'Database error'
                    })
                }

                res.status(201).json({
                    message: 'Account created successfully',
                    userId: this.lastID
                })
            }
        )
    } catch (err) {
        res.status(500).json({
            message: 'Registration failed'
        })
    }
})

app.post('/login', (req, res) => {
    const { username, password } = req.body

    if (
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: 'Username and password are required'
        })
    }

    db.get(
        'SELECT * FROM users WHERE username = ?',
        [username.trim()],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    message: 'Database error'
                })
            }

            if (!user) {
                return res.status(401).json({
                    message: 'Invalid username or password'
                })
            }

            try {
                const validPassword = await bcrypt.compare(
                    password,
                    user.password_hash
                )

                if (!validPassword) {
                    return res.status(401).json({
                        message: 'Invalid username or password'
                    })
                }

                const token = jwt.sign(
                    { id: user.id },
                    JWT_SECRET,
                    { expiresIn: '24h' }
                )

                res.json({
                    message: 'Login successful',
                    token: token,
                    user: {
                        id: user.id,
                        username: user.username,
                        last_name: user.last_name,
                        is_admin: user.is_admin
                    }
                })
            } catch (error) {
                res.status(500).json({
                    message: 'Login failed'
                })
            }
        }
    )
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
        username TEXT NOT NULL UNIQUE,
        last_name TEXT NOT NULL DEFAULT '',
        password_hash TEXT NOT NULL,
        is_admin INTEGER NOT NULL DEFAULT 0
    )
`, (err) => {
    if (err) {
        console.error(err.message)
        return
    }

    db.all('PRAGMA table_info(users)', (err, columns) => {
        if (err) {
            console.error(err.message)
            return
        }

        const hasLastName = columns.some(
            column => column.name === 'last_name'
        )

        if (!hasLastName) {
            db.run(`
                ALTER TABLE users
                ADD COLUMN last_name TEXT NOT NULL DEFAULT ''
            `, (err) => {
                if (err) {
                    console.error(err.message)
                } else {
                    console.log('Last name column added successfully')
                }
            })
        } else {
            console.log('Last name column already exists')
        }
    })
})