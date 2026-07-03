"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const money = (value) => `$${value.toLocaleString()}`;

export default function EssenceApp({ products }) {
  const pathname = usePathname();
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [filters, setFilters] = useState({ search: "", family: "all", sort: "featured" });
  const [quizFamily, setQuizFamily] = useState("");

  useEffect(() => {
    const savedCart = window.localStorage.getItem("lessence-cart");
    if (savedCart) setCart(JSON.parse(savedCart));
    loadCurrentUser();
  }, []);

  useEffect(() => {
    window.localStorage.setItem("lessence-cart", JSON.stringify(cart));
  }, [cart]);

  const routeParts = pathname.split("/").filter(Boolean);
  const active = routeParts[0] || "";
  const productId = routeParts[1];

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, entry) => {
    const product = products.find((item) => item.id === entry.id);
    return sum + (product ? product.price * entry.qty : 0);
  }, 0);

  async function loadCurrentUser() {
    try {
      const response = await fetch("/api/me");
      const data = await response.json();
      setCurrentUser(data.user);
    } catch {
      setCurrentUser(null);
    }
  }

  function addToCart(id) {
    setCart((current) => {
      const item = current.find((entry) => entry.id === id);
      if (item) return current.map((entry) => (entry.id === id ? { ...entry, qty: entry.qty + 1 } : entry));
      return [...current, { id, qty: 1 }];
    });
    setCartOpen(true);
  }

  function setQty(id, delta) {
    setCart((current) =>
      current
        .map((entry) => (entry.id === id ? { ...entry, qty: entry.qty + delta } : entry))
        .filter((entry) => entry.qty > 0),
    );
  }

  async function submitAuth(event, mode) {
    event.preventDefault();
    const form = event.currentTarget;
    const message = form.querySelector("[data-auth-message]");
    message.textContent = "Please wait...";

    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const response = await fetch(`/api/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Authentication failed.");
      setCurrentUser(data.user);
      router.refresh();
    } catch (error) {
      message.textContent = error.message;
    }
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    setCurrentUser(null);
    router.refresh();
  }

  function renderPage() {
    if (!active) return <HomePage products={products} addToCart={addToCart} />;
    if (active === "collections") {
      return <CollectionPage products={products} filters={filters} setFilters={setFilters} addToCart={addToCart} />;
    }
    if (["men", "women", "unisex"].includes(active)) {
      return (
        <CollectionPage
          products={products}
          type={active}
          filters={filters}
          setFilters={setFilters}
          addToCart={addToCart}
        />
      );
    }
    if (active === "product") return <ProductPage product={products.find((item) => item.id === productId) || products[0]} addToCart={addToCart} />;
    if (active === "quiz") return <QuizPage products={products} quizFamily={quizFamily} setQuizFamily={setQuizFamily} addToCart={addToCart} />;
    if (active === "checkout") return <CheckoutPage cart={cart} products={products} total={total} currentUser={currentUser} router={router} />;
    if (active === "account") return <AccountPage currentUser={currentUser} submitAuth={submitAuth} logout={logout} />;
    if (active === "success") return <SimplePage title="Order Confirmed" copy="Your order has been composed. A confirmation receipt and tracking details will appear here." />;
    return <SimplePage title="About The House" copy="A premium brand story page for process, sourcing, sustainability, and fragrance philosophy." />;
  }

  return (
    <>
      <header className="site-header" id="top">
        <nav className="nav-shell" aria-label="Primary navigation">
          <button className="menu-toggle" type="button" aria-label="Open menu">
            Menu
          </button>
          <div className="nav-links">
            <Link href="/collections">Collections</Link>
            <Link href="/men">Men</Link>
            <Link href="/women">Women</Link>
            <Link href="/unisex">Unisex</Link>
          </div>
          <Link className="brand" href="/">
            L&apos;ESSENCE
          </Link>
          <div className="nav-actions">
            <Link href="/quiz">Scent Quiz</Link>
            <Link href="/account">{currentUser ? "My Account" : "Account"}</Link>
            <button className="icon-button" type="button" onClick={() => setCartOpen(true)} aria-label="Open cart">
              Cart <span>{cartCount}</span>
            </button>
          </div>
        </nav>
      </header>

      <main id="app" tabIndex="-1">
        {renderPage()}
      </main>

      <CartDrawer
        cart={cart}
        products={products}
        total={total}
        open={cartOpen}
        close={() => setCartOpen(false)}
        setQty={setQty}
      />
    </>
  );
}

function HomePage({ products, addToCart }) {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Established 1924</p>
          <h1 className="hero-title">Invisible Art</h1>
          <p className="hero-copy">
            Fine fragrance composed as atmosphere: precise raw materials, restrained design, and a curated designer-bottle
            edit for a refined ecommerce prototype.
          </p>
          <div className="hero-actions">
            <Link className="button button-light" href="/collections">
              Explore Collection
            </Link>
            <Link className="button button-ghost" href="/quiz">
              Discover Bespoke
            </Link>
          </div>
        </div>
        <figure className="hero-media">
          <img src="/assets/hero-perfume.png" alt="Luxury perfume bottle on a refined studio set" />
        </figure>
      </section>

      <section className="section section-dark">
        <div className="section-head">
          <div>
            <p className="eyebrow">New arrivals</p>
            <h2 className="section-title">The Seasonal Edit</h2>
          </div>
          <Link className="section-link" href="/collections">
            View all collections
          </Link>
        </div>
        <div className="edit-grid">
          <article className="feature-card">
            <img className="feature-product" src={products[0].image} alt={`${products[0].name} perfume bottle`} />
            <div className="feature-meta">
              <p className="eyebrow">Designer edit</p>
              <h3>{products[0].name}</h3>
              <Link className="button button-light" href={`/product/${products[0].id}`}>
                Discover
              </Link>
            </div>
          </article>
          <div className="tile-stack">
            <article className="tile">
              <h3>White Florals</h3>
              <p>Petals, polished musk, and a softer kind of presence.</p>
            </article>
            <article className="tile">
              <h3>Discovery Sets</h3>
              <p>Curated flights for finding your signature without the rush.</p>
            </article>
          </div>
        </div>
      </section>

      <StorySection />

      <section className="section section-dark">
        <div className="section-head">
          <div>
            <p className="eyebrow">Shop by mood</p>
            <h2 className="section-title">Fragrance Houses</h2>
          </div>
        </div>
        <div className="product-grid">
          {products.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} addToCart={addToCart} />
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}

function StorySection() {
  return (
    <section className="section section-paper">
      <div className="story-grid">
        <div className="story-copy">
          <p className="eyebrow">A century of scent</p>
          <h2 className="section-title">The Heritage of Precision</h2>
          <p>
            Founded around the ritual of careful formulation, L&apos;Essence treats fragrance as architecture: top notes
            for light, heart notes for memory, and base notes for permanence.
          </p>
          <div className="numbered-list">
            <div>
              <span>01</span>
              <p>
                <strong>Sustainable sourcing.</strong>
                <br />
                Botanicals and resins selected for clarity, traceability, and depth.
              </p>
            </div>
            <div>
              <span>02</span>
              <p>
                <strong>Artisanal distillation.</strong>
                <br />
                Small-batch accords refined until each trail feels balanced on skin.
              </p>
            </div>
            <div>
              <span>03</span>
              <p>
                <strong>Modern wearability.</strong>
                <br />
                Compositions made for daily ritual, occasion dressing, and gifting.
              </p>
            </div>
          </div>
        </div>
        <div className="story-visual" aria-label="Perfume laboratory inspired visual">
          <div className="lab-frame">
            <span className="vial"></span>
            <span className="vial"></span>
            <span className="vial"></span>
            <span className="vial"></span>
          </div>
        </div>
      </div>
    </section>
  );
}

function CollectionPage({ products, type = "all", filters, setFilters, addToCart }) {
  const title =
    type === "men" ? "Men's Fragrance" : type === "women" ? "Women's Fragrance" : type === "unisex" ? "Unisex Fragrance" : "All Fragrances";
  const intro =
    type === "all"
      ? "Browse the complete fragrance wardrobe by family, occasion, concentration, and mood."
      : `A focused edit of ${title.toLowerCase()} composed with the same restrained house language.`;

  const filteredProducts = useMemo(() => {
    let matches = products.filter((product) => {
      const categoryMatch = type === "all" || product.category === type;
      const familyMatch = filters.family === "all" || product.family === filters.family;
      const searchMatch = `${product.name} ${product.family} ${product.notes.join(" ")}`
        .toLowerCase()
        .includes(filters.search.toLowerCase());
      return categoryMatch && familyMatch && searchMatch;
    });

    if (filters.sort === "price-low") matches = [...matches].sort((a, b) => a.price - b.price);
    if (filters.sort === "price-high") matches = [...matches].sort((a, b) => b.price - a.price);
    return matches;
  }, [products, type, filters]);

  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Collection</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-intro">{intro}</p>
      </section>
      <section className="section section-dark">
        <div className="collection-layout">
          <aside className="filter-panel">
            <div className="field">
              <label htmlFor="search">Search</label>
              <input id="search" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Noir, rose, amber" />
            </div>
            <div className="field">
              <label htmlFor="family">Scent family</label>
              <select id="family" value={filters.family} onChange={(event) => setFilters({ ...filters, family: event.target.value })}>
                <option value="all">All families</option>
                <option value="woody">Woody</option>
                <option value="floral">Floral</option>
                <option value="amber">Amber</option>
                <option value="fresh">Fresh</option>
                <option value="citrus">Citrus</option>
                <option value="musk">Musk</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="sort">Sort</label>
              <select id="sort" value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })}>
                <option value="featured">Featured</option>
                <option value="price-low">Price low to high</option>
                <option value="price-high">Price high to low</option>
              </select>
            </div>
            <Link className="button button-light full" href="/quiz">
              Find my scent
            </Link>
          </aside>
          <div>
            <div className="product-grid">
              {filteredProducts.length ? (
                filteredProducts.map((product) => <ProductCard key={product.id} product={product} addToCart={addToCart} />)
              ) : (
                <p className="muted">No fragrances match this edit yet.</p>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

function ProductCard({ product, addToCart }) {
  return (
    <article className="product-card">
      <Link href={`/product/${product.id}`} className="product-art" aria-label={`View ${product.name}`}>
        <img src={product.image} alt={`${product.name} perfume bottle`} loading="lazy" />
      </Link>
      <div className="product-body">
        <p className="eyebrow">
          {product.family} / {product.category}
        </p>
        <h3>{product.name}</h3>
        <div className="product-meta">
          <span>{product.concentration}</span>
          <strong>{money(product.price)}</strong>
        </div>
        <div className="product-actions">
          <Link className="button button-ghost" href={`/product/${product.id}`}>
            Details
          </Link>
          <button className="button button-light" type="button" onClick={() => addToCart(product.id)}>
            Add
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductPage({ product, addToCart }) {
  return (
    <>
      <section className="section section-dark">
        <div className="detail-grid">
          <div className="detail-image">
            <img src={product.image} alt={`${product.name} perfume bottle`} />
          </div>
          <div className="detail-copy">
            <p className="eyebrow">
              {product.category} / {product.family}
            </p>
            <h1>{product.name}</h1>
            <p className="price">{money(product.price)}</p>
            <p className="page-intro">{product.story}</p>
            <div className="notes">
              {["Top", "Heart", "Base"].map((label, index) => (
                <div className="note-card" key={label}>
                  <p className="eyebrow">{label}</p>
                  <strong>{product.notes[index]}</strong>
                </div>
              ))}
            </div>
            <div className="numbered-list">
              <div>
                <span>01</span>
                <p>
                  <strong>Concentration.</strong>
                  <br />
                  {product.concentration}, {product.size}
                </p>
              </div>
              <div>
                <span>02</span>
                <p>
                  <strong>Longevity.</strong>
                  <br />
                  Six to eight hours with a controlled, elegant projection.
                </p>
              </div>
              <div>
                <span>03</span>
                <p>
                  <strong>Occasion.</strong>
                  <br />
                  Best for {product.mood.toLowerCase()} wear and refined gifting.
                </p>
              </div>
            </div>
            <div className="button-row">
              <button className="button button-light" type="button" onClick={() => addToCart(product.id)}>
                Add to cart
              </button>
              <Link className="button button-ghost" href="/checkout">
                Buy now
              </Link>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

function QuizPage({ products, quizFamily, setQuizFamily, addToCart }) {
  const matches = quizFamily ? products.filter((product) => product.family === quizFamily).slice(0, 3) : [];
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Scent discovery</p>
        <h1 className="page-title">Find Your Signature</h1>
        <p className="page-intro">Choose the mood closest to what you want the fragrance to say.</p>
      </section>
      <section className="section section-dark">
        <div className="quiz-options">
          <button type="button" onClick={() => setQuizFamily("woody")}>
            <p className="eyebrow">Grounded</p>
            <h3>Woods, spice, smoke</h3>
          </button>
          <button type="button" onClick={() => setQuizFamily("floral")}>
            <p className="eyebrow">Radiant</p>
            <h3>Flowers, powder, skin</h3>
          </button>
          <button type="button" onClick={() => setQuizFamily("fresh")}>
            <p className="eyebrow">Clear</p>
            <h3>Citrus, leaves, air</h3>
          </button>
        </div>
        <div className="product-grid" style={{ marginTop: 28 }}>
          {matches.map((product) => (
            <ProductCard key={product.id} product={product} addToCart={addToCart} />
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}

function CheckoutPage({ cart, products, total, currentUser, router }) {
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Secure checkout</p>
        <h1 className="page-title">Payment Ritual</h1>
        <p className="page-intro">
          {currentUser
            ? `Signed in as ${currentUser.name}. Your checkout details can now be connected to saved addresses and order history.`
            : "Sign in from the Account page to connect checkout with saved addresses and order history."}
        </p>
      </section>
      <section className="section section-dark">
        <div className="checkout-grid">
          <form className="panel">
            <p className="eyebrow">Contact and shipping</p>
            <div className="form-grid">
              <div className="field">
                <label>Name</label>
                <input required placeholder="Full name" />
              </div>
              <div className="field">
                <label>Email</label>
                <input required type="email" placeholder="you@example.com" />
              </div>
              <div className="field wide">
                <label>Address</label>
                <input required placeholder="Street address" />
              </div>
              <div className="field">
                <label>City</label>
                <input required placeholder="City" />
              </div>
              <div className="field">
                <label>Postal code</label>
                <input required placeholder="PIN / ZIP" />
              </div>
            </div>
            <p className="eyebrow">Payment method</p>
            <div className="payment-methods">
              <button className="method active" type="button">Card</button>
              <button className="method" type="button">UPI</button>
              <button className="method" type="button">Wallet</button>
              <button className="method" type="button">COD</button>
            </div>
            <div className="form-grid">
              <div className="field wide">
                <label>Card number or UPI ID</label>
                <input placeholder="4242 4242 4242 4242" />
              </div>
              <div className="field">
                <label>Expiry</label>
                <input placeholder="MM / YY" />
              </div>
              <div className="field">
                <label>Security</label>
                <input placeholder="CVV" />
              </div>
            </div>
            <button className="button button-light full" type="button" onClick={() => router.push("/success")}>
              {total ? `Pay ${money(total)}` : "Review payment"}
            </button>
          </form>
          <aside className="panel">
            <p className="eyebrow">Order summary</p>
            <div className="cart-items">
              {cart.length ? (
                cart.map((entry) => {
                  const product = products.find((item) => item.id === entry.id);
                  return (
                    <div className="cart-row" key={entry.id}>
                      <span>
                        {product.name} x {entry.qty}
                      </span>
                      <strong>{money(product.price * entry.qty)}</strong>
                    </div>
                  );
                })
              ) : (
                <p className="muted">Add a fragrance to see the order summary.</p>
              )}
            </div>
            <div className="cart-total"><span>Subtotal</span><strong>{money(total)}</strong></div>
            <div className="cart-total"><span>Delivery</span><strong>{total ? "Complimentary" : "$0"}</strong></div>
            <div className="cart-total"><span>Total</span><strong>{money(total)}</strong></div>
          </aside>
        </div>
      </section>
      <Footer />
    </>
  );
}

function AccountPage({ currentUser, submitAuth, logout }) {
  if (currentUser) {
    return (
      <>
        <section className="page-hero">
          <p className="eyebrow">Private account</p>
          <h1 className="page-title">Welcome, {currentUser.name}</h1>
          <p className="page-intro">Your fragrance wardrobe, orders, wishlist, and saved addresses will live here.</p>
        </section>
        <section className="section section-dark">
          <div className="account-grid">
            <article className="panel">
              <p className="eyebrow">Profile</p>
              <h2 className="account-title">{currentUser.name}</h2>
              <p className="muted">{currentUser.email}</p>
              <button className="button button-light" type="button" onClick={logout}>
                Logout
              </button>
            </article>
            <article className="panel">
              <p className="eyebrow">Next build step</p>
              <div className="numbered-list">
                <div><span>01</span><p><strong>Orders.</strong><br />Connect completed checkout orders to this account.</p></div>
                <div><span>02</span><p><strong>Wishlist.</strong><br />Save favourite designer bottles and discovery sets.</p></div>
                <div><span>03</span><p><strong>Addresses.</strong><br />Store shipping details for faster payment.</p></div>
              </div>
            </article>
          </div>
        </section>
        <Footer />
      </>
    );
  }

  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Private account</p>
        <h1 className="page-title">Enter The House</h1>
        <p className="page-intro">Create an account or sign in to prepare saved addresses, wishlists, and future order history.</p>
      </section>
      <section className="section section-dark">
        <div className="account-grid">
          <form className="panel auth-form" onSubmit={(event) => submitAuth(event, "register")}>
            <p className="eyebrow">Create account</p>
            <div className="field"><label>Name</label><input name="name" autoComplete="name" required placeholder="Full name" /></div>
            <div className="field"><label>Email</label><input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></div>
            <div className="field"><label>Password</label><input name="password" type="password" autoComplete="new-password" required placeholder="Minimum 8 characters" /></div>
            <button className="button button-light full" type="submit">Create Account</button>
            <p className="form-message" data-auth-message></p>
          </form>
          <form className="panel auth-form" onSubmit={(event) => submitAuth(event, "login")}>
            <p className="eyebrow">Sign in</p>
            <div className="field"><label>Email</label><input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></div>
            <div className="field"><label>Password</label><input name="password" type="password" autoComplete="current-password" required placeholder="Your password" /></div>
            <button className="button button-ghost full" type="submit">Login</button>
            <p className="form-message" data-auth-message></p>
          </form>
        </div>
      </section>
      <Footer />
    </>
  );
}

function SimplePage({ title, copy }) {
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">L&apos;Essence</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-intro">{copy}</p>
        <div className="hero-actions">
          <Link className="button button-light" href="/collections">
            Return to collection
          </Link>
        </div>
      </section>
      <Footer />
    </>
  );
}

function CartDrawer({ cart, products, total, open, close, setQty }) {
  return (
    <aside className={`cart-drawer ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="Shopping cart">
        <div className="drawer-head">
          <p className="eyebrow">Order edit</p>
          <button className="icon-button" type="button" onClick={close} aria-label="Close cart">
            Close
          </button>
        </div>
        <div className="cart-items">
          {cart.length ? (
            cart.map((entry) => {
              const product = products.find((item) => item.id === entry.id);
              return (
                <div className="cart-row" key={entry.id}>
                  <div>
                    <strong>{product.name}</strong>
                    <p className="muted">{product.size} / {product.concentration}</p>
                    <div className="qty">
                      <button type="button" onClick={() => setQty(product.id, -1)}>-</button>
                      <span>{entry.qty}</span>
                      <button type="button" onClick={() => setQty(product.id, 1)}>+</button>
                    </div>
                  </div>
                  <strong>{money(product.price * entry.qty)}</strong>
                </div>
              );
            })
          ) : (
            <p className="muted">Your cart is ready for its first signature scent.</p>
          )}
        </div>
        <div className="cart-total">
          <span>Subtotal</span>
          <strong>{money(total)}</strong>
        </div>
        <Link className="button button-light full" href="/checkout" onClick={close}>
          Checkout
        </Link>
      </div>
    </aside>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="newsletter">
        <p className="eyebrow">Join the house</p>
        <h2>Receive private edits and seasonal releases.</h2>
        <form>
          <input aria-label="Email address" placeholder="Email address" type="email" />
          <button className="button button-ghost" type="submit">Submit</button>
        </form>
      </div>
      <div className="footer-links">
        <Link href="/about">About</Link>
        <Link href="/collections">Fragrances</Link>
        <Link href="/quiz">Scent Quiz</Link>
        <Link href="/checkout">Payment</Link>
        <Link href="/account">Account</Link>
      </div>
    </footer>
  );
}
