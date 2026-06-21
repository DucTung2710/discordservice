const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config();

const app = express();
const DATA_DIR = path.join(__dirname, "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");

const ORDER_STATUSES = [
  "Chờ xử lý",
  "Đã nhận đơn",
  "Đang làm",
  "Hoàn thành",
  "Đã hủy"
];

const DEFAULT_PRODUCTS = [
  {
    category: "Nitro",
    products: [
      {
        id: "nitro-boost",
        name: "Nitro Boost",
        description: "Dịch vụ Nitro Boost. Yêu cầu xử lý riêng qua admin sau khi đặt đơn. Không nhập mật khẩu hoặc 2FA trên web.",
        badges: ["Cần login"],
        options: [
          { id: "1-thang", name: "1 tháng", price: 90000, priceLabel: "90.000 VND" },
          { id: "2-thang", name: "2 tháng", price: 115000, priceLabel: "115.000 VND" },
          { id: "gia-han", name: "Gia hạn", price: 110000, priceLabel: "110.000 VND" },
          { id: "trial-3-thang", name: "Trial 3 tháng", price: 70000, priceLabel: "70.000 VND" },
          { id: "12-thang", name: "12 tháng", price: 850000, priceLabel: "850.000 VND" }
        ]
      },
      {
        id: "nitro-boost-6-12-thang-gia-han-tu-dong",
        name: "Nitro Boost 6 - 12 Tháng Giá Hạn Tự Động",
        description: "Không cần mail. Cần số điện thoại. Admin sẽ liên hệ sau khi đặt đơn.",
        badges: ["Cần SĐT"],
        options: [
          { id: "4-thang", name: "4 tháng", price: 280000, priceLabel: "280.000 VND" },
          { id: "6-thang", name: "6 tháng", price: 400000, priceLabel: "400.000 VND" },
          { id: "8-thang", name: "8 tháng", price: 510000, priceLabel: "510.000 VND" },
          { id: "10-thang", name: "10 tháng", price: 620000, priceLabel: "620.000 VND" },
          { id: "12-thang", name: "12 tháng", price: 730000, priceLabel: "730.000 VND" }
        ]
      }
    ]
  },
  {
    category: "Boost Server",
    products: [
      {
        id: "boost-server",
        name: "Boost Server",
        description: "Dịch vụ boost server Discord. Giá có thể thay đổi tùy thời điểm.",
        badges: ["Cần server", "Không cần login"],
        options: [
          { id: "14x-boost-1-thang", name: "14x Boost / 1 tháng", price: 220000, priceLabel: "220.000 VND" },
          { id: "14x-boost-3-thang", name: "14x Boost / 3 tháng", price: 450000, priceLabel: "450.000 VND" }
        ]
      }
    ]
  },
  {
    category: "Decor",
    products: [
      {
        id: "decor-dang-login",
        name: "Decor - Đang Login",
        description: "Dịch vụ Decor dạng login. Khách cần tài khoản, nhưng website không được thu mật khẩu hoặc 2FA. Admin sẽ liên hệ và xử lý riêng.",
        badges: ["Cần login"],
        options: [
          { id: "decor-6k", name: "Decor 6k", price: 23000, priceLabel: "23.000 VND" },
          { id: "decor-79k", name: "Decor 79k", price: 35000, priceLabel: "35.000 VND" },
          { id: "decor-92k", name: "Decor 92k", price: 50000, priceLabel: "50.000 VND" },
          { id: "decor-105k", name: "Decor 105k", price: 63000, priceLabel: "63.000 VND" },
          { id: "decor-111k", name: "Decor 111k", price: 70000, priceLabel: "70.000 VND" },
          { id: "decor-118k", name: "Decor 118k", price: 75000, priceLabel: "75.000 VND" },
          { id: "decor-131k", name: "Decor 131k", price: 80000, priceLabel: "80.000 VND" },
          { id: "decor-141k", name: "Decor 141k", price: 95000, priceLabel: "95.000 VND" },
          { id: "decor-146k", name: "Decor 146k", price: 100000, priceLabel: "100.000 VND" },
          { id: "decor-158k", name: "Decor 158k", price: 105000, priceLabel: "105.000 VND" },
          { id: "decor-170k", name: "Decor 170k", price: 122000, priceLabel: "122.000 VND" },
          { id: "decor-189k", name: "Decor 189k", price: 125000, priceLabel: "125.000 VND" }
        ]
      },
      {
        id: "decor-dang-gift",
        name: "Decor - Dạng Gift",
        description: "Dịch vụ Decor dạng gift. Không bắt buộc nhập mật khẩu. Cần nhập Discord username hoặc Discord ID người nhận.",
        badges: ["Không cần login"],
        options: [
          { id: "decor-6k", name: "Decor 6k", price: 42000, priceLabel: "42.000 VND" },
          { id: "decor-79k", name: "Decor 79k", price: 60000, priceLabel: "60.000 VND" },
          { id: "decor-105k", name: "Decor 105k", price: 80000, priceLabel: "80.000 VND" },
          { id: "decor-111k", name: "Decor 111k", price: 95000, priceLabel: "95.000 VND" },
          { id: "decor-131k", name: "Decor 131k", price: 110000, priceLabel: "110.000 VND" },
          { id: "decor-141k", name: "Decor 141k", price: 120000, priceLabel: "120.000 VND" },
          { id: "decor-146k", name: "Decor 146k", price: 130000, priceLabel: "130.000 VND" },
          { id: "decor-198k", name: "Decor 198k", price: 140000, priceLabel: "140.000 VND" }
        ]
      }
    ]
  }
];

app.set("trust proxy", 1);
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  next();
});
app.use(
  session({
    name: "discord_service_sid",
    secret: process.env.SESSION_SECRET || "change-this-secret-before-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 8
    }
  })
);

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(ORDERS_FILE)) {
    writeJsonFile(ORDERS_FILE, []);
  }

  if (!fs.existsSync(PRODUCTS_FILE)) {
    writeJsonFile(PRODUCTS_FILE, DEFAULT_PRODUCTS);
  }
}

function backupCorruptedFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  try {
    const backupPath = `${filePath}.corrupt-${Date.now()}.bak`;
    fs.copyFileSync(filePath, backupPath);
    console.warn(`Invalid JSON backed up to ${backupPath}`);
  } catch (error) {
    console.error(`Could not back up invalid JSON file ${filePath}:`, error.message);
  }
}

function readJsonFile(filePath, fallback) {
  ensureDataFiles();

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    if (!raw.trim()) {
      return cloneJson(fallback);
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      throw new Error("JSON root must be an array.");
    }

    return parsed;
  } catch (error) {
    console.error(`Could not read ${filePath}:`, error.message);
    backupCorruptedFile(filePath);
    return cloneJson(fallback);
  }
}

function writeJsonFile(filePath, data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, filePath);
}

function getProducts() {
  return readJsonFile(PRODUCTS_FILE, DEFAULT_PRODUCTS);
}

function getOrders() {
  return readJsonFile(ORDERS_FILE, []);
}

function saveOrders(orders) {
  writeJsonFile(ORDERS_FILE, orders);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeMultiline(value) {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

function truncate(value, length) {
  const text = String(value ?? "").trim();
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}

function cleanInput(value, maxLength) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function formatDate(value) {
  if (!value) {
    return "Không rõ";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return escapeHtml(value);
  }

  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "short",
    timeStyle: "short"
  }).format(date);
}

function generateOrderId() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `DH-${yyyy}${mm}${dd}-${random}`;
}

function findProductSelection(categoryName, productId, optionId) {
  const products = getProducts();
  const category = products.find((item) => item.category === categoryName);
  if (!category) {
    return null;
  }

  const product = category.products.find((item) => item.id === productId);
  if (!product) {
    return null;
  }

  const option = product.options.find((item) => item.id === optionId);
  if (!option) {
    return null;
  }

  return { category, product, option };
}

function statusClass(status) {
  const map = {
    "Chờ xử lý": "pending",
    "Đã nhận đơn": "accepted",
    "Đang làm": "working",
    "Hoàn thành": "done",
    "Đã hủy": "cancelled"
  };
  return map[status] || "pending";
}

function renderLayout(title, content, options = {}) {
  const bodyClass = options.bodyClass ? ` ${escapeHtml(options.bodyClass)}` : "";

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Dịch vụ Discord uy tín tại dichvudiscord.xyz">
  <title>${escapeHtml(title)} | BủmBủm Store</title>
  <link rel="icon" href="/logo.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">
  <script src="/app.js" defer></script>
</head>
<body class="site-body${bodyClass}">
  <header class="navbar">
    <a class="brand" href="/" aria-label="BủmBủm Store">
      <img src="/logo.svg" alt="BủmBủm Store logo">
      <span>
        <strong>BủmBủm Store</strong>
        <small>dichvudiscord.xyz</small>
      </span>
    </a>
    <nav>
      <a href="/">Trang chủ</a>
      <a href="/order">Đặt hàng</a>
      <a href="/admin">Admin</a>
    </nav>
  </header>
  ${content}
  <footer class="footer">
    <p>BủmBủm Store · dichvudiscord.xyz</p>
    <p>Không nhập mật khẩu, mã 2FA, token, backup code hoặc recovery code trên website.</p>
  </footer>
</body>
</html>`;
}

function renderProductCard(category, product) {
  const badges = (product.badges || [])
    .map((badge) => `<span class="badge">${escapeHtml(badge)}</span>`)
    .join("");

  const options = (product.options || [])
    .map((option) => {
      const href = `/order?category=${encodeURIComponent(category.category)}&productId=${encodeURIComponent(product.id)}&optionId=${encodeURIComponent(option.id)}`;
      return `<li>
        <span>${escapeHtml(option.name)}</span>
        <strong>${escapeHtml(option.priceLabel)}</strong>
        <a class="mini-button" href="${href}">Mua</a>
      </li>`;
    })
    .join("");

  return `<article class="product-card">
    <div class="product-topline">
      <div class="badges">${badges}</div>
      <span class="spark">Premium</span>
    </div>
    <h3>${escapeHtml(product.name)}</h3>
    <p>${escapeHtml(product.description)}</p>
    <ul class="option-list">${options}</ul>
  </article>`;
}

function renderHomePage() {
  const products = getProducts();
  const sections = products
    .map((category) => {
      const cards = (category.products || [])
        .map((product) => renderProductCard(category, product))
        .join("");

      return `<section class="shop-section" id="${escapeHtml(category.category.toLowerCase().replace(/\s+/g, "-"))}">
        <div class="section-heading">
          <span class="eyebrow">Danh mục</span>
          <h2>${escapeHtml(category.category)}</h2>
        </div>
        <div class="product-grid">${cards}</div>
      </section>`;
    })
    .join("");

  const content = `<main>
    <section class="hero">
      <div class="hero-content">
        <span class="eyebrow">BủmBủm Store</span>
        <h1>Dịch Vụ Discord Uy Tín</h1>
        <p>Nitro Boost, Boost Server, Decor giá tốt, giao nhanh, hỗ trợ 24/7 qua Discord.</p>
        <div class="hero-actions">
          <a class="primary-button" href="/order">Đặt hàng ngay</a>
          <a class="ghost-button" href="#nitro">Xem bảng giá</a>
        </div>
      </div>
      <div class="hero-panel" aria-label="Thông tin cửa hàng">
        <div>
          <span>Domain</span>
          <strong>dichvudiscord.xyz</strong>
        </div>
        <div>
          <span>Dịch vụ</span>
          <strong>Nitro · Boost · Decor</strong>
        </div>
        <div>
          <span>Bảo mật</span>
          <strong>Không thu mật khẩu / 2FA</strong>
        </div>
      </div>
    </section>
    <section class="trust-strip">
      <span>Giao nhanh</span>
      <span>Admin xử lý riêng các dịch vụ cần login</span>
      <span>Form chỉ nhận thông tin đặt hàng an toàn</span>
    </section>
    ${sections}
  </main>`;

  return renderLayout("Dịch Vụ Discord Uy Tín", content, { bodyClass: "home-page" });
}

function renderOrderPage(errorMessage = "") {
  const error = errorMessage
    ? `<div class="alert alert-error">${escapeHtml(errorMessage)}</div>`
    : "";

  const content = `<main class="page-shell order-shell" data-page="order">
    <section class="panel form-panel">
      <div class="section-heading compact">
        <span class="eyebrow">Đặt hàng</span>
        <h1>Tạo đơn dịch vụ Discord</h1>
        <p>Chỉ nhập thông tin liên hệ và thông tin đơn hàng. Không gửi mật khẩu, mã 2FA, token hoặc backup code qua website.</p>
      </div>
      ${error}
      <form class="order-form" method="post" action="/order" autocomplete="off">
        <label>
          Discord name hoặc Discord ID
          <input name="discordName" type="text" maxlength="120" required placeholder="Ví dụ: outerspace#0001 hoặc 123456789">
        </label>
        <label>
          Phương thức liên hệ
          <input name="contactMethod" type="text" maxlength="160" required placeholder="Discord, Facebook, Zalo, Telegram...">
        </label>
        <label>
          Danh mục
          <select name="category" id="categorySelect" required>
            <option value="">Đang tải danh mục...</option>
          </select>
        </label>
        <label>
          Sản phẩm
          <select name="productId" id="productSelect" required>
            <option value="">Chọn danh mục trước</option>
          </select>
        </label>
        <label>
          Gói / lựa chọn
          <select name="optionId" id="optionSelect" required>
            <option value="">Chọn sản phẩm trước</option>
          </select>
        </label>
        <label>
          Giá
          <input name="price" id="priceInput" type="text" readonly required placeholder="Tự động theo gói đã chọn">
        </label>
        <label class="wide">
          Ghi chú thanh toán hoặc link ảnh chuyển khoản
          <input name="paymentNote" type="text" maxlength="500" placeholder="Ví dụ: đã chuyển khoản, link ảnh proof...">
        </label>
        <label class="wide">
          Ghi chú của khách
          <textarea name="customerNote" maxlength="1200" rows="5" placeholder="Nội dung cần admin biết để xử lý đơn. Không nhập mật khẩu hoặc mã 2FA."></textarea>
        </label>
        <div class="alert">
          Các dịch vụ có badge “Cần login”, “Cần SĐT” hoặc “Cần server” sẽ được admin liên hệ và hướng dẫn riêng sau khi bạn đặt đơn.
        </div>
        <button class="primary-button wide-button" type="submit">Gửi đơn hàng</button>
      </form>
    </section>
  </main>`;

  return renderLayout("Đặt hàng", content, { bodyClass: "order-page" });
}

function renderSuccessPage(order) {
  const content = `<main class="page-shell success-shell">
    <section class="panel success-card">
      <span class="success-mark">✓</span>
      <div class="section-heading compact">
        <span class="eyebrow">Đặt hàng thành công</span>
        <h1>Đơn của bạn đã được ghi nhận</h1>
        <p>Admin sẽ kiểm tra và liên hệ qua phương thức bạn đã cung cấp.</p>
      </div>
      <dl class="summary-list">
        <div><dt>Mã đơn</dt><dd>${escapeHtml(order.id)}</dd></div>
        <div><dt>Discord</dt><dd>${escapeHtml(order.discordName)}</dd></div>
        <div><dt>Sản phẩm</dt><dd>${escapeHtml(order.productName)}</dd></div>
        <div><dt>Gói</dt><dd>${escapeHtml(order.optionName)}</dd></div>
        <div><dt>Giá</dt><dd>${escapeHtml(order.priceLabel)}</dd></div>
        <div><dt>Trạng thái</dt><dd><span class="status status-${statusClass(order.status)}">${escapeHtml(order.status)}</span></dd></div>
      </dl>
      <div class="alert alert-warning">Không gửi mật khẩu hoặc mã 2FA qua website.</div>
      <a class="primary-button" href="/">Về trang chủ</a>
    </section>
  </main>`;

  return renderLayout("Đặt hàng thành công", content, { bodyClass: "success-page" });
}

function renderLoginPage(errorMessage = "") {
  const error = errorMessage
    ? `<div class="alert alert-error">${escapeHtml(errorMessage)}</div>`
    : "";

  const content = `<main class="page-shell admin-shell">
    <section class="panel login-panel">
      <div class="section-heading compact">
        <span class="eyebrow">Admin</span>
        <h1>Đăng nhập quản trị</h1>
      </div>
      ${error}
      <form class="order-form single-column" method="post" action="/admin/login" autocomplete="off">
        <label>
          Tên đăng nhập
          <input name="username" type="text" required>
        </label>
        <label>
          Mật khẩu admin
          <input name="password" type="password" required>
        </label>
        <button class="primary-button wide-button" type="submit">Đăng nhập</button>
      </form>
    </section>
  </main>`;

  return renderLayout("Admin", content, { bodyClass: "admin-page" });
}

function renderOrderDetail(order) {
  if (!order) {
    return "";
  }

  return `<section class="panel detail-panel">
    <div class="section-heading compact">
      <span class="eyebrow">Chi tiết đơn</span>
      <h2>${escapeHtml(order.id)}</h2>
    </div>
    <dl class="detail-grid">
      <div><dt>Discord</dt><dd>${escapeHtml(order.discordName)}</dd></div>
      <div><dt>Liên hệ</dt><dd>${escapeHtml(order.contactMethod)}</dd></div>
      <div><dt>Danh mục</dt><dd>${escapeHtml(order.category)}</dd></div>
      <div><dt>Sản phẩm</dt><dd>${escapeHtml(order.productName)}</dd></div>
      <div><dt>Gói</dt><dd>${escapeHtml(order.optionName)}</dd></div>
      <div><dt>Giá</dt><dd>${escapeHtml(order.priceLabel)}</dd></div>
      <div><dt>Trạng thái</dt><dd><span class="status status-${statusClass(order.status)}">${escapeHtml(order.status)}</span></dd></div>
      <div><dt>Tạo lúc</dt><dd>${escapeHtml(formatDate(order.createdAt))}</dd></div>
      <div class="full"><dt>Ghi chú thanh toán / proof</dt><dd>${escapeMultiline(order.paymentNote || "Không có")}</dd></div>
      <div class="full"><dt>Ghi chú khách</dt><dd>${escapeMultiline(order.customerNote || "Không có")}</dd></div>
    </dl>
  </section>`;
}

function renderAdminDashboard(req) {
  const allOrders = getOrders().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const query = cleanInput(req.query.q, 120).toLowerCase();
  const statusFilter = cleanInput(req.query.status, 80);
  const viewId = cleanInput(req.query.view, 80);

  const filteredOrders = allOrders.filter((order) => {
    const matchesQuery =
      !query ||
      String(order.id || "").toLowerCase().includes(query) ||
      String(order.discordName || "").toLowerCase().includes(query);
    const matchesStatus = !statusFilter || order.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const statusOptions = ORDER_STATUSES.map((status) => {
    const selected = status === statusFilter ? " selected" : "";
    return `<option value="${escapeHtml(status)}"${selected}>${escapeHtml(status)}</option>`;
  }).join("");

  const rows = filteredOrders.length
    ? filteredOrders
        .map((order) => {
          const rowStatusOptions = ORDER_STATUSES.map((status) => {
            const selected = status === order.status ? " selected" : "";
            return `<option value="${escapeHtml(status)}"${selected}>${escapeHtml(status)}</option>`;
          }).join("");

          return `<tr>
            <td><a href="/admin?view=${encodeURIComponent(order.id)}">${escapeHtml(order.id)}</a></td>
            <td>${escapeHtml(order.discordName)}</td>
            <td>${escapeHtml(order.productName)}<small>${escapeHtml(order.optionName)}</small></td>
            <td>${escapeHtml(order.priceLabel)}</td>
            <td><span class="status status-${statusClass(order.status)}">${escapeHtml(order.status)}</span></td>
            <td>${escapeHtml(formatDate(order.createdAt))}</td>
            <td>
              <form class="inline-form" method="post" action="/admin/orders/${encodeURIComponent(order.id)}/status">
                <select name="status" aria-label="Đổi trạng thái ${escapeHtml(order.id)}">${rowStatusOptions}</select>
                <button type="submit">Lưu</button>
              </form>
            </td>
            <td>
              <form class="inline-form delete-order-form" method="post" action="/admin/orders/${encodeURIComponent(order.id)}/delete">
                <button class="danger-button" type="submit">Xóa</button>
              </form>
            </td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="8" class="empty-cell">Không có đơn phù hợp.</td></tr>`;

  const selectedOrder = viewId ? allOrders.find((order) => order.id === viewId) : null;
  const detail = renderOrderDetail(selectedOrder);

  const content = `<main class="admin-dashboard">
    <section class="dashboard-header">
      <div>
        <span class="eyebrow">Admin</span>
        <h1>Quản lý đơn hàng</h1>
        <p>${filteredOrders.length} / ${allOrders.length} đơn đang hiển thị</p>
      </div>
      <a class="ghost-button" href="/admin/logout">Đăng xuất</a>
    </section>
    <section class="panel admin-tools">
      <form class="filter-form" method="get" action="/admin">
        <input name="q" type="search" value="${escapeHtml(req.query.q || "")}" placeholder="Tìm mã đơn hoặc Discord">
        <select name="status">
          <option value="">Tất cả trạng thái</option>
          ${statusOptions}
        </select>
        <button class="primary-button" type="submit">Lọc</button>
        <a class="ghost-button" href="/admin">Xóa lọc</a>
      </form>
    </section>
    ${detail}
    <section class="panel table-panel">
      <div class="table-wrap">
        <table class="orders-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Discord</th>
              <th>Sản phẩm</th>
              <th>Giá</th>
              <th>Trạng thái</th>
              <th>Tạo lúc</th>
              <th>Đổi trạng thái</th>
              <th>Xóa</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
  </main>`;

  return renderLayout("Quản lý đơn hàng", content, { bodyClass: "admin-page" });
}

async function sendDiscordWebhook(order) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    return;
  }

  const payload = {
    username: "BủmBủm Store",
    embeds: [
      {
        title: `Đơn hàng mới: ${order.id}`,
        color: 0x7c5cff,
        fields: [
          { name: "Order ID", value: order.id, inline: true },
          { name: "Customer Discord", value: truncate(order.discordName, 1000), inline: true },
          { name: "Contact method", value: truncate(order.contactMethod, 1000), inline: true },
          { name: "Category", value: truncate(order.category, 1000), inline: true },
          { name: "Product", value: truncate(order.productName, 1000), inline: true },
          { name: "Option", value: truncate(order.optionName, 1000), inline: true },
          { name: "Price", value: truncate(order.priceLabel, 1000), inline: true },
          { name: "Payment note/proof URL", value: truncate(order.paymentNote || "Không có", 1000), inline: false },
          { name: "Customer note", value: truncate(order.customerNote || "Không có", 1000), inline: false },
          { name: "Created time", value: order.createdAt, inline: true }
        ],
        timestamp: order.createdAt
      }
    ]
  };

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error(`Discord webhook failed with status ${response.status}`);
    }
  } catch (error) {
    console.error("Discord webhook error:", error.message);
  }
}

function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }

  return res.redirect("/admin");
}

app.get("/", (req, res) => {
  res.send(renderHomePage());
});

app.get("/order", (req, res) => {
  res.send(renderOrderPage());
});

app.post("/order", async (req, res) => {
  const discordName = cleanInput(req.body.discordName, 120);
  const contactMethod = cleanInput(req.body.contactMethod, 160);
  const categoryName = cleanInput(req.body.category, 120);
  const productId = cleanInput(req.body.productId, 120);
  const optionId = cleanInput(req.body.optionId, 120);
  const paymentNote = cleanInput(req.body.paymentNote, 500);
  const customerNote = cleanInput(req.body.customerNote, 1200);

  if (!discordName || !contactMethod || !categoryName || !productId || !optionId) {
    return res.status(400).send(renderOrderPage("Vui lòng điền đầy đủ thông tin bắt buộc."));
  }

  const selection = findProductSelection(categoryName, productId, optionId);
  if (!selection) {
    return res.status(400).send(renderOrderPage("Sản phẩm hoặc gói đã chọn không hợp lệ. Vui lòng chọn lại."));
  }

  const now = new Date().toISOString();
  const order = {
    id: generateOrderId(),
    discordName,
    contactMethod,
    category: selection.category.category,
    productId: selection.product.id,
    productName: selection.product.name,
    optionId: selection.option.id,
    optionName: selection.option.name,
    price: selection.option.price,
    priceLabel: selection.option.priceLabel,
    paymentNote,
    customerNote,
    status: "Chờ xử lý",
    createdAt: now,
    updatedAt: now
  };

  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);
  await sendDiscordWebhook(order);

  res.redirect(`/success/${encodeURIComponent(order.id)}`);
});

app.get("/success/:id", (req, res) => {
  const order = getOrders().find((item) => item.id === req.params.id);
  if (!order) {
    return res.status(404).send(renderLayout("Không tìm thấy đơn", `<main class="page-shell"><section class="panel"><h1>Không tìm thấy đơn hàng</h1><a class="primary-button" href="/">Về trang chủ</a></section></main>`));
  }

  return res.send(renderSuccessPage(order));
});

app.get("/admin", (req, res) => {
  if (!req.session.isAdmin) {
    const error = req.query.error ? "Sai thông tin đăng nhập hoặc admin chưa cấu hình trong .env." : "";
    return res.send(renderLoginPage(error));
  }

  return res.send(renderAdminDashboard(req));
});

app.post("/admin/login", (req, res) => {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const username = cleanInput(req.body.username, 120);
  const password = cleanInput(req.body.password, 200);

  if (expectedUsername && expectedPassword && username === expectedUsername && password === expectedPassword) {
    req.session.isAdmin = true;
    req.session.username = username;
    return res.redirect("/admin");
  }

  return res.redirect("/admin?error=1");
});

app.post("/admin/orders/:id/status", requireAdmin, (req, res) => {
  const orderId = cleanInput(req.params.id, 80);
  const nextStatus = cleanInput(req.body.status, 80);

  if (!ORDER_STATUSES.includes(nextStatus)) {
    return res.redirect(`/admin?view=${encodeURIComponent(orderId)}`);
  }

  const orders = getOrders();
  const order = orders.find((item) => item.id === orderId);
  if (order) {
    order.status = nextStatus;
    order.updatedAt = new Date().toISOString();
    saveOrders(orders);
  }

  return res.redirect(`/admin?view=${encodeURIComponent(orderId)}`);
});

app.post("/admin/orders/:id/delete", requireAdmin, (req, res) => {
  const orderId = cleanInput(req.params.id, 80);
  const orders = getOrders();
  const nextOrders = orders.filter((item) => item.id !== orderId);

  if (nextOrders.length !== orders.length) {
    saveOrders(nextOrders);
  }

  return res.redirect("/admin");
});

app.get("/admin/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/admin");
  });
});

app.get("/api/products", (req, res) => {
  res.json(getProducts());
});

ensureDataFiles();

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
