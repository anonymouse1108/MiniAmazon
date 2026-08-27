"use strict";

const $ = (id) => document.getElementById(id);

const CATEGORY_LABELS = {
  men: "👔 Men",
  women: "👗 Women",
  electronics: "💻 Electronics",
  jewelry: "💍 Jewelry",
  "home & kitchen": "🍳 Home & Kitchen",
  fitness: "🏋️ Fitness"
};

const PAGE_SIZE = 10;
const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Dispatched",
  "Delivered",
  "Cancelled"
];

const STORAGE_KEYS = {
  profile: "adminProfile",
  password: "adminPassword",
  settings: "adminSettings",
  otp: "adminDemoOTP",
  otpExpiry: "adminDemoOTPExpiry",
  otpType: "adminDemoOTPType",
  otpTarget: "adminDemoOTPTarget"
};

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(`${key}Updated`, { detail: value }));
    return true;
  } catch {
    alert("Unable to save data. Please check browser storage.");
    return false;
  }
}

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function numberValue(value) {
  const number = Number(String(value ?? 0).replace(/[^\d.-]/g, ""));
  return Number.isFinite(number) ? number : 0;
}

function normalizeCategory(value) {
  return String(value ?? "")
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function getCategoryLabel(value) {
  const category = normalizeCategory(value);
  return CATEGORY_LABELS[category] || String(value ?? "").trim();
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? escapeHTML(value)
    : date.toLocaleString();
}

function getOrderProducts(order) {
  return Array.isArray(order.products)
    ? order.products
    : Array.isArray(order.items)
      ? order.items
      : [];
}

function updateElements(values) {
  Object.entries(values).forEach(([id, value]) => {
    const element = $(id);
    if (element) element.textContent = value;
  });
}

function getProductReviews() {
  const reviews = [];

  for (let storageIndex = 0; storageIndex < localStorage.length; storageIndex++) {
    const key = localStorage.key(storageIndex);

    if (!key?.startsWith("productReviews_")) continue;

    const productId = key.replace("productReviews_", "");
    let storedReviews = [];

    try {
      storedReviews = JSON.parse(localStorage.getItem(key) || "[]");
    } catch (error) {
      console.error("Unable to read reviews:", key, error);
      continue;
    }

    if (!Array.isArray(storedReviews)) continue;

    storedReviews.forEach((review, reviewIndex) => {
      reviews.push({
        ...review,
        productId: review.productId || productId,
        reviewIndex
      });
    });
  }

  return reviews;
}

if (localStorage.getItem("adminSession") !== "true") {
  alert("Please login as Admin");
  window.location.href = "admin-login.html";
} else {
  let users = readArray("users");
  let orders = readArray("orders");
  let products = readArray("products");

  let editID = null;
  let selectedImage = "";

  const pages = {
    products: 1,
    orders: 1,
    users: 1
  };

  const sections = {
    dashboard: $("dashboardSection"),
    products: $("productsSection"),
    orders: $("ordersSection"),
    users: $("usersSection"),
    reviews: $("reviewsSection"),
    analytics: $("analyticsSection"),
    profile: $("profileSection")
  };

  const menus = {
    dashboard: $("dashboardMenu"),
    products: $("productsMenu"),
    orders: $("ordersMenu"),
    users: $("usersMenu"),
    reviews: $("reviewsMenu"),
    analytics: $("analyticsMenu"),
    profile: $("profileMenu")
  };

  const modal = $("productModal");
  const preview = $("imagePreview");

const fields = {
    name: $("productName"),
    category: $("productCategory"),
    price: $("productPrice"),
    discount: $("productDiscount"),
    imageFile: $("productImageFile"),
    rating: $("productRating"),
    stock: $("productStock")
};

function calculateDiscountPrice() {
    const originalPrice = Number(fields.price?.value) || 0;

    let discount = Number(fields.discount?.value) || 0;

    discount = Math.max(0, Math.min(100, discount));

    if (fields.discount) {
        fields.discount.value = discount;
    }

    const savings = originalPrice * discount / 100;

    const salePrice = originalPrice - savings;

    const salePriceElement = $("productSalePrice");
    const savingsElement = $("productSavings");

    if (salePriceElement) {
        salePriceElement.textContent =
            `₹${salePrice.toLocaleString("en-IN", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
            })}`;
    }

    if (savingsElement) {
        savingsElement.textContent =
            `₹${savings.toLocaleString("en-IN", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
            })}`;
    }

    return {
        originalPrice,
        discount,
        savings,
        salePrice
    };
}

  function getRevenue() {
    return orders.reduce(
      (total, order) => total + numberValue(order.total),
      0
    );
  }

  function updateDashboard() {
    updateElements({
      totalUsers: users.length,
      totalProducts: products.length,
      totalOrders: orders.length,
      totalRevenue: `₹${getRevenue()}`
    });
  }

  function updateDateTime() {
    const now = new Date();

    updateElements({
      currentDate: now.toLocaleDateString(),
      currentTime: now.toLocaleTimeString()
    });
  }

  function refreshDashboard() {
    updateDashboard();
    loadAnalytics();
  }

  function createSearchInput(id, placeholder) {
    const existing = $(id);
    if (existing) return existing;

    const input = document.createElement("input");
    input.id = id;
    input.type = "search";
    input.placeholder = placeholder;
    input.className = "admin-search-input";
    return input;
  }

  function createPagination(id) {
    const existing = $(id);
    if (existing) return existing;

    const pagination = document.createElement("div");
    pagination.id = id;
    pagination.className = "product-pagination";
    return pagination;
  }

  function addSectionControls() {
    const controls = [
      {
        section: sections.orders,
        searchId: "orderSearch",
        paginationId: "orderPagination",
        placeholder: "🔎 Search order or customer...",
        pageName: "orders",
        render: loadOrders
      },
      {
        section: sections.users,
        searchId: "userSearch",
        paginationId: "userPagination",
        placeholder: "🔎 Search customer...",
        pageName: "users",
        render: loadUsers
      }
    ];

    controls.forEach((control) => {
      if (!control.section || $(control.searchId)) return;

      const table = control.section.querySelector(".tableResponsive");
      const toolbar = document.createElement("div");

      toolbar.className = "productToolbar";
      toolbar.appendChild(
        createSearchInput(control.searchId, control.placeholder)
      );

      if (table) {
        control.section.insertBefore(toolbar, table);
      } else {
        control.section.appendChild(toolbar);
      }

      control.section.appendChild(createPagination(control.paginationId));

      $(control.searchId).addEventListener("input", () => {
        pages[control.pageName] = 1;
        control.render();
      });
    });
  }

  function renderPagination(containerId, pageName, totalItems, render) {
    const container = $(containerId);
    if (!container) return;

    container.replaceChildren();

    const totalPages = Math.ceil(totalItems / PAGE_SIZE);

    if (totalPages <= 1) return;

    pages[pageName] = Math.min(
      Math.max(pages[pageName], 1),
      totalPages
    );

    const createButton = (label, disabled, callback, active = false) => {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = label;
      button.disabled = disabled;

      if (active) button.classList.add("active");
      if (!disabled) button.addEventListener("click", callback);

      return button;
    };

    container.appendChild(
      createButton(
        "Previous",
        pages[pageName] === 1,
        () => {
          pages[pageName]--;
          render();
        }
      )
    );

    for (let page = 1; page <= totalPages; page++) {
      container.appendChild(
        createButton(
          page,
          false,
          () => {
            pages[pageName] = page;
            render();
          },
          page === pages[pageName]
        )
      );
    }

    container.appendChild(
      createButton(
        "Next",
        pages[pageName] === totalPages,
        () => {
          pages[pageName]++;
          render();
        }
      )
    );
  }

  function paginate(list, pageName) {
    const start = (pages[pageName] - 1) * PAGE_SIZE;
    return list.slice(start, start + PAGE_SIZE);
  }

  function openSection(name) {
    Object.values(sections).forEach((section) => {
      if (section) section.style.display = "none";
    });

    Object.values(menus).forEach((menu) => {
      menu?.classList.remove("active");
    });

    sections[name] && (sections[name].style.display = "block");
    menus[name]?.classList.add("active");

    const loaders = {
      products: loadProducts,
      orders: loadOrders,
      users: loadUsers,
      reviews: loadReviews,
      analytics: loadAnalytics
    };

    loaders[name]?.();
  }

  function sortProducts(list, sort) {
    const sorters = {
      nameAsc: (a, b) =>
        String(a.title || "").localeCompare(String(b.title || "")),
      nameDesc: (a, b) =>
        String(b.title || "").localeCompare(String(a.title || "")),
      priceLow: (a, b) => numberValue(a.price) - numberValue(b.price),
      priceHigh: (a, b) => numberValue(b.price) - numberValue(a.price),
      stockLow: (a, b) => numberValue(a.stock) - numberValue(b.stock),
      stockHigh: (a, b) => numberValue(b.stock) - numberValue(a.stock)
    };

    list.sort(sorters[sort] || (() => 0));
  }

  function loadProducts() {
    const table = $("productTableBody");
    if (!table) return;

    const search = String($("productSearch")?.value || "")
      .trim()
      .toLowerCase();

    const categoryFilter = normalizeCategory(
      $("productCategoryFilter")?.value || "all"
    );

    const filtered = products.filter((product) => {
      const title = String(product.title || "").toLowerCase();
      const category = normalizeCategory(product.category);

      return (
        title.includes(search) &&
        (categoryFilter === "all" || category === categoryFilter)
      );
    });

    sortProducts(
      filtered,
      $("productSort")?.value || "default"
    );

    const visibleProducts = paginate(filtered, "products");

    table.innerHTML = visibleProducts.length
      ? visibleProducts.map((product) => `
          <tr>
            <td>${escapeHTML(product.id)}</td>
            <td>
              ${
                product.image
                  ? `<img src="${escapeHTML(product.image)}"
                      width="55" height="55" alt="Product image">`
                  : "No image"
              }
            </td>
            <td>${escapeHTML(product.title)}</td>
            <td>${escapeHTML(product.category)}</td>
            <td>₹${numberValue(product.price)}</td>
            <td>${numberValue(product.stock)}</td>
            <td class="action-buttons">
              <button type="button"
                class="actionButton editBtn"
                data-action="edit-product"
                data-id="${escapeHTML(product.id)}">
                Edit
              </button>
              <button type="button"
                class="actionButton dangerButton"
                data-action="delete-product"
                data-id="${escapeHTML(product.id)}">
                Delete
              </button>
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="7" class="noData">No Products Found</td></tr>`;

    renderPagination(
      "productPagination",
      "products",
      filtered.length,
      loadProducts
    );
  }

function clearProductForm() {
    Object.values(fields).forEach((field) => {
        if (field) field.value = "";
    });

    if (fields.discount) {
        fields.discount.value = 0;
    }

    selectedImage = "";

    if (preview) {
        preview.src = "";
        preview.style.display = "none";
    }

    calculateDiscountPrice();
}

  function openProductForm(title = "Add Product") {
    if ($("modalTitle")) $("modalTitle").textContent = title;
    if (modal) modal.style.display = "flex";
  }

  function closeProductForm() {
    if (modal) modal.style.display = "none";

    editID = null;
    selectedImage = "";

    if (fields.imageFile) fields.imageFile.value = "";
  }

  function editProduct(id) {
    const product = products.find(
      (item) => String(item.id) === String(id)
    );

    if (!product) {
      alert("Product not found.");
      return;
    }

    editID = product.id;

    if (fields.name) fields.name.value = product.title || "";
if (fields.price) {
    fields.price.value =
        product.originalPrice ??
        product.price ??
        "";
}

if (fields.discount) {
    fields.discount.value =
        Number(product.discount) || 0;
}
    if (fields.rating) fields.rating.value = product.rating ?? "";
    if (fields.stock) fields.stock.value = product.stock ?? "";

    if (fields.category) {
      const category = getCategoryLabel(product.category);
      const option = [...fields.category.options].find(
        (item) =>
          normalizeCategory(item.value) === normalizeCategory(category)
      );

      fields.category.value = option ? option.value : category;
    }

    selectedImage = product.image || "";

    if (preview) {
      preview.src = selectedImage;
      preview.style.display = selectedImage ? "block" : "none";
    }

    openProductForm("Edit Product");
  }

  function saveProduct() {
    if (!fields.name || !fields.category || !fields.price) {
      alert("The product form is missing.");
      return;
    }

    const title = fields.name.value.trim();
    const category = getCategoryLabel(fields.category.value);
    const price = Number(fields.price.value);
    const stock = Number(fields.stock?.value) || 0;
    const rating = Number(fields.rating?.value) || 0;

    if (!title || !category || !Number.isFinite(price) || price <= 0) {
      alert("Enter a product name, category, and valid price.");
      return;
    }

    const numericIds = products
      .map((product) => Number(product.id))
      .filter((id) => Number.isFinite(id) && id > 0);

    const nextId = numericIds.length
      ? Math.max(...numericIds) + 1
      : 1;

const discountData = calculateDiscountPrice();

const product = {
    id: editID ?? nextId,

    title,

    category,

    originalPrice: discountData.originalPrice,

    discount: discountData.discount,

    price: discountData.salePrice,

    image: selectedImage,

    rating,

    stock
};

    if (editID !== null) {
      const index = products.findIndex(
        (item) => String(item.id) === String(editID)
      );

      if (index === -1) {
        alert("Product no longer exists.");
        return;
      }

      products[index] = product;
    } else {
      products.push(product);
    }
const isEditing = editID !== null;

if (!saveData("products", products)) return;

pages.products = 1;
closeProductForm();
refreshDashboard();
loadProducts();

alert(
    isEditing
        ? "Product updated successfully."
        : "Product added successfully."
);
  }

  function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;

    products = products.filter(
      (product) => String(product.id) !== String(id)
    );

    if (saveData("products", products)) {
      refreshDashboard();
      loadProducts();
    }
  }

  function loadUsers() {
    const table = $("usersTableBody");
    if (!table) return;

    const search = String($("userSearch")?.value || "")
      .trim()
      .toLowerCase();

    const filtered = users
      .map((user, originalIndex) => ({ user, originalIndex }))
      .filter(({ user }) => {
        const name = user.name || user.username || "";
        const email = user.email || "";

        return `${name} ${email}`.toLowerCase().includes(search);
      });

    const visibleUsers = paginate(filtered, "users");

    table.innerHTML = visibleUsers.length
      ? visibleUsers.map(({ user, originalIndex }) => `
          <tr>
            <td>${escapeHTML(user.name || user.username || "Unknown")}</td>
            <td>${escapeHTML(user.email || "-")}</td>
            <td>
              <button type="button"
                class="actionButton dangerButton"
                data-action="delete-user"
                data-index="${originalIndex}">
                Delete
              </button>
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="3" class="noData">No Users Found</td></tr>`;

    renderPagination("userPagination", "users", filtered.length, loadUsers);
  }

  function loadOrders() {
    const table = $("ordersTableBody");
    if (!table) return;

    const search = String($("orderSearch")?.value || "")
      .trim()
      .toLowerCase();

    const filtered = orders
      .map((order, originalIndex) => ({ order, originalIndex }))
      .filter(({ order }) => {
        const customer = order.customer || {};
        const name =
          customer.fullName ||
          order.name ||
          order.userName ||
          "Guest";

        const orderId =
          order.orderId ||
          order.id ||
          order.orderNumber ||
          "";

        return `${orderId} ${name}`.toLowerCase().includes(search);
      });

    const visibleOrders = paginate(filtered, "orders");

    table.innerHTML = visibleOrders.length
      ? visibleOrders.map(({ order, originalIndex }) => {
          const customer = order.customer || {};
          const name =
            customer.fullName ||
            order.name ||
            order.userName ||
            "Guest";

          const currentStatus = order.status || "Pending";
          const orderId =
            order.orderId ||
            order.id ||
            order.orderNumber ||
            originalIndex + 1;

          return `
            <tr>
              <td><strong>#${escapeHTML(orderId)}</strong></td>
              <td>${escapeHTML(name)}</td>
              <td class="action-buttons">
                <button type="button"
                  class="actionButton editBtn"
                  data-action="view-order"
                  data-index="${originalIndex}">
                  Customer Details
                </button>
                <button type="button"
                  class="actionButton dangerButton"
                  data-action="delete-order"
                  data-index="${originalIndex}">
                  Delete
                </button>
              </td>
              <td>
                <select class="statusSelect"
                  data-action="status-order"
                  data-index="${originalIndex}">
                  ${ORDER_STATUSES.map((status) => `
                    <option value="${status}"
                      ${status === currentStatus ? "selected" : ""}>
                      ${status}
                    </option>
                  `).join("")}
                </select>
              </td>
            </tr>
          `;
        }).join("")
      : `<tr><td colspan="4" class="noData">No Orders Found</td></tr>`;

    renderPagination(
      "orderPagination",
      "orders",
      filtered.length,
      loadOrders
    );
  }

  function loadReviews() {
    const table = $("reviewsTableBody");
    if (!table) return;

    const reviews = getProductReviews();

    table.innerHTML = reviews.length
      ? reviews.map((review) => {
          const product = products.find(
            (item) => String(item.id) === String(review.productId)
          );

          const rating = Math.max(
            0,
            Math.min(5, Number(review.rating) || 0)
          );

          const reviewKey =
            review.id ||
            `${review.productId}:${review.reviewIndex}`;

          return `
            <tr>
              <td>${escapeHTML(product?.title || "Unknown Product")}</td>
              <td>${escapeHTML(review.userName || "Customer")}</td>
              <td>
                <span class="review-admin-stars">
                  ${"★".repeat(rating)}${"☆".repeat(5 - rating)}
                </span>
              </td>
              <td>${escapeHTML(review.text || "")}</td>
              <td>${escapeHTML(review.date || "-")}</td>
              <td class="action-buttons">
                <button type="button"
                  class="actionButton dangerButton"
                  data-action="delete-review"
                  data-review-id="${escapeHTML(reviewKey)}"
                  data-product-id="${escapeHTML(review.productId)}"
                  data-review-index="${review.reviewIndex}">
                  Delete
                </button>
              </td>
            </tr>
          `;
        }).join("")
      : `<tr><td colspan="6" class="noData">No Reviews Found</td></tr>`;
  }

  function deleteAdminReview(reviewId, productId, reviewIndex) {
    if (!productId) {
      alert("Product information is missing.");
      return;
    }

    if (!confirm("Are you sure you want to delete this review?")) {
      return;
    }

    const storageKey = `productReviews_${productId}`;
    let reviews;

    try {
      reviews = JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch {
      alert("Unable to read reviews.");
      return;
    }

    if (!Array.isArray(reviews)) {
      alert("Review data is invalid.");
      return;
    }

    const index = Number(reviewIndex);

    const updatedReviews = reviews.filter((review, currentIndex) => {
      const sameId =
        reviewId &&
        review.id !== undefined &&
        String(review.id) === String(reviewId);

      const sameIndex =
        Number.isInteger(index) && currentIndex === index;

      return !(sameId || sameIndex);
    });

    if (updatedReviews.length === reviews.length) {
      alert("Review was not found.");
      return;
    }

    if (!saveData(storageKey, updatedReviews)) return;

    loadReviews();
    alert("Review deleted successfully.");
  }


function renderSalesChart(analyticsOrders) {

    const canvas = $("salesChart");
    const emptyMessage = $("salesChartEmpty");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    /* Destroy previous chart if one exists */

    if (window.adminSalesChart) {
        window.adminSalesChart.destroy();
        window.adminSalesChart = null;
    }

    if (!analyticsOrders.length) {

        canvas.style.display = "none";

        if (emptyMessage) {
            emptyMessage.style.display = "flex";
        }

        return;
    }

    canvas.style.display = "block";

    if (emptyMessage) {
        emptyMessage.style.display = "none";
    }

    /* ==========================================
       CREATE DAILY SALES DATA
    ========================================== */

    const salesByDate = {};

    analyticsOrders.forEach((order) => {

        const rawDate =
            order.orderDate ||
            order.createdAt ||
            order.date;

        if (!rawDate) return;

        const date = new Date(rawDate);

        if (Number.isNaN(date.getTime())) {
            return;
        }

        const dateKey =
            date.toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short"
                }
            );

        if (!salesByDate[dateKey]) {
            salesByDate[dateKey] = 0;
        }

        salesByDate[dateKey] +=
            numberValue(order.total);
    });

    const labels =
        Object.keys(salesByDate);

    const values =
        Object.values(salesByDate);

    if (!labels.length) {

        canvas.style.display = "none";

        if (emptyMessage) {
            emptyMessage.style.display = "flex";
            emptyMessage.textContent =
                "No dated sales available.";
        }

        return;
    }

    /* ==========================================
       CREATE CHART
    ========================================== */

    if (typeof Chart === "undefined") {

        console.warn(
            "Chart.js is not loaded."
        );

        return;
    }

    window.adminSalesChart =
        new Chart(ctx, {

            type: "line",

            data: {

                labels,

                datasets: [
                    {
                        label: "Revenue",

                        data: values,

                        tension: 0.35,

                        fill: true,

                        borderWidth: 2,

                        pointRadius: 4,

                        pointHoverRadius: 6
                    }
                ]
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: true
                    }
                },

                scales: {

                    y: {

                        beginAtZero: true,

                        ticks: {

                            callback: (value) =>
                                `₹${Number(
                                    value
                                ).toLocaleString("en-IN")}`
                        }
                    }
                }
            }
        });
}


function loadAnalytics() {

  const counts = {
    pending: 0,
    processing: 0,
    shipped: 0,
    dispatched: 0,
    delivered: 0,
    cancelled: 0
  };

  let filteredOrders = [...orders];


  const periodSelect = $("analyticsPeriod");
  const period = periodSelect?.value || "all";

  if (period !== "all") {
    const days = Number(period);

    if (Number.isFinite(days) && days > 0) {
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

      filteredOrders = orders.filter((order) => {
        const orderDate =
          order.orderDate ||
          order.createdAt ||
          order.date ||
          order.updatedAt;

        if (!orderDate) return false;

        const timestamp = new Date(orderDate).getTime();

        return Number.isFinite(timestamp) && timestamp >= cutoff;
      });
    }
  }

  const totalRevenue = filteredOrders.reduce(
    (total, order) => total + numberValue(order.total),
    0
  );


  const totalOrders = filteredOrders.length;

  const averageOrderValue =
    totalOrders > 0
      ? totalRevenue / totalOrders
      : 0;


  filteredOrders.forEach((order) => {
    const status = String(
      order.status || "Pending"
    )
      .trim()
      .toLowerCase();

    if (counts[status] !== undefined) {
      counts[status]++;
    }
  });

  const completedOrders = counts.delivered;

  const completionRate =
    totalOrders > 0
      ? Math.round(
          (completedOrders / totalOrders) * 100
        )
      : 0;

  const sales = {};

  filteredOrders.forEach((order) => {

    const orderProducts = getOrderProducts(order);

    orderProducts.forEach((item) => {

      const productName =
        item.title ||
        item.name ||
        "Unknown Product";

      const quantity = numberValue(
        item.quantity ||
        item.qty ||
        1
      );

      sales[productName] =
        (sales[productName] || 0) +
        quantity;
    });

  });


  const topProducts = Object.entries(sales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  updateElements({

    analyticsRevenue:
      `₹${totalRevenue.toLocaleString("en-IN")}`,

    analyticsOrders:
      totalOrders,

    analyticsUsers:
      users.length,

    analyticsProducts:
      products.length,

    averageOrderValue:
      `₹${averageOrderValue.toLocaleString(
        "en-IN",
        {
          maximumFractionDigits: 2
        }
      )}`,

    completedOrders:
      completedOrders,

    completionRate:
      `${completionRate}% completion rate`

  });

  updateElements({

    pendingOrders:
      counts.pending,

    processingOrders:
      counts.processing,

    shippedOrders:
      counts.shipped,

    dispatchedOrders:
      counts.dispatched,

    deliveredOrders:
      counts.delivered,

    cancelledOrders:
      counts.cancelled

  });

  const inStockProducts = products.filter(
    (product) =>
      numberValue(product.stock) > 5
  ).length;

  const lowStockProducts = products.filter(
    (product) => {
      const stock = numberValue(product.stock);

      return stock > 0 && stock <= 5;
    }
  ).length;

  const outOfStockProducts = products.filter(
    (product) =>
      numberValue(product.stock) === 0
  ).length;


  updateElements({

    inStockProducts:
      inStockProducts,

    lowStockProducts:
      lowStockProducts,

    outOfStockProducts:
      outOfStockProducts,

    productStatusText:
      `${inStockProducts} in stock`

  });

  const customersWithOrders = new Set();

  filteredOrders.forEach((order) => {

    const email =
      order.userEmail ||
      order.customer?.email ||
      order.customerEmail ||
      order.email ||
      order.user?.email;

    if (email) {
      customersWithOrders.add(
        String(email).trim().toLowerCase()
      );
    }

  });


  const customerCount =
    users.length;

  const activeCustomerCount =
    customersWithOrders.size;

  const averageOrdersPerCustomer =
    customerCount > 0
      ? totalOrders / customerCount
      : 0;


  updateElements({

    analyticsCustomerCount:
      customerCount,

    customersWithOrders:
      activeCustomerCount,

    averageOrdersPerCustomer:
      averageOrdersPerCustomer.toFixed(2)

  });

  const bestSellingList =
    $("bestSellingProducts");

  if (bestSellingList) {

    bestSellingList.innerHTML =
      topProducts.length

        ? topProducts
            .map(
              ([name, quantity], index) => {

                const medals = [
                  "🥇",
                  "🥈",
                  "🥉"
                ];

                const rank =
                  medals[index] ||
                  `${index + 1}.`;

                return `
                  <li class="bestSellingItem">

                    <span class="bestSellingRank">
                      ${rank}
                    </span>

                    <span class="bestSellingName">
                      ${escapeHTML(name)}
                    </span>

                    <strong>
                      ${quantity} sold
                    </strong>

                  </li>
                `;
              }
            )
            .join("")

        : `
          <li class="analyticsEmpty">
            No sales yet
          </li>
        `;
  }

  const recentOrdersTable =
    $("recentOrdersTableBody");

  if (recentOrdersTable) {

    const recentOrders = [...filteredOrders]
      .sort((a, b) => {

        const dateA = new Date(
          a.orderDate ||
          a.createdAt ||
          a.date ||
          0
        ).getTime();

        const dateB = new Date(
          b.orderDate ||
          b.createdAt ||
          b.date ||
          0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);


    recentOrdersTable.innerHTML =
      recentOrders.length

        ? recentOrders
            .map((order, index) => {

              const customer =
                order.customer || {};

              const customerName =
                customer.fullName ||
                order.name ||
                order.userName ||
                "Guest";

              const orderId =
                order.orderId ||
                order.id ||
                order.orderNumber ||
                index + 1;

              const payment =
                order.paymentMethod ||
                order.payment ||
                "COD";

              const status =
                order.status ||
                "Pending";

              return `
                <tr>

                  <td>
                    <strong>
                      #${escapeHTML(orderId)}
                    </strong>
                  </td>

                  <td>
                    ${escapeHTML(customerName)}
                  </td>

                  <td>
                    ₹${numberValue(
                      order.total
                    ).toLocaleString("en-IN")}
                  </td>

                  <td>
                    ${escapeHTML(payment)}
                  </td>

                  <td>
                    ${formatDate(
                      order.orderDate ||
                      order.createdAt ||
                      order.date
                    )}
                  </td>

                  <td>
                    <span class="analyticsStatus ${normalizeCategory(status)}">
                      ${escapeHTML(status)}
                    </span>
                  </td>

                </tr>
              `;
            })
            .join("")

        : `
          <tr>
            <td
              colspan="6"
              class="noData">
              No Orders Found
            </td>
          </tr>
        `;
  }

  const categoryData = {};

  products.forEach((product) => {

    const category =
      product.category ||
      "Other";

    const normalized =
      String(category).trim();

    if (!categoryData[normalized]) {

      categoryData[normalized] = {
        products: 0,
        sales: 0
      };

    }

    categoryData[normalized].products++;

  });


  filteredOrders.forEach((order) => {

    getOrderProducts(order).forEach((item) => {

      const product =
        products.find(
          (product) =>
            String(product.id) ===
            String(
              item.productId ||
              item.id
            )
        );

      const category =
        product?.category ||
        item.category ||
        "Other";

      const normalized =
        String(category).trim();

      if (!categoryData[normalized]) {

        categoryData[normalized] = {
          products: 0,
          sales: 0
        };

      }

      categoryData[normalized].sales +=
        numberValue(
          item.quantity ||
          item.qty ||
          1
        );

    });

  });


  const categoryContainer =
    $("categoryAnalytics");

  if (categoryContainer) {

    const categoryEntries =
      Object.entries(categoryData)
        .sort(
          (a, b) =>
            b[1].sales - a[1].sales
        );


    categoryContainer.innerHTML =
      categoryEntries.length

        ? categoryEntries
            .map(
              ([category, data]) => `
                <div class="categoryAnalyticsItem">

                  <div class="categoryAnalyticsInfo">

                    <strong>
                      ${escapeHTML(
                        getCategoryLabel(
                          category
                        )
                      )}
                    </strong>

                    <small>
                      ${data.products}
                      product${
                        data.products === 1
                          ? ""
                          : "s"
                      }
                    </small>

                  </div>

                  <div class="categoryAnalyticsSales">
                    <strong>
                      ${data.sales}
                    </strong>

                    <span>
                      sold
                    </span>
                  </div>

                </div>
              `
            )
            .join("")

        : `
          <div class="analyticsEmpty">
            No category data available.
          </div>
        `;
  }

  renderSalesChart(filteredOrders);
}

  function deleteUser(index) {
    if (!users[index] || !confirm("Delete this user?")) return;

    users.splice(index, 1);

    if (saveData("users", users)) {
      pages.users = 1;
      refreshDashboard();
      loadUsers();
    }
  }

  function updateOrderStatus(index, status) {
    const order = orders[index];
    if (!order) return;

    const oldStatus = String(order.status || "Pending").trim();
    const newStatus = String(status || "").trim();

    if (!newStatus || oldStatus === newStatus) return;

    const customerEmail = String(
      order.userEmail ||
      order.customer?.email ||
      order.customerEmail ||
      order.email ||
      order.user?.email ||
      ""
    ).trim().toLowerCase();

    const orderId = String(
      order.orderId ||
      order.orderNumber ||
      order.id ||
      `#${index + 1}`
    );

    order.status = newStatus;
    order.updatedAt = new Date().toISOString();

    if (!saveData("orders", orders)) return;

    const notificationMap = {
      Processing: {
        title: "Order Processing",
        message: `Your order ${orderId} is being prepared.`,
        type: "info",
        icon: "⚙️"
      },
      Shipped: {
        title: "Order Shipped",
        message: `Your order ${orderId} has been shipped and is on the way.`,
        type: "info",
        icon: "🚚"
      },
      Dispatched: {
        title: "Order Dispatched",
        message: `Your order ${orderId} has been dispatched.`,
        type: "info",
        icon: "📦"
      },
      Delivered: {
        title: "Order Delivered",
        message: `Your order ${orderId} has been delivered successfully.`,
        type: "success",
        icon: "✅"
      },
      Cancelled: {
        title: "Order Cancelled",
        message: `Your order ${orderId} has been cancelled.`,
        type: "error",
        icon: "❌"
      }
    };

    const notification = notificationMap[newStatus];

    if (notification && customerEmail) {
      window.createNotificationForUser?.(
        customerEmail,
        notification.title,
        notification.message,
        notification.type,
        notification.icon
      );
    }

    if (notification) {
      window.createAdminNotification?.({
        type: "orderStatusChanged",
        title: notification.title,
        message: `Order ${orderId} status changed from ${oldStatus} to ${newStatus}.`,
        orderId,
        userEmail: customerEmail,
        icon: notification.icon
      });
    }

    refreshDashboard();
    loadOrders();
  }

  function deleteOrder(index) {
    if (!orders[index] || !confirm("Delete this order?")) return;

    orders.splice(index, 1);

    if (saveData("orders", orders)) {
      pages.orders = 1;
      refreshDashboard();
      loadOrders();
    }
  }

  function viewOrderDetails(index) {
    const order = orders[index];

    if (!order) {
      alert("Order not found.");
      return;
    }

    const customer = order.customer || {};
    const orderProducts = getOrderProducts(order);

    const productsHTML = orderProducts.length
      ? orderProducts.map((product) => `
          <div class="order-detail-product">
            <strong>${escapeHTML(
              product.title || product.name || "Unknown Product"
            )}</strong>
            <span>Quantity: ${numberValue(
              product.quantity || product.qty || 1
            )}</span>
            <span>Price: ₹${numberValue(product.price)}</span>
          </div>
        `).join("")
      : "<p>No product information</p>";

    const modalElement = document.createElement("div");

    modalElement.id = "orderDetailsModal";
    modalElement.className = "order-details-modal";

    modalElement.innerHTML = `
      <div class="order-details-box">
        <button type="button"
          class="modal-close"
          data-action="close-order">
          ×
        </button>

        <h2>Order #${escapeHTML(
          order.orderId ||
          order.id ||
          order.orderNumber ||
          index + 1
        )}</h2>

        <hr>
        <h3>Customer Information</h3>

        <p><strong>Name:</strong> ${escapeHTML(
          customer.fullName || order.name || order.userName || "Guest"
        )}</p>

        <p><strong>Email:</strong> ${escapeHTML(
          customer.email || order.userEmail || order.email || "-"
        )}</p>

        <p><strong>Phone:</strong> ${escapeHTML(
          customer.phone || order.phone || order.mobile || "-"
        )}</p>

        <p><strong>Address:</strong> ${escapeHTML(
          customer.address || "-"
        )}</p>

        <hr>
        <h3>Products Ordered</h3>
        ${productsHTML}

        <hr>
        <h3>Payment Information</h3>

        <p><strong>Payment Method:</strong> ${escapeHTML(
          order.paymentMethod || order.payment || "COD"
        )}</p>

        <p><strong>Total:</strong> ₹${numberValue(order.total)}</p>
        <p><strong>Order Date:</strong> ${formatDate(order.orderDate)}</p>
        <p><strong>Status:</strong> ${escapeHTML(
          order.status || "Pending"
        )}</p>

        <button type="button"
          class="actionButton"
          data-action="close-order">
          Close
        </button>
      </div>
    `;

    modalElement.addEventListener("click", (event) => {
      if (event.target === modalElement) modalElement.remove();
    });

    document.body.appendChild(modalElement);
  }

  function closeOrderDetails() {
    $("orderDetailsModal")?.remove();
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const { action, id, index, reviewId, productId, reviewIndex } =
      target.dataset;

    const actions = {
      "edit-product": () => editProduct(id),
      "delete-product": () => deleteProduct(id),
      "delete-user": () => deleteUser(Number(index)),
      "view-order": () => viewOrderDetails(Number(index)),
      "delete-order": () => deleteOrder(Number(index)),
      "close-order": closeOrderDetails,
      "delete-review": () =>
        deleteAdminReview(reviewId, productId, reviewIndex)
    };

    actions[action]?.();
  });

  document.addEventListener("change", (event) => {
    const element = event.target;

    if (element.dataset.action === "status-order") {
      updateOrderStatus(Number(element.dataset.index), element.value);
    }
  });

  Object.entries(menus).forEach(([name, menu]) => {
    menu?.addEventListener("click", () => openSection(name));
  });

  $("addProductBtn")?.addEventListener("click", () => {
    editID = null;
    clearProductForm();
    openProductForm();
  });

  $("saveProductBtn")?.addEventListener("click", saveProduct);
  $("cancelProductBtn")?.addEventListener("click", closeProductForm);

  $("productSearch")?.addEventListener("input", () => {
    pages.products = 1;
    loadProducts();
  });

  $("productCategoryFilter")?.addEventListener("change", () => {
    pages.products = 1;
    loadProducts();
  });

  $("productSort")?.addEventListener("change", () => {
    pages.products = 1;
    loadProducts();
  });

  fields.imageFile?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];

    if (!file || !file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      selectedImage = reader.result;

      if (preview) {
        preview.src = selectedImage;
        preview.style.display = "block";
      }
    };

    reader.readAsDataURL(file);
  });

  $("logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem("adminSession");
    window.location.href = "admin-login.html";
  });

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeProductForm();
  });

  Object.assign(window, {
    editProduct,
    deleteProduct,
    deleteUser,
    deleteOrder,
    updateOrderStatus,
    viewOrderDetails,
    closeOrderDetails,
    openSection,
    deleteAdminReview
  });

  addSectionControls();
  updateDashboard();
  loadAnalytics();
  updateDateTime();
  openSection("dashboard");

  setInterval(updateDateTime, 1000);
}

/* Dark mode */

const darkModeButton = $("darkModeBtn");

function applyDarkMode(enabled) {
  document.body.classList.toggle("dark-mode", enabled);

  if (darkModeButton) {
    darkModeButton.textContent = enabled ? "☀️" : "🌙";
  }
}

applyDarkMode(localStorage.getItem("darkMode") === "enabled");

darkModeButton?.addEventListener("click", () => {
  const enabled = !document.body.classList.contains("dark-mode");

  applyDarkMode(enabled);
  localStorage.setItem("darkMode", enabled ? "enabled" : "disabled");

  const settings = getAdminSettings();
  settings.darkMode = enabled;
  saveAdminSettings(settings);
});

/* Admin profile */

function getAdminProfile() {
  try {
    const profile = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.profile) || "null"
    );

    if (profile && typeof profile === "object") return profile;
  } catch (error) {
    console.error("Unable to load admin profile:", error);
  }

  return {
    name: "Administrator",
    email: "admin@miniamazon.com",
    role: "Super Admin",
    image:
      "https://ui-avatars.com/api/?name=Admin&background=ff9900&color=ffffff"
  };
}

function saveAdminProfileData(profile) {
  try {
    localStorage.setItem(
      STORAGE_KEYS.profile,
      JSON.stringify(profile)
    );
    return true;
  } catch {
    alert("Unable to save profile. Please try again.");
    return false;
  }
}

function updateDashboardAdminProfile(profile) {
  const container = document.querySelector(".adminProfile");
  if (!container) return;

  const image = container.querySelector("img");
  const name = container.querySelector("h4");
  const role = container.querySelector("small");

  if (image) image.src = profile.image || "";
  if (name) name.textContent = profile.name || "Administrator";
  if (role) role.textContent = profile.role || "Super Admin";
}

function loadAdminProfile() {
  const profile = getAdminProfile();
  const defaultImage =
    "https://ui-avatars.com/api/?name=Admin&background=ff9900&color=ffffff";

  const nameInput = $("adminName");
  const emailInput = $("adminEmail");
  const roleInput = $("adminRole");
  const profileImage = $("adminProfileImage");

  if (nameInput) nameInput.value = profile.name || "Administrator";
  if (emailInput) emailInput.value = profile.email || "";
  if (roleInput) roleInput.value = profile.role || "Super Admin";
  if (profileImage) profileImage.src = profile.image || defaultImage;

  updateDashboardAdminProfile(profile);
}

function saveProfileWithoutOTP(name, email) {
  const profile = {
    ...getAdminProfile(),
    name,
    email
  };

  if (!saveAdminProfileData(profile)) return;

  localStorage.setItem("adminLoginEmail", email);
  loadAdminProfile();
  alert("Admin profile updated successfully.");
}

/* Demo OTP system */

function generateAdminOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function saveAdminOTP(otp, type, target) {
  localStorage.setItem(STORAGE_KEYS.otp, otp);
  localStorage.setItem(
    STORAGE_KEYS.otpExpiry,
    String(Date.now() + 5 * 60 * 1000)
  );
  localStorage.setItem(STORAGE_KEYS.otpType, type);
  localStorage.setItem(STORAGE_KEYS.otpTarget, target || "");
}

function getAdminOTP() {
  const otp = localStorage.getItem(STORAGE_KEYS.otp);
  const expiry = Number(localStorage.getItem(STORAGE_KEYS.otpExpiry));

  if (!otp || !expiry || Date.now() >= expiry) {
    clearAdminOTP();
    return null;
  }

  return otp;
}

function clearAdminOTP() {
  Object.values(STORAGE_KEYS)
    .filter((key) => key.startsWith("adminDemoOTP"))
    .forEach((key) => localStorage.removeItem(key));
}

function showAdminOTPModal(type, target, callback) {
  document.getElementById("adminOTPModal")?.remove();

  const otp = generateAdminOTP();
  saveAdminOTP(otp, type, target);

  const otpModal = document.createElement("div");

  otpModal.id = "adminOTPModal";
  otpModal.className = "admin-otp-modal";

  otpModal.innerHTML = `
    <div class="admin-otp-box" role="dialog"
      aria-modal="true" aria-labelledby="adminOTPTitle">

      <button type="button"
        class="admin-otp-close"
        id="closeAdminOTP"
        aria-label="Close OTP dialog">
        ×
      </button>

      <div class="admin-otp-icon">🔐</div>

      <h2 id="adminOTPTitle">Verify OTP</h2>

      <p>A demo OTP has been generated for this action.</p>

      <div class="admin-demo-otp">${otp}</div>

      <small>
        This demo OTP expires in
        <strong id="adminOTPCountdown">05:00</strong>.
      </small>

      <input
        type="text"
        id="adminOTPInput"
        maxlength="6"
        inputmode="numeric"
        autocomplete="one-time-code"
        placeholder="Enter 6-digit OTP"
        aria-label="Enter OTP"
      >

      <button type="button"
        id="verifyAdminOTP"
        class="admin-otp-verify">
        Verify OTP
      </button>

      <p id="adminOTPMessage" class="admin-otp-message"></p>
    </div>
  `;

  document.body.appendChild(otpModal);

  const input = $("adminOTPInput");
  const verifyButton = $("verifyAdminOTP");
  const closeButton = $("closeAdminOTP");
  const message = $("adminOTPMessage");
  const countdown = $("adminOTPCountdown");

  let timer;

  const closeModal = () => {
    clearInterval(timer);
    clearAdminOTP();
    otpModal.remove();
  };

  const showMessage = (text, type = "error") => {
    if (!message) return;
    message.textContent = text;
    message.className = `admin-otp-message ${type}`;
  };

  const verifyOTP = () => {
    const savedOTP = getAdminOTP();
    const enteredOTP = input?.value.trim();

    if (!savedOTP) {
      showMessage("OTP expired. Please request a new OTP.");
      return;
    }

    if (!/^\d{6}$/.test(enteredOTP || "")) {
      showMessage("Enter the complete 6-digit OTP.");
      input?.focus();
      return;
    }

    if (enteredOTP !== savedOTP) {
      showMessage("Invalid OTP. Please try again.");
      input?.select();
      return;
    }

    const savedType = localStorage.getItem(STORAGE_KEYS.otpType);
    const savedTarget = localStorage.getItem(STORAGE_KEYS.otpTarget);

    clearInterval(timer);
    clearAdminOTP();
    otpModal.remove();

    callback(savedType, savedTarget);
  };

  const updateCountdown = () => {
    const expiry = Number(
      localStorage.getItem(STORAGE_KEYS.otpExpiry)
    );

    const remaining = Math.max(
      0,
      Math.ceil((expiry - Date.now()) / 1000)
    );

    const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
    const seconds = String(remaining % 60).padStart(2, "0");

    if (countdown) {
      countdown.textContent = `${minutes}:${seconds}`;
    }

    if (remaining <= 0) {
      clearInterval(timer);
      if (verifyButton) verifyButton.disabled = true;
      showMessage("OTP expired. Please close this dialog.", "error");
    }
  };

  input?.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
  });

  input?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") verifyOTP();
    if (event.key === "Escape") closeModal();
  });

  verifyButton?.addEventListener("click", verifyOTP);
  closeButton?.addEventListener("click", closeModal);

  otpModal.addEventListener("click", (event) => {
    if (event.target === otpModal) closeModal();
  });

  input?.focus();
  updateCountdown();
  timer = setInterval(updateCountdown, 1000);
}

function getAdminPassword() {
  return localStorage.getItem(STORAGE_KEYS.password) || "admin123";
}

function changeAdminPassword(password) {
  localStorage.setItem(STORAGE_KEYS.password, password);
  alert("Admin password changed successfully.");
}

$("saveAdminProfileBtn")?.addEventListener("click", () => {
  const nameInput = $("adminName");
  const emailInput = $("adminEmail");

  if (!nameInput || !emailInput) return;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();

  if (!name) {
    alert("Please enter admin name.");
    nameInput.focus();
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Please enter a valid admin email address.");
    emailInput.focus();
    return;
  }

  const currentEmail = getAdminProfile().email || "";

  if (email.toLowerCase() === currentEmail.toLowerCase()) {
    saveProfileWithoutOTP(name, email);
    return;
  }

  showAdminOTPModal("email", email, (type, target) => {
    if (type !== "email" || !target) {
      alert("Invalid OTP request.");
      return;
    }

    saveProfileWithoutOTP(name, target);
  });
});

$("adminProfileImageFile")?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];

  if (!file || !file.type.startsWith("image/")) {
    alert("Please select a valid image.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const profile = {
      ...getAdminProfile(),
      image: reader.result
    };

    if (saveAdminProfileData(profile)) {
      loadAdminProfile();
      alert("Profile picture updated successfully.");
    }
  };

  reader.readAsDataURL(file);
});

$("changeAdminPasswordBtn")?.addEventListener("click", () => {
  const currentInput = $("currentAdminPassword");
  const newInput = $("newAdminPassword");
  const confirmInput = $("confirmAdminPassword");

  if (!currentInput || !newInput || !confirmInput) return;

  const current = currentInput.value;
  const newPassword = newInput.value;
  const confirmPassword = confirmInput.value;

  if (current !== getAdminPassword()) {
    alert("Current password is incorrect.");
    currentInput.focus();
    return;
  }

  if (newPassword.length < 6) {
    alert("New password must be at least 6 characters.");
    newInput.focus();
    return;
  }

  if (newPassword !== confirmPassword) {
    alert("New passwords do not match.");
    confirmInput.focus();
    return;
  }

  showAdminOTPModal("password", "", (type) => {
    if (type !== "password") {
      alert("Invalid OTP request.");
      return;
    }

    changeAdminPassword(newPassword);
    currentInput.value = "";
    newInput.value = "";
    confirmInput.value = "";
  });
});

/* Admin settings */

function getAdminSettings() {
  try {
    const settings = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.settings) || "null"
    );

    if (settings && typeof settings === "object") {
      return {
        darkMode: Boolean(settings.darkMode),
        notifications:
          settings.notifications !== false
      };
    }
  } catch (error) {
    console.error("Unable to load admin settings:", error);
  }

  return {
    darkMode: false,
    notifications: true
  };
}

function saveAdminSettings(settings) {
  localStorage.setItem(
    STORAGE_KEYS.settings,
    JSON.stringify(settings)
  );
}

function loadAdminSettings() {
  const settings = getAdminSettings();

  const darkModeSetting = $("adminDarkModeSetting");
  const notificationSetting = $("adminNotificationSetting");

  if (darkModeSetting) {
    darkModeSetting.checked = settings.darkMode;
  }

  if (notificationSetting) {
    notificationSetting.checked = settings.notifications;
  }
}


$("analyticsPeriod")?.addEventListener("change", () => {
    loadAnalytics();
});

$("viewAllAnalyticsOrders")?.addEventListener(
    "click",
    () => {
        openSection("orders");
    }
);
$("adminDarkModeSetting")?.addEventListener("change", (event) => {
  const enabled = event.target.checked;
  const settings = getAdminSettings();

  settings.darkMode = enabled;
  saveAdminSettings(settings);
  applyDarkMode(enabled);
  localStorage.setItem("darkMode", enabled ? "enabled" : "disabled");
});

$("adminNotificationSetting")?.addEventListener("change", (event) => {
  const enabled = event.target.checked;
  const settings = getAdminSettings();

  settings.notifications = enabled;
  saveAdminSettings(settings);

  localStorage.setItem(
    "adminNotificationsEnabled",
    enabled ? "true" : "false"
  );
});

/* Header profile dropdown */

function loadAdminHeaderProfile() {
  const profile = getAdminProfile();
  const name = profile.name || "Administrator";
  const image =
    profile.image ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      name
    )}&background=ff9900&color=ffffff`;

  const profileName = $("adminProfileName");
  const dropdownName = $("dropdownProfileName");
  const profileImage = $("adminProfileImage");
  const dropdownImage = $("dropdownProfileImage");

  if (profileName) profileName.textContent = name;
  if (dropdownName) dropdownName.textContent = name;
  if (profileImage) profileImage.src = image;
  if (dropdownImage) dropdownImage.src = image;
}

const adminProfileButton = $("adminProfileBtn");
const adminProfileWrapper = document.querySelector(
  ".adminProfileWrapper"
);

adminProfileButton?.addEventListener("click", (event) => {
  event.stopPropagation();
  adminProfileWrapper?.classList.toggle("open");
});

document.addEventListener("click", (event) => {
  if (
    adminProfileWrapper &&
    !adminProfileWrapper.contains(event.target)
  ) {
    adminProfileWrapper.classList.remove("open");
  }

  const passwordToggle = event.target.closest(".password-toggle");
  if (!passwordToggle) return;

  const input = $(passwordToggle.dataset.passwordTarget);
  if (!input) return;

  const icon = passwordToggle.querySelector("i");
  const showing = input.type === "password";

  input.type = showing ? "text" : "password";

  icon?.classList.toggle("fa-eye", !showing);
  icon?.classList.toggle("fa-eye-slash", showing);

  passwordToggle.setAttribute(
    "aria-label",
    showing ? "Hide password" : "Show password"
  );
});

$("profileSettingsBtn")?.addEventListener("click", () => {
  adminProfileWrapper?.classList.remove("open");
  window.openSection?.("profile");
});

$("profileDashboardBtn")?.addEventListener("click", () => {
  adminProfileWrapper?.classList.remove("open");
  window.openSection?.("dashboard");
});

$("profileLogoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem("adminSession");
  window.location.href = "admin-login.html";
});
/* ==========================================
   MOBILE DASHBOARD QUICK ACTIONS
========================================== */

const mobileProductsBtn =
    document.getElementById("mobileProductsBtn");

const mobileOrdersBtn =
    document.getElementById("mobileOrdersBtn");

const mobileUsersBtn =
    document.getElementById("mobileUsersBtn");

const mobileAnalyticsBtn =
    document.getElementById("mobileAnalyticsBtn");


if (mobileProductsBtn) {

    mobileProductsBtn.addEventListener("click", function () {

        document.getElementById("productsMenu")?.click();

    });

}


if (mobileOrdersBtn) {

    mobileOrdersBtn.addEventListener("click", function () {

        document.getElementById("ordersMenu")?.click();

    });

}


if (mobileUsersBtn) {

    mobileUsersBtn.addEventListener("click", function () {

        document.getElementById("usersMenu")?.click();

    });

}


if (mobileAnalyticsBtn) {

    mobileAnalyticsBtn.addEventListener("click", function () {

        document.getElementById("analyticsMenu")?.click();

    });

}
loadAdminProfile();
loadAdminSettings();
loadAdminHeaderProfile();