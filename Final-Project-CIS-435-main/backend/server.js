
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

// ==================== DATABASE TABLES ====================

db.serialize(() => {

    // Enable foreign key enforcement
    db.run('PRAGMA foreign_keys = ON')

    // Products table
    db.run(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error(err.message)
            return
        }

        db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
            if (err) {
                console.error(err.message)
                return
            }

            if (row.count === 0) {
                const products = [
                    ['Shirt', 25],
                    ['Hoodie', 50],
                    ['Pants', 45],
                    ['Shorts', 30],
                    ['Shoes', 75]
                ]

                const statement = db.prepare(
                    'INSERT INTO products (name, price) VALUES (?, ?)'
                )

                products.forEach(product => {
                    statement.run(product[0], product[1])
                })

                statement.finalize()

                db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
                    if (err) {
                        console.error(err.message)
                        return
                    }

                    console.log('Products exist:', row.count)
                })
            } else {
                console.log('Products exist:', row.count)
            }
        })
    })

    // Users table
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

    // Orders table
    db.run(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            total REAL NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `, (err) => {
        if (err) {
            console.error(err.message)
        } else {
            console.log('Orders table ready')
        }
    })

    // Order items table
    db.run(`
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL CHECK (quantity > 0),
            price REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        )
    `, (err) => {
        if (err) {
            console.error(err.message)
        } else {
            console.log('Order items table ready')
        }
    })
})

// ==================== API ENDPOINTS ====================

// Backend status
app.get('/', (req, res) => {
    res.send('Backend running')
})

// Retrieve products
app.get('/products', (req, res) => {
    db.all('SELECT * FROM products', (err, rows) => {
        if (err) {
            return res.status(500).json({
                message: 'Database error'
            })
        }

        res.json(rows)
    })
})

// ==================== REGISTRATION ====================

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

// ==================== LOGIN ====================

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

// ==================== ACCOUNT INFORMATION ====================

app.get('/account', (req, res) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication required'
        })
    }

    const token = authHeader.split(' ')[1]

    try {
        const decoded = jwt.verify(token, JWT_SECRET)

        db.get(
            `SELECT id, username, last_name, is_admin
             FROM users WHERE id = ?`,
            [decoded.id],
            (err, user) => {
                if (err) {
                    return res.status(500).json({
                        message: 'Database error'
                    })
                }

                if (!user) {
                    return res.status(404).json({
                        message: 'User not found'
                    })
                }

                res.json(user)
            }
        )
    } catch (error) {
        res.status(401).json({
            message: 'Invalid or expired token'
        })
    }
})

// ==================== AUTHENTICATION MIDDLEWARE ====================

function authenticateUser(req, res, next) {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication required'
        })
    }

    const token = authHeader.split(' ')[1]

    try {
        const decoded = jwt.verify(token, JWT_SECRET)
        req.userId = decoded.id
        next()
    } catch (error) {
        res.status(401).json({
            message: 'Invalid or expired token'
        })
    }
}

// ==================== CHECKOUT ====================

app.post('/checkout', authenticateUser, async (req, res) => {
    const { cart } = req.body || {}

    if (!Array.isArray(cart) || cart.length === 0) {
        return res.status(400).json({
            message: 'Shopping cart is empty'
        })
    }

    const quantities = {}

    for (const item of cart) {
        if (!item || !Number.isInteger(item.id) || item.id <= 0) {
            return res.status(400).json({
                message: 'Invalid product'
            })
        }

        quantities[item.id] = (quantities[item.id] || 0) + 1
    }

    const productIds = Object.keys(quantities).map(Number)
    const placeholders = productIds.map(() => '?').join(',')

    // Separate database connection for checkout transactions
    const checkoutDb = new sqlite3.Database('./store.db')

    const run = (sql, params = []) => new Promise((resolve, reject) => {
        checkoutDb.run(sql, params, function (err) {
            if (err) reject(err)
            else resolve(this)
        })
    })

    const all = (sql, params = []) => new Promise((resolve, reject) => {
        checkoutDb.all(sql, params, (err, rows) => {
            if (err) reject(err)
            else resolve(rows)
        })
    })

    let transactionStarted = false

    try {
        await run('PRAGMA foreign_keys = ON')
        await run('PRAGMA busy_timeout = 5000')
        await run('BEGIN IMMEDIATE')
        transactionStarted = true

        // Retrieve product information from database
        const products = await all(
            `SELECT * FROM products
             WHERE id IN (${placeholders})`,
            productIds
        )

        if (products.length !== productIds.length) {
            await run('ROLLBACK')
            transactionStarted = false

            return res.status(400).json({
                message: 'One or more products are invalid'
            })
        }

        // Calculate total using database prices
        let totalCents = 0

        for (const product of products) {
            totalCents += Math.round(product.price * 100)
                * quantities[product.id]
        }

        const total = totalCents / 100

        // Save purchase and connect it to the logged-in user
        const order = await run(
            `INSERT INTO orders (user_id, total)
             VALUES (?, ?)`,
            [req.userId, total]
        )

        const orderId = order.lastID

        // Save individual purchased products
        for (const product of products) {
            await run(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    product.id,
                    quantities[product.id],
                    product.price
                ]
            )
        }

        // Complete the transaction
        await run('COMMIT')
        transactionStarted = false

        res.status(201).json({
            message: 'Purchase completed successfully',
            orderId: orderId,
            total: total
        })

    } catch (error) {
        if (transactionStarted) {
            try {
                await run('ROLLBACK')
            } catch (rollbackError) {
                console.error(rollbackError)
            }
        }

        console.error(error)

        res.status(500).json({
            message: 'Checkout failed'
        })
    } finally {
        checkoutDb.close()
    }
})

// ==================== PURCHASE HISTORY ====================

app.get('/orders', authenticateUser, (req, res) => {
    const query = `
        SELECT
            orders.id AS order_id,
            orders.total,
            orders.created_at,
            products.name AS product_name,
            order_items.quantity,
            order_items.price
        FROM orders
        JOIN order_items
            ON orders.id = order_items.order_id
        JOIN products
            ON order_items.product_id = products.id
        WHERE orders.user_id = ?
        ORDER BY orders.id DESC, order_items.id ASC
    `

    db.all(query, [req.userId], (err, rows) => {
        if (err) {
            return res.status(500).json({
                message: 'Unable to retrieve purchase history'
            })
        }

        const orders = {}

        rows.forEach(row => {
            if (!orders[row.order_id]) {
                orders[row.order_id] = {
                    id: row.order_id,
                    total: row.total,
                    created_at: row.created_at,
                    items: []
                }
            }

            orders[row.order_id].items.push({
                name: row.product_name,
                quantity: row.quantity,
                price: row.price
            })
        })

        res.json(
            Object.values(orders).sort((a, b) => b.id - a.id)
        )
    })
})

// ==================== START SERVER ====================

app.listen(5000, () => {
    console.log('Server running on port 5000')
})
