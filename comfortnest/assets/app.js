/* ============================================================
   ComfortNest — shared app logic (saari pages)
   Cart localStorage me persist hota hai (key: cn_cart).
   Orders is device par bhi save hote hain (key: cn_orders)
   taake Track page day 1 se kaam kare.
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- WhatsApp helpers ---------------- */
  function waLink(text) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }
  function waAskPrice(p) {
    return waLink("Assalam-o-Alaikum! I want to ask the price of: " + p.name +
      " (" + cnCategoryName(p.category) + ") — ComfortNest");
  }

  /* ---------------- Cart ---------------- */
  const CART_KEY = "cn_cart";
  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function setCart(c) {
    localStorage.setItem(CART_KEY, JSON.stringify(c));
    updateCartBadge();
  }
  function cartCount() { return getCart().reduce((s, i) => s + i.qty, 0); }
  function updateCartBadge() {
    document.querySelectorAll(".cart-count").forEach(el => {
      const n = cartCount();
      el.textContent = n;
      el.style.display = n > 0 ? "inline-flex" : "none";
    });
  }
  function addToCart(id, size, qty) {
    const cart = getCart();
    const found = cart.find(i => i.id === id && i.size === size);
    if (found) found.qty += qty; else cart.push({ id: id, size: size, qty: qty });
    setCart(cart);
  }

  /* ---------------- Toast ---------------- */
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------------- Product card ---------------- */
  function placeholderHTML(p, extraClass) {
    if (p.image) {
      return '<div class="ph ' + (extraClass || "") + '">' +
        (p.badge ? '<span class="badge' + (p.badge === "NEW" ? " new" : "") + '">' + p.badge + "</span>" : "") +
        '<span class="badge demo-badge">DEMO PHOTO</span>' +
        '<img src="' + p.image + '" alt="' + p.name + '" loading="lazy"></div>';
    }
    return '<div class="ph tone-' + (p.tone || 1) + " " + (extraClass || "") + '">' +
      (p.badge ? '<span class="badge' + (p.badge === "NEW" ? " new" : "") + '">' + p.badge + "</span>" : "") +
      '<div class="ph-name">' + p.name + '</div><div class="ph-cat">' + cnCategoryName(p.category) + "</div></div>";
  }
  function cardHTML(p) {
    return '<article class="card">' +
      '<a href="product.html?id=' + p.id + '">' + placeholderHTML(p) + "</a>" +
      '<div class="card-body">' +
        '<div class="cat-name">' + cnCategoryName(p.category) + "</div>" +
        '<h3><a href="product.html?id=' + p.id + '">' + p.name + "</a></h3>" +
        cnPriceHTML(p) +
        '<div class="card-actions">' +
          '<a class="btn btn-rose" href="product.html?id=' + p.id + '">View</a>' +
          '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waAskPrice(p) + '">WhatsApp</a>' +
        "</div>" +
      "</div></article>";
  }
  function renderGrid(el, list) {
    if (!el) return;
    el.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : '<div class="empty-note" style="grid-column:1/-1">No products found. Try another search or category.</div>';
  }

  /* ---------------- Header/footer shared bits ---------------- */
  function initChrome() {
    updateCartBadge();
    document.querySelectorAll(".wa-float").forEach(a => {
      a.href = waLink("Assalam-o-Alaikum! I have a question about ComfortNest products.");
    });
    document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
  }

  /* ---------------- Home page ---------------- */
  function initHome() {
    const catGrid = document.getElementById("home-cats");
    if (catGrid) {
      const icons = { "bra-sets": "🎀", "night-dress": "🌙", "thermal-suit": "❄️", "boxers-mens": "🩳", "camisole-sports": "💗", "shapewear": "✨" };
      catGrid.innerHTML = CATEGORIES.map(c => {
        const n = PRODUCTS.filter(p => p.category === c.id).length;
        return '<a class="cat-tile" href="products.html?cat=' + c.id + '">' +
          '<div class="ct-ico">' + (icons[c.id] || "🛍️") + "</div>" +
          "<h3>" + c.name + "</h3><p>" + c.tagline + "</p>" +
          '<div class="ct-count">' + n + " items</div></a>";
      }).join("");
    }
    renderGrid(document.getElementById("home-new"),
      PRODUCTS.filter(p => p.badge === "NEW").concat(PRODUCTS.filter(p => p.badge !== "NEW")).slice(0, 4));
    renderGrid(document.getElementById("home-best"),
      PRODUCTS.filter(p => p.badge === "BEST SELLER"));
  }

  /* ---------------- Products page ---------------- */
  function initProducts() {
    const grid = document.getElementById("products-grid");
    if (!grid) return;
    const chipsEl = document.getElementById("cat-chips");
    const searchEl = document.getElementById("product-search");
    const params = new URLSearchParams(location.search);
    let activeCat = params.get("cat") || "all";
    let query = "";

    chipsEl.innerHTML =
      '<button class="chip" data-cat="all">All Products</button>' +
      CATEGORIES.map(c => '<button class="chip" data-cat="' + c.id + '">' + c.name + "</button>").join("");

    function apply() {
      chipsEl.querySelectorAll(".chip").forEach(ch =>
        ch.classList.toggle("active", ch.dataset.cat === activeCat));
      let list = PRODUCTS.slice();
      if (activeCat !== "all") list = list.filter(p => p.category === activeCat);
      if (query) {
        const q = query.toLowerCase();
        list = list.filter(p => (p.name + " " + cnCategoryName(p.category)).toLowerCase().includes(q));
      }
      renderGrid(grid, list);
    }
    chipsEl.addEventListener("click", e => {
      const b = e.target.closest(".chip");
      if (b) { activeCat = b.dataset.cat; apply(); }
    });
    if (searchEl) searchEl.addEventListener("input", () => { query = searchEl.value.trim(); apply(); });
    apply();
  }

  /* ---------------- Product detail page ---------------- */
  function initProduct() {
    const root = document.getElementById("product-detail");
    if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = cnProductById(id) || PRODUCTS[0];
    document.title = p.name + " — ComfortNest";
    let size = p.sizes[0];
    let qty = 1;

    root.innerHTML =
      "<div>" + placeholderHTML(p) + "</div>" +
      "<div>" +
        '<div class="cat-name">' + cnCategoryName(p.category) + "</div>" +
        "<h1>" + p.name + "</h1>" +
        '<div style="margin-top:.4rem">' + cnPriceHTML(p) + "</div>" +
        '<p class="desc">' + p.desc + "</p>" +
        '<div class="opt-label">Select Size</div>' +
        '<div class="size-row" id="pd-sizes">' +
          p.sizes.map((s, i) => '<button class="size-btn' + (i === 0 ? " active" : "") + '" data-size="' + s + '">' + s + "</button>").join("") +
        "</div>" +
        '<div class="opt-label">Quantity</div>' +
        '<div class="qty-row"><button class="qty-btn" id="pd-minus">−</button>' +
          '<span class="qty-val" id="pd-qty">1</span>' +
          '<button class="qty-btn" id="pd-plus">+</button></div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-rose" id="pd-add">Add to Cart</button>' +
          '<a class="btn btn-wa" id="pd-wa" target="_blank" rel="noopener" href="#">Order on WhatsApp</a>' +
        "</div>" +
        '<div class="note-box">💳 <b>Advance payment:</b> We confirm your size &amp; order on WhatsApp first, ' +
          "then you send the advance and we dispatch your parcel. Delivery all over Pakistan.</div>" +
      "</div>";

    function syncWA() {
      document.getElementById("pd-wa").href = waLink(
        "Assalam-o-Alaikum! I want to order from ComfortNest:\n• " + p.name +
        "\n• Size: " + size + "\n• Quantity: " + qty + "\nPlease confirm the price and details.");
    }
    syncWA();
    root.querySelector("#pd-sizes").addEventListener("click", e => {
      const b = e.target.closest(".size-btn"); if (!b) return;
      root.querySelectorAll(".size-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active"); size = b.dataset.size; syncWA();
    });
    root.querySelector("#pd-plus").addEventListener("click", () => {
      qty = Math.min(20, qty + 1); root.querySelector("#pd-qty").textContent = qty; syncWA();
    });
    root.querySelector("#pd-minus").addEventListener("click", () => {
      qty = Math.max(1, qty - 1); root.querySelector("#pd-qty").textContent = qty; syncWA();
    });
    root.querySelector("#pd-add").addEventListener("click", () => {
      addToCart(p.id, size, qty);
      toast("Added to cart: " + p.name + " (" + size + ") × " + qty);
    });

    renderGrid(document.getElementById("related-grid"),
      PRODUCTS.filter(x => x.category === p.category && x.id !== p.id)
        .concat(PRODUCTS.filter(x => x.category !== p.category)).slice(0, 4));
  }

  /* ---------------- Cart page ---------------- */
  function cartLineTotal(i) {
    const p = cnProductById(i.id);
    return p && p.price ? p.price * i.qty : null; // null = price on WhatsApp
  }
  function initCart() {
    const tbody = document.getElementById("cart-rows");
    if (!tbody) return;
    const emptyEl = document.getElementById("cart-empty");
    const wrapEl = document.getElementById("cart-wrap");
    const sumEl = document.getElementById("cart-summary");

    function render() {
      const cart = getCart();
      if (!cart.length) {
        wrapEl.style.display = "none"; emptyEl.style.display = "block"; return;
      }
      emptyEl.style.display = "none"; wrapEl.style.display = "block";
      tbody.innerHTML = cart.map((i, idx) => {
        const p = cnProductById(i.id); if (!p) return "";
        const lt = cartLineTotal(i);
        return "<tr>" +
          '<td><span class="mini-ph tone-' + (p.tone || 1) + '">' + p.name.split(" ").slice(0, 2).join(" ") + "</span></td>" +
          "<td><b>" + p.name + "</b><br><small>Size: " + i.size + " • " + cnCategoryName(p.category) + "</small></td>" +
          "<td>" + (p.price ? "Rs " + Number(p.price).toLocaleString("en-PK") : "On WhatsApp") + "</td>" +
          '<td><div class="qty-row"><button class="qty-btn" data-act="dec" data-idx="' + idx + '">−</button>' +
            '<span class="qty-val">' + i.qty + '</span>' +
            '<button class="qty-btn" data-act="inc" data-idx="' + idx + '">+</button></div></td>' +
          "<td>" + (lt ? "Rs " + lt.toLocaleString("en-PK") : "—") + "</td>" +
          '<td><button class="remove-btn" data-act="rm" data-idx="' + idx + '">Remove</button></td></tr>';
      }).join("");

      const priced = cart.map(cartLineTotal);
      const allPriced = priced.every(v => v !== null);
      const subtotal = priced.reduce((s, v) => s + (v || 0), 0);
      sumEl.innerHTML =
        '<div class="row"><span>Items</span><span>' + cartCount() + "</span></div>" +
        (allPriced
          ? '<div class="row total"><span>Total</span><span>Rs ' + subtotal.toLocaleString("en-PK") + "</span></div>"
          : '<div class="row total"><span>Total</span><span>Confirmed on WhatsApp</span></div>' +
            '<p style="font-size:.85rem;color:var(--muted);margin-top:.4rem">Prices are confirmed on WhatsApp before payment — no hidden charges.</p>');
    }
    tbody.addEventListener("click", e => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const cart = getCart(); const idx = Number(b.dataset.idx);
      if (b.dataset.act === "inc") cart[idx].qty = Math.min(20, cart[idx].qty + 1);
      if (b.dataset.act === "dec") cart[idx].qty = Math.max(1, cart[idx].qty - 1);
      if (b.dataset.act === "rm") cart.splice(idx, 1);
      setCart(cart); render();
    });
    const clearBtn = document.getElementById("cart-clear");
    if (clearBtn) clearBtn.addEventListener("click", () => { setCart([]); render(); toast("Cart cleared"); });
    render();
  }

  /* ---------------- Orders (local record for tracking) ---------------- */
  const ORDERS_KEY = "cn_orders";
  function saveLocalOrder(order) {
    let all = [];
    try { all = JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) {}
    all.push(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
  }
  function findLocalOrder(id) {
    let all = [];
    try { all = JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) {}
    return all.find(o => o.order_id === id) || null;
  }

  /* ---------------- Checkout page ---------------- */
  function initCheckout() {
    const form = document.getElementById("checkout-form");
    if (!form) return;
    const sumEl = document.getElementById("checkout-summary");
    const cart = getCart();

    if (!cart.length) {
      sumEl.innerHTML = '<div class="empty-note">Your cart is empty. <a href="products.html">Browse products</a> first.</div>';
      form.style.display = "none";
      return;
    }
    sumEl.innerHTML = cart.map(i => {
      const p = cnProductById(i.id); if (!p) return "";
      return '<div class="row"><span>' + p.name + " (" + i.size + ") × " + i.qty + "</span><span>" +
        (p.price ? "Rs " + (p.price * i.qty).toLocaleString("en-PK") : "On WhatsApp") + "</span></div>";
    }).join("") +
      '<div class="row total"><span>Payment</span><span>Advance (confirmed on WhatsApp)</span></div>';

    let reviewData = null;
    form.addEventListener("submit", e => {
      e.preventDefault();
      const F = n => form.querySelector('[name="' + n + '"]');
      const data = {
        name: F("name").value.trim(),
        phone: F("phone").value.trim(),
        city: F("city").value.trim(),
        address: F("address").value.trim(),
        note: F("note").value.trim()
      };
      let ok = true;
      form.querySelectorAll(".field-err").forEach(el => (el.style.display = "none"));
      function bad(field, errId) {
        const el = document.getElementById(errId);
        if (el) el.style.display = "block";
        ok = false;
      }
      if (data.name.length < 3) bad("name", "err-name");
      if (!/^(\+?92|0)?3\d{9}$/.test(data.phone.replace(/[\s-]/g, ""))) bad("phone", "err-phone");
      if (data.city.length < 2) bad("city", "err-city");
      if (data.address.length < 8) bad("address", "err-address");
      if (!ok) { toast("Please fix the highlighted fields"); return; }

      reviewData = data;
      const rv = document.getElementById("order-review");
      rv.style.display = "block";
      document.getElementById("review-body").innerHTML =
        "<p><b>Name:</b> " + data.name + "</p>" +
        "<p><b>Phone:</b> " + data.phone + "</p>" +
        "<p><b>City:</b> " + data.city + "</p>" +
        "<p><b>Address:</b> " + data.address + "</p>" +
        (data.note ? "<p><b>Note:</b> " + data.note + "</p>" : "") +
        "<p style='margin-top:.5rem'><b>Items:</b></p>" +
        cart.map(i => {
          const p = cnProductById(i.id);
          return "<p>• " + (p ? p.name : i.id) + " — Size " + i.size + " × " + i.qty + "</p>";
        }).join("");
      rv.scrollIntoView({ behavior: "smooth" });
    });

    const placeBtn = document.getElementById("place-order-btn");
    placeBtn.addEventListener("click", async () => {
      if (!reviewData) return;
      placeBtn.disabled = true; placeBtn.textContent = "Placing order…";
      const orderId = "CN-" + Date.now().toString(36).toUpperCase();
      const items = getCart().map(i => {
        const p = cnProductById(i.id);
        return { id: i.id, name: p ? p.name : i.id, size: i.size, qty: i.qty, price: p && p.price ? p.price : null };
      });
      const order = {
        order_id: orderId, date: new Date().toISOString(),
        name: reviewData.name, phone: reviewData.phone, city: reviewData.city,
        address: reviewData.address, note: reviewData.note,
        items: items, status: "Pending"
      };
      saveLocalOrder(order);

      if (ORDER_BACKEND_URL) {
        // IGBT House pattern: POST JSON to Apps Script (no-cors), backend emails + sheet row.
        try {
          await fetch(ORDER_BACKEND_URL, {
            method: "POST", mode: "no-cors",
            headers: { "Content-Type": "text/plain" },
            body: JSON.stringify(order)
          });
        } catch (err) { /* order is saved locally; WhatsApp fallback below still offered */ }
        setCart([]);
        showSuccess(order, false);
      } else {
        // Day-1 mode: order goes to the shop WhatsApp.
        const lines = items.map(i => "• " + i.name + " — Size " + i.size + " × " + i.qty).join("\n");
        const msg = "Assalam-o-Alaikum! New order from ComfortNest website\n" +
          "Order ID: " + orderId + "\nName: " + order.name + "\nPhone: " + order.phone +
          "\nCity: " + order.city + "\nAddress: " + order.address +
          (order.note ? "\nNote: " + order.note : "") + "\nItems:\n" + lines +
          "\nPlease confirm my order and advance payment details.";
        setCart([]);
        showSuccess(order, true, waLink(msg));
      }
    });

    function showSuccess(order, viaWhatsApp, waUrl) {
      document.getElementById("checkout-main").style.display = "none";
      const s = document.getElementById("order-success");
      s.style.display = "block";
      document.getElementById("success-order-id").textContent = order.order_id;
      const waBtn = document.getElementById("success-wa-btn");
      if (viaWhatsApp) {
        waBtn.href = waUrl; waBtn.style.display = "inline-block";
        document.getElementById("success-text").textContent =
          "Your order is noted. Tap the button below to send it to us on WhatsApp — we will confirm your size, price and advance payment there.";
      } else {
        waBtn.style.display = "none";
        document.getElementById("success-text").textContent =
          "Thank you! Your order has been received. We will contact you on WhatsApp/phone to confirm your size and advance payment.";
      }
      document.getElementById("success-track-link").href = "track.html?id=" + order.order_id;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  /* ---------------- Track page ---------------- */
  function initTrack() {
    const form = document.getElementById("track-form");
    if (!form) return;
    const result = document.getElementById("track-result");
    const params = new URLSearchParams(location.search);
    if (params.get("id")) { form.order_id.value = params.get("id"); lookup(params.get("id")); }

    form.addEventListener("submit", e => { e.preventDefault(); lookup(form.order_id.value.trim().toUpperCase()); });

    function statusHTML(o, sourceNote) {
      return '<h3 style="color:var(--rose-dark)">Order ' + o.order_id + "</h3>" +
        '<p style="margin:.5rem 0">Status: <span class="track-status' + (o.status === "Delivered" ? " done" : "") + '">' + o.status + "</span></p>" +
        "<p><b>Name:</b> " + o.name + " • <b>City:</b> " + o.city + "</p>" +
        "<p style='margin-top:.4rem'><b>Items:</b></p>" +
        o.items.map(i => "<p>• " + i.name + " — Size " + i.size + " × " + i.qty + "</p>").join("") +
        (sourceNote ? '<p style="color:var(--muted);font-size:.83rem;margin-top:.6rem">' + sourceNote + "</p>" : "");
    }

    async function lookup(id) {
      if (!id) return;
      if (ORDER_BACKEND_URL) {
        try {
          const res = await fetch(ORDER_BACKEND_URL + "?order_id=" + encodeURIComponent(id));
          const data = await res.json();
          if (data && data.found) { result.innerHTML = statusHTML(data.order, ""); result.style.display = "block"; return; }
        } catch (err) { /* fall through to local record */ }
      }
      const local = findLocalOrder(id);
      if (local) {
        result.innerHTML = statusHTML(local,
          "Showing the record saved on this device. For the latest status, message us on WhatsApp with your Order ID.");
      } else {
        result.innerHTML = '<p style="color:#c0392b"><b>Order not found.</b> Please check the Order ID — or message us on WhatsApp and we will check for you.</p>';
      }
      result.style.display = "block";
    }
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initChrome(); initHome(); initProducts(); initProduct(); initCart(); initCheckout(); initTrack();
  });
})();
