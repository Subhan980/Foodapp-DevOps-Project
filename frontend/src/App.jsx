
import { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_URL || "/api";

const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;

export default function App() {
  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("foodexpress-user") || "null")
  );

  const [token, setToken] = useState(
    () => localStorage.getItem("foodexpress-token") || ""
  );

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [address, setAddress] = useState("");
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // API request helper
  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  }

  // Safely extract arrays from API responses
  function extractArray(data, key) {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.[key])) {
      return data[key];
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.data?.[key])) {
      return data.data[key];
    }

    return [];
  }

  // Load restaurants and foods
  async function loadCatalog() {
    try {
      const [restaurantResponse, foodResponse] =
        await Promise.all([
          request("/restaurants"),
          request("/foods")
        ]);

      console.log("Restaurants:", restaurantResponse);
      console.log("Foods:", foodResponse);

      setRestaurants(
        extractArray(restaurantResponse, "restaurants")
      );

      setFoods(
        extractArray(foodResponse, "foods")
      );

    } catch (error) {
      console.error("Catalog error:", error);
      setRestaurants([]);
      setFoods([]);
      setMessage(error.message);
    }
  }

  // Load user orders
  async function loadOrders() {
    if (!token) return;

    try {
      const response = await request("/orders/mine");
      setOrders(extractArray(response, "orders"));
    } catch (error) {
      console.error("Orders error:", error);
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    if (token) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [token]);

  // Cart total
  const total = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * item.quantity,
        0
      ),
    [cart]
  );

  // Add food to cart
  function add(food) {
    setCart((current) => {
      const existing = current.find(
        (item) => item._id === food._id
      );

      return existing
        ? current.map((item) =>
            item._id === food._id
              ? {
                  ...item,
                  quantity: item.quantity + 1
                }
              : item
          )
        : [...current, { ...food, quantity: 1 }];
    });

    setMessage(`${food.name} added to cart`);
  }

  // Change quantity
  function changeQty(id, delta) {
    setCart((current) =>
      current
        .map((item) =>
          item._id === id
            ? {
                ...item,
                quantity: item.quantity + delta
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Login and registration
  async function authenticate(event) {
    event.preventDefault();

    setBusy(true);
    setMessage("");

    try {
      const data = await request(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form)
      });

      if (!data.token || !data.user) {
        throw new Error("Invalid authentication response");
      }

      setToken(data.token);
      setUser(data.user);

      localStorage.setItem(
        "foodexpress-token",
        data.token
      );

      localStorage.setItem(
        "foodexpress-user",
        JSON.stringify(data.user)
      );

      setForm({
        name: "",
        email: "",
        password: ""
      });

      setMessage(`Welcome, ${data.user.name}!`);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Logout
  function logout() {
    setToken("");
    setUser(null);

    localStorage.removeItem("foodexpress-token");
    localStorage.removeItem("foodexpress-user");

    setMessage("You have logged out");
  }

  // Place order
  async function placeOrder() {
    if (!token) {
      setMessage("Please log in before placing an order");
      return;
    }

    if (!cart.length) {
      setMessage("Your cart is empty");
      return;
    }

    if (!address.trim()) {
      setMessage("Enter a delivery address");
      return;
    }

    setBusy(true);

    try {
      await request("/orders", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((item) => ({
            food: item._id,
            quantity: item.quantity
          })),
          deliveryAddress: address
        })
      });

      setCart([]);
      setAddress("");

      await loadOrders();

      setMessage("Order placed successfully!");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app">

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">F</span>
          FoodExpress
        </a>

        <nav>
          <a href="#menu">Menu</a>
          <a href="#orders">My orders</a>
        </nav>

        <div className="account">
          {user ? (
            <>
              <span>Hi, {user.name}</span>
              <button
                className="outline small"
                onClick={logout}
              >
                Logout
              </button>
            </>
          ) : (
            <a href="#account">Login / Register</a>
          )}
        </div>
      </header>

      <main>

        <section className="hero">
          <div>
            <p className="eyebrow">
              GOOD FOOD, DELIVERED
            </p>

            <h1>
              Your next meal
              <br />
              <span>is just a click away.</span>
            </h1>

            <p className="hero-copy">
              Discover local favourites and get delicious
              food delivered to your door.
            </p>

            <a className="primary link-button" href="#menu">
              Explore menu
            </a>
          </div>

          <div className="hero-art">
            <div className="plate">🍔</div>
            <div className="float-chip">
              Fresh • Fast • Tasty
            </div>
          </div>
        </section>

        {message && (
          <div className="notice" role="status">
            {message}
            <button onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        <section id="menu" className="section">

          <div className="section-heading">
            <div>
              <p className="eyebrow">MADE FOR YOU</p>
              <h2>Popular dishes</h2>
            </div>

            <span>{foods.length} items</span>
          </div>

          <div className="restaurant-pills">
            {restaurants.map((restaurant) => (
              <span key={restaurant._id}>
                {restaurant.name} · {restaurant.cuisine}
              </span>
            ))}
          </div>

          <div className="food-grid">
            {foods.map((food) => (
              <article
                className="food-card"
                key={food._id}
              >
                <div className="food-image">
                  {food.image ? (
                    <img
                      src={food.image}
                      alt={food.name}
                    />
                  ) : (
                    <span>🍽️</span>
                  )}
                </div>

                <div className="food-info">
                  <small>
                    {food.restaurant?.name ||
                      "FoodExpress kitchen"}
                  </small>

                  <h3>{food.name}</h3>

                  <p>{food.description}</p>

                  <div className="food-bottom">
                    <strong>{money(food.price)}</strong>

                    <button
                      className="add-button"
                      onClick={() => add(food)}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {!foods.length && (
            <p className="empty">
              No dishes available. Check backend API
              and demo seed data.
            </p>
          )}

        </section>

        <section className="lower-grid">

          <section className="panel">
            <p className="eyebrow">YOUR SELECTION</p>
            <h2>Shopping cart</h2>

            {!cart.length ? (
              <p className="muted">
                Your cart is empty. Add something delicious!
              </p>
            ) : (
              cart.map((item) => (
                <div className="cart-row" key={item._id}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{money(item.price)} each</small>
                  </div>

                  <div className="qty">
                    <button
                      onClick={() =>
                        changeQty(item._id, -1)
                      }
                    >
                      −
                    </button>

                    <b>{item.quantity}</b>

                    <button
                      onClick={() =>
                        changeQty(item._id, 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}

            <div className="total">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>

            <label>
              Delivery address

              <textarea
                value={address}
                onChange={(event) =>
                  setAddress(event.target.value)
                }
                placeholder="House, street, area..."
                rows="2"
              />
            </label>

            <button
              className="primary full"
              disabled={busy || !cart.length}
              onClick={placeOrder}
            >
              {busy ? "Please wait..." : "Place order"}
            </button>
          </section>

          <section id="account" className="panel">

            <p className="eyebrow">YOUR ACCOUNT</p>

            <h2>
              {user
                ? "Account"
                : mode === "login"
                ? "Welcome back"
                : "Create account"}
            </h2>

            {user ? (
              <>
                <p>
                  Signed in as <strong>{user.email}</strong>
                </p>

                <p className="muted">
                  Your orders are listed below.
                </p>
              </>
            ) : (
              <form onSubmit={authenticate}>

                <div className="tabs">
                  <button
                    type="button"
                    className={mode === "login" ? "active" : ""}
                    onClick={() => setMode("login")}
                  >
                    Login
                  </button>

                  <button
                    type="button"
                    className={mode === "register" ? "active" : ""}
                    onClick={() => setMode("register")}
                  >
                    Register
                  </button>
                </div>

                {mode === "register" && (
                  <label>
                    Full name

                    <input
                      required
                      value={form.name}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          name: event.target.value
                        })
                      }
                    />
                  </label>
                )}

                <label>
                  Email

                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        email: event.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Password

                  <input
                    required
                    minLength="8"
                    type="password"
                    value={form.password}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        password: event.target.value
                      })
                    }
                  />
                </label>

                <button
                  className="primary full"
                  disabled={busy}
                >
                  {busy
                    ? "Please wait..."
                    : mode === "login"
                    ? "Login"
                    : "Create account"}
                </button>

              </form>
            )}
          </section>

        </section>

        <section
          id="orders"
          className="section orders-section"
        >
          <p className="eyebrow">ORDER HISTORY</p>
          <h2>My orders</h2>

          {!token ? (
            <p className="muted">
              Log in to view your orders.
            </p>
          ) : !orders.length ? (
            <p className="muted">
              No orders placed yet.
            </p>
          ) : (
            orders.map((order) => (
              <article
                className="order-row"
                key={order._id}
              >
                <div>
                  <strong>
                    Order #{order._id.slice(-7)}
                  </strong>

                  <small>
                    {new Date(
                      order.createdAt
                    ).toLocaleString()}
                  </small>
                </div>

                <span className="status">
                  {(order.status || "pending").replaceAll(
                    "_",
                    " "
                  )}
                </span>

                <strong>{money(order.total)}</strong>
              </article>
            ))
          )}
        </section>

      </main>

      <footer>
        © {new Date().getFullYear()} FoodExpress ·
        Built for DevOps hands-on practice
      </footer>

    </div>
  );
}
