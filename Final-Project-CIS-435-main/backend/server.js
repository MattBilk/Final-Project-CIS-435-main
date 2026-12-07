const express = require('express')
const cors = require('cors')
const sqlite3 = require('sqlite3').verbose()
const db = new sqlite3.Database('./store.db')
db.on('open', () => {
    console.log('Database connected!')
})
const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
    res.send('Backend is running!')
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