(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const STORAGE = {
    products: "mateoo_pos_products_v2",
    orders: "mateoo_pos_orders_v2"
  };

  // สินค้าเริ่มต้น
  const defaultProducts = [
    {
      id: 1,
      name: "Gaming CPU",
      price: 4590,
      stock: 10,
      image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 2,
      name: "RTX Graphics Card",
      price: 12900,
      stock: 5,
      image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 3,
      name: "RAM DDR5 16GB",
      price: 1890,
      stock: 20,
      image: "https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 4,
      name: "SSD NVMe 1TB",
      price: 2490,
      stock: 12,
      image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 5,
      name: "Gaming Keyboard",
      price: 990,
      stock: 15,
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 6,
      name: "Gaming Mouse",
      price: 590,
      stock: 18,
      image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80"
    }
  ];

  // โหลดข้อมูล
  function loadData(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (error) {
      console.error("โหลดข้อมูลผิดพลาด:", error);
      return fallback;
    }
  }

  let products = loadData(STORAGE.products, defaultProducts);
  let orders = loadData(STORAGE.orders, []);
  let cart = [];

  // ฟังก์ชันแสดงราคา
  function money(value) {
    return "฿" + Number(value).toLocaleString("th-TH");
  }

  // ป้องกันข้อความ HTML แทรกในหน้าเว็บ
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  // บันทึกข้อมูล
  function saveData() {
    try {
      localStorage.setItem(
        STORAGE.products,
        JSON.stringify(products)
      );

      localStorage.setItem(
        STORAGE.orders,
        JSON.stringify(orders)
      );
    } catch (error) {
      alert("ไม่สามารถบันทึกข้อมูลได้");
      console.error(error);
    }

    render();
  }

  // แสดงสินค้า
  function renderProducts() {
    const grid = $("productGrid");
    if (!grid) return;

    grid.innerHTML = products.map(product => `
      <article class="card">

        <img
          src="${escapeHTML(product.image)}"
          alt="${escapeHTML(product.name)}"
          onerror="this.src='https://placehold.co/600x400/202024/ffffff?text=Computer+Product'"
        >

        <div class="cardbody">

          <b>${escapeHTML(product.name)}</b>

          <div class="price">
            ${money(product.price)}
          </div>

          <small>
            คงเหลือ ${product.stock} ชิ้น
          </small>

          <button
            class="btn primary"
            data-action="add"
            data-id="${product.id}"
            ${product.stock <= 0 ? "disabled" : ""}
          >
            + เพิ่มลงตะกร้า
          </button>

        </div>
      </article>
    `).join("");
  }

  // แสดงตะกร้า
  function renderCart() {
    const box = $("cartItems");
    if (!box) return;

    if (cart.length === 0) {
      box.textContent = "ยังไม่มีสินค้าในตะกร้า";
    } else {
      box.innerHTML = cart.map(item => `
        <div class="row">

          <span>
            ${escapeHTML(item.name)} × ${item.qty}
          </span>

          <span>
            ${money(item.price * item.qty)}

            <button
              data-action="minus"
              data-id="${item.id}"
            >−</button>

            <button
              data-action="plus"
              data-id="${item.id}"
            >+</button>

          </span>

        </div>
      `).join("");
    }

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );

    $("cartTotal").textContent = money(total);
  }

  // แสดงระบบหลังบ้าน
  function renderAdmin() {
    $("statProductsAdmin").textContent = products.length;

    $("statStock").textContent = products.reduce(
      (sum, product) => sum + Number(product.stock),
      0
    );

    $("statOrders").textContent = orders.length;

    $("restockProduct").innerHTML = products.map(product => `
      <option value="${product.id}">
        ${escapeHTML(product.name)}
        (เหลือ ${product.stock})
      </option>
    `).join("");

    $("inventory").innerHTML = products.map(product => `
      <div class="row">

        <span>
          ${escapeHTML(product.name)}
          <br>
          <small>${money(product.price)}</small>
        </span>

        <b>${product.stock} ชิ้น</b>

      </div>
    `).join("");
  }

  // แสดงรายการคำสั่งซื้อ
  function renderOrders() {
    const box = $("orderList");
    if (!box) return;

    if (orders.length === 0) {
      box.innerHTML = `
        <div class="panel" style="padding:20px">
          ยังไม่มีคำสั่งซื้อ
        </div>
      `;
      return;
    }

    const statuses = [
      "รอตรวจสอบ",
      "ชำระเงินแล้ว",
      "กำลังจัดส่ง",
      "สำเร็จ",
      "ยกเลิก"
    ];

    box.innerHTML = orders.map(order => `
      <article class="panel">

        <div class="row">
          <b>ออเดอร์ #${order.id}</b>
          <span class="pill">${escapeHTML(order.status)}</span>
        </div>

        <p>
          ลูกค้า: ${escapeHTML(order.customer)}
        </p>

        ${order.items.map(item => `
          <div class="row">
            <span>
              ${escapeHTML(item.name)} × ${item.qty}
            </span>
            <span>
              ${money(item.price * item.qty)}
            </span>
          </div>
        `).join("")}

        <div class="row">
          <b>ยอดรวม</b>
          <b class="total">${money(order.total)}</b>
        </div>

        <p>
          ชำระผ่าน: ${escapeHTML(order.payment)}
        </p>

        <label>สถานะคำสั่งซื้อ</label>

        <select
          data-action="status"
          data-id="${order.id}"
        >
          ${statuses.map(status => `
            <option
              value="${status}"
              ${order.status === status ? "selected" : ""}
            >
              ${status}
            </option>
          `).join("")}
        </select>

      </article>
    `).join("");
  }

  // อัปเดตหน้าจอทั้งหมด
  function render() {
    $("statProducts").textContent = products.length;

    renderProducts();
    renderCart();
    renderAdmin();
    renderOrders();
  }

  // เพิ่มสินค้าลงตะกร้า
  function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product || product.stock <= 0) {
      alert("สินค้าหมด");
      return;
    }

    const item = cart.find(item => item.id === id);

    if (item) {
      if (item.qty >= product.stock) {
        alert("สินค้าในสต็อกไม่เพียงพอ");
        return;
      }

      item.qty++;
    } else {
      cart.push({
        ...product,
        qty: 1
      });
    }

    renderCart();
  }

  // เพิ่มหรือลดจำนวนสินค้า
  function changeQuantity(id, amount) {
    const item = cart.find(item => item.id === id);
    const product = products.find(item => item.id === id);

    if (!item || !product) return;

    if (amount > 0 && item.qty >= product.stock) {
      alert("สินค้าในสต็อกไม่เพียงพอ");
      return;
    }

    item.qty += amount;

    if (item.qty <= 0) {
      cart = cart.filter(item => item.id !== id);
    }

    renderCart();
  }

  // ยืนยันคำสั่งซื้อ
  function checkout() {
    if (cart.length === 0) {
      alert("กรุณาเลือกสินค้าก่อน");
      return;
    }

    const enoughStock = cart.every(item => {
      const product = products.find(p => p.id === item.id);
      return product && product.stock >= item.qty;
    });

    if (!enoughStock) {
      alert("สินค้าในสต็อกไม่เพียงพอ");
      return;
    }

    const order = {
      id: Date.now(),
      customer: $("customer").value.trim() || "ลูกค้าทั่วไป",

      items: cart.map(item => ({
        ...item
      })),

      total: cart.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
      ),

      payment: $("payment").value,
      status: "รอตรวจสอบ"
    };

    orders.unshift(order);

    // ตัดสินค้าออกจากสต็อก
    products = products.map(product => {
      const item = cart.find(i => i.id === product.id);

      if (item) {
        return {
          ...product,
          stock: product.stock - item.qty
        };
      }

      return product;
    });

    cart = [];

    $("customer").value = "";

    saveData();

    alert(
      "บันทึกคำสั่งซื้อเรียบร้อยแล้ว\nระบบนี้ยังไม่รับชำระเงินจริง"
    );
  }

  // เติมสินค้าเข้าสต็อก
  function restock() {
    const id = Number($("restockProduct").value);
    const quantity = Number($("restockQty").value);

    if (!Number.isInteger(quantity) || quantity < 1) {
      alert("กรุณากรอกจำนวนสินค้าให้ถูกต้อง");
      return;
    }

    products = products.map(product => {
      if (product.id === id) {
        return {
          ...product,
          stock: product.stock + quantity
        };
      }

      return product;
    });

    saveData();

    alert("เติมสินค้าเข้าสต็อกเรียบร้อย");
  }

  // เพิ่มสินค้าใหม่
  function addProduct() {
    const name = $("newName").value.trim();
    const price = Number($("newPrice").value);
    const stock = Number($("newStock").value);
    const image = $("newImage").value.trim();

    if (
      !name ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      alert("กรุณากรอกข้อมูลสินค้าให้ถูกต้อง");
      return;
    }

    const newId = products.reduce(
      (max, product) => Math.max(max, product.id),
      0
    ) + 1;

    products.push({
      id: newId,
      name,
      price,
      stock,
      image
    });

    $("newName").value = "";
    $("newPrice").value = "";
    $("newStock").value = 5;
    $("newImage").value = "";

    saveData();

    alert("เพิ่มสินค้าใหม่เรียบร้อย");
  }

  // เปลี่ยนหน้า
  function switchTab(tabName) {
    ["shop", "admin", "orders"].forEach(name => {
      $(name).classList.toggle(
        "hidden",
        name !== tabName
      );
    });

    document.querySelectorAll(".tab").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.tab === tabName
      );
    });
  }

  // เริ่มต้นระบบ
  function init() {
    $("checkout").addEventListener("click", checkout);
    $("restockBtn").addEventListener("click", restock);
    $("addProduct").addEventListener("click", addProduct);

    document.querySelectorAll(".tab").forEach(button => {
      button.addEventListener("click", () => {
        switchTab(button.dataset.tab);
      });
    });

    document.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const id = Number(button.dataset.id);

      switch (button.dataset.action) {
        case "add":
          addToCart(id);
          break;

        case "plus":
          changeQuantity(id, 1);
          break;

        case "minus":
          changeQuantity(id, -1);
          break;
      }
    });

    document.addEventListener("change", event => {
      const target = event.target;

      if (target.dataset.action === "status") {
        const order = orders.find(
          item => String(item.id) === target.dataset.id
        );

        if (order) {
          order.status = target.value;
          saveData();
        }
      }
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
