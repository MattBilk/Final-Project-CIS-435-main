import { useState } from 'react'
import './App.css'

const products = [
  { id: 1, name: 'Shirt', price: 25 },
  { id: 2, name: 'Hoodie', price: 50 },
  { id: 3, name: 'Pants', price: 45 },
  { id: 4, name: 'Shorts', price: 30 },
  { id: 5, name: 'Shoes', price: 75 }
]

function App() {
  const [cart, setCart] = useState([])

  function addToCart(product) {
    setCart([...cart, product])
  }

  return (
    <>
      <header>
        <h2>Clothing Store</h2>

        <nav>
          <button>Shop</button>
          <button>Cart ({cart.length})</button>
          <button>Admin</button>
        </nav>
      </header>

      <main>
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
      </main>
    </>
  )
}

export default App