import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [cart, setCart] = useState([])
  const [page, setPage] = useState('shop')

  const [products, setProducts] = useState([])

  useEffect(() => {
    fetch('/api/products')
    .then(response => response.json())
    .then(data => setProducts(data))
    .catch(error => console.error('Error loading products: ', error))
  }, [])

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
          <button onClick={() => setPage('cart')}>Cart({cart.length})</button>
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
      </main>
    </>
  )
}

export default App