import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [cart, setCart] = useState([])
  const [page, setPage] = useState('shop')

  const [products, setProducts] = useState([])
  const [username, setUsername] = useState('')
  const [lastName, setLastName] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')

  useEffect(() => {
    fetch('/api/products')
    .then(response => response.json())
    .then(data => setProducts(data))
    .catch(error => console.error('Error loading products: ', error))
  }, [])


async function handleRegister(event) {
  event.preventDefault()

  try {
    const response = await fetch('http://localhost:5000/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: username,
        last_name: lastName,
        password: password
      })
    })

    const data = await response.json()
    setMessage(data.message)

    if (response.ok) {
      setUsername('')
      setLastName('')
      setPassword('')
    }
  } catch (error) {
    setMessage('Unable to connect to server')
  }
}

async function handleLogin(event) {
  event.preventDefault()

  try {
    const response = await fetch('http://localhost:5000/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: username,
        password: password
      })
    })

    const data = await response.json()
    setMessage(data.message)

    if (response.ok) {
      setUser(data.user)
      setToken(data.token)
      setUsername('')
      setPassword('')
      setPage('shop')
    }
  } catch (error) {
    setMessage('Unable to connect to server')
  }
}
function handleLogout() {
  setUser(null)
  setToken('')
  setCart([])
  setMessage('')
  setPage('shop')
}

  function addToCart(product) {
    setCart([...cart, product])
  }

  function removeFromCart(index) {
    setCart(cart.filter((item, i) => i !== index))
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0)

  return (
    <>
      <header>
        <h2>Clothing Store</h2>

      <nav>
        <button onClick={() => setPage('shop')}>Shop</button>

        <button onClick={() => setPage('cart')}>
          Cart({cart.length})
        </button>

        {!user && (
          <>
            <button onClick={() => {
              setMessage('')
              setUsername('')
              setPassword('')
              setPage('register')
            }}>Register</button>

            <button onClick={() => {
              setMessage('')
              setUsername('')
              setPassword('')
              setPage('login')
            }}>Login</button>
          </>
        )}

        {user && (
          <>
            <span>Welcome, {user.username}!</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}

        <button>Admin</button>
      </nav>

      </header>

      <main>
        {page === 'shop' && (
          <>
        <h1>Shop Collection</h1>

        <div className="products">
          {products.map(product => (
            <div className="product" key={product.id}>
              <div className="product-image">
                {product.name} Image
              </div>

              <h3>{product.name}</h3>
              <p>${product.price.toFixed(2)}</p>

              <button onClick={() => addToCart(product)}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
        </>
        )}

    {page === 'cart' && (
      <>
        <h1>Shopping Cart</h1>

        {cart.length === 0 && <p>Your cart is empty.</p>}
        {cart.map((item, index) => (
          <div className="cart-item" key={index}>
            <h3>{item.name}</h3>
            <p>${item.price.toFixed(2)}</p>
            <button onClick={() => removeFromCart(index)}>
              Remove
            </button>
          </div>
        ))}
      </>
    )}

{page === 'register' && (
  <div className="account-form">
    <h1>Create Account</h1>

    <form onSubmit={handleRegister}>
      <label>Username</label>
      <input
        type="text"
        value={username}
        onChange={e => setUsername(e.target.value)}
        required
      />

      <label>Last Name</label>
      <input
        type="text"
        value={lastName}
        onChange={e => setLastName(e.target.value)}
        required
      />

      <label>Password</label>
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        minLength={6}
        required
      />

      <button type="submit">Register</button>
    </form>

    {message && <p>{message}</p>}
  </div>
)}

{page === 'login' && (
  <div className="account-form">
    <h1>Login</h1>

    <form onSubmit={handleLogin}>
      <label>Username</label>
      <input
        type="text"
        value={username}
        onChange={e => setUsername(e.target.value)}
        required
      />

      <label>Password</label>
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      />

      <button type="submit">Login</button>
    </form>

    {message && <p>{message}</p>}
  </div>
)}

      </main>
    </>
  )
}

export default App