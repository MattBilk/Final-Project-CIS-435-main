import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [cart, setCart] = useState([])
  const [page, setPage] = useState('shop')

  const [products, setProducts] = useState([])
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail ] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(
  
    () => sessionStorage.getItem('token') || ''
)
  const [checkoutMessage, setCheckoutMessage] = useState('')
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [orders, setOrders] = useState([])
  const [ordersMessage, setOrdersMessage] = useState('')
  const [ordersLoading, setOrdersLoading] = useState(false)

  useEffect(() => {
    fetch('/api/products')
    .then(response => response.json())
    .then(data => setProducts(data))
    .catch(error => console.error('Error loading products: ', error))
  }, [])

useEffect(() => {
  if (!token) return

  fetch('/account', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Invalid session')
      }

      return response.json()
    })
    .then(data => setUser(data))
    .catch(error => {
      console.error(error)
      sessionStorage.removeItem('token')
      setToken('')
      setUser(null)
    })
}, [token])

useEffect(() => {
  setOrders([])
  setOrdersMessage('')
  setOrdersLoading(false)

  if (!token || page !== 'account') {
    return
  }

  const controller = new AbortController()

  async function fetchOrders() {
    setOrdersLoading(true)

    try {
      const response = await fetch('/orders', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        signal: controller.signal
      })

      const data = await response.json()

      if (response.ok) {
        setOrders(data)
      } else {
        setOrdersMessage(data.message)
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setOrdersMessage('Unable to retrieve purchase history')
      }
    } finally {
      if (!controller.signal.aborted) {
        setOrdersLoading(false)
      }
    }
  }

  fetchOrders()

  return () => controller.abort()
}, [token, page])

async function handleRegister(event) {
  event.preventDefault()

  try {
    const response = await fetch('/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password
      })
    })

    const data = await response.json()
    setMessage(data.message)

    if (response.ok) {
      setFirstName('')
      setLastName('')
      setEmail('')
      setPassword('')
    }
  } catch (error) {
    setMessage('Unable to connect to server')
  }
}

async function handleLogin(event) {
  event.preventDefault()

  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    })

    const data = await response.json()
    setMessage(data.message)

    if (response.ok) {
      setUser(data.user)
      setToken(data.token)
      sessionStorage.setItem('token', data.token)
      setEmail('')
      setPassword('')
      setPage('shop')
    }
  } catch (error) {
    setMessage('Unable to connect to server')
  }
}
function handleLogout() {
  sessionStorage.removeItem('token')
  setUser(null)
  setToken('')
  setCart([])
  setMessage('')
  setPage('shop')
  setCheckoutMessage('')
}

async function handleCheckout() {
  if (!user || !token) {
    setMessage('Please log in before checking out')
    setPage('login')
    return
  }

  if (cart.length === 0 || isCheckingOut) {
    return
  }

  setIsCheckingOut(true)
  setCheckoutMessage('')

  try {
    const response = await fetch('/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        cart: cart.map(item => ({ id: item.id }))
      })
    })

    const data = await response.json()

    if (response.ok) {
      setCheckoutMessage(
        `Purchase completed successfully! Order #${data.orderId} - Total: $${data.total.toFixed(2)}`
      )
      setCart([])
    } else {
      setCheckoutMessage(data.message)
    }
  } catch (error) {
    setCheckoutMessage('Unable to connect to server')
  } finally {
    setIsCheckingOut(false)
  }
}

  function addToCart(product) {
    setCart([...cart, product])
    setCheckoutMessage('')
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
              setFirstName('')
              setLastName('')
              setEmail('')
              setPassword('')
              setPage('register')
            }}>Register</button>

            <button onClick={() => {
              setMessage('')
              setEmail('')
              setPassword('')
              setPage('login')
            }}>Login</button>
          </>
        )}

        {user && (
          <>
            <button onClick={() => setPage('account')}>
              Account
            </button>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}

      </nav>

      </header>

      {user && (
        <div className="welcome-banner">
          Welcome, {user.first_name}!
        </div>
      )}

      <main>
        {page === 'shop' && (
          <>
        <h1>Shop Collection</h1>

        <div className="products">
          {products.map(product => (
            <div className="product" key={product.id}>
              <div className="product-image">
                <img
                  src={`/images/${product.name.toLowerCase()}.jpg`}
                  alt={product.name}
                />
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

        <button
          onClick={() => removeFromCart(index)}
          disabled={isCheckingOut}
        >
          Remove
        </button>
      </div>
    ))}

    {cart.length > 0 && (
      <div className="checkout-section">
        <h2>Total: ${total.toFixed(2)}</h2>

        {!user && (
          <p>Please log in to complete your purchase.</p>
        )}

        <button
          onClick={handleCheckout}
          disabled={isCheckingOut}
        >
          {isCheckingOut ? 'Processing...' : 'Checkout'}
        </button>

        <p className="checkout-note">
          Simulated checkout - No real payment required.
        </p>
      </div>
    )}

    {checkoutMessage && (
      <p className="checkout-message">
        {checkoutMessage}
      </p>
    )}
  </>
)}


{page === 'register' && (
  <div className="account-form">
    <h1>Create Account</h1>

    <form onSubmit={handleRegister}>
      <label>First Name</label>
      <input
        type="text"
        value={firstName}
        onChange={e => setFirstName(e.target.value)}
        required
      />

      <label>Last Name</label>
      <input
        type="text"
        value={lastName}
        onChange={e => setLastName(e.target.value)}
        required
      />

      <label>Email</label>
      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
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
      <label>Email</label>
      <input
        type="text"
        value={email}
        onChange={e => setEmail(e.target.value)}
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

    {page === 'account' && user && (
      <div className="account-form">
        <h1>My Account</h1>

        <div className="account-info">
          <h2>Personal Information</h2>

          <p><strong>User ID:</strong> {user.id}</p>
          <p><strong>First Name:</strong> {user.first_name}</p>
          <p><strong>Last Name:</strong> {user.last_name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p>
            <strong>Account Type:</strong>{' '}
            {user.is_admin ? 'Administrator' : 'Customer'}
          </p>
        </div>
      </div>
    )}

{page === 'account' && user && (
  <div className="purchase-history">
    <h2>Purchase History</h2>

  {ordersLoading && <p>Loading purchases...</p>}

  {ordersMessage && <p>{ordersMessage}</p>}

  {!ordersLoading && !ordersMessage && orders.length === 0 && (
    <p>You have not made any purchases yet.</p>
  )}

  {orders.map(order => (
    <div className="order-card" key={order.id}>

      <div className="order-header">
        <h3>Order #{order.id}</h3>
        <span className="order-status">Completed</span>
      </div>

      <p className="order-date">
        Purchase Date: {
          new Date(
            order.created_at.replace(' ', 'T') + 'Z'
          ).toLocaleString()
        }
      </p>

        {order.items.map((item, index) => (
          <div className="order-item" key={index}>
            <span>{item.name}</span>
            <span>Quantity: {item.quantity}</span>
            <span>
              ${(item.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}

        <div className="order-total">
          Total: ${order.total.toFixed(2)}
        </div>

      </div>
    ))}
  </div>
)}
      </main>
    </>
  )
}

export default App