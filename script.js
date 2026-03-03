const orders = [
  { product: "Enerji İçeceği 250ml", orderCode: "SIP-2026-0145", customer: "GK (Geleneksel Kanal)", deliveryDate: "2026-03-01", plannedDate: "2026-03-01", shippedQty: 1200, plannedQty: 1200, warehouse: "1100 Ana Depo", production: "Kocaeli Fabrika", rootCause: "-", action: "Standart süreç korunmalı" },
  { product: "Meyve Suyu Karışık 1L", orderCode: "SIP-2026-0146", customer: "A101", deliveryDate: "2026-03-02", plannedDate: "2026-03-01", shippedQty: 900, plannedQty: 1000, warehouse: "Yan Depo 1", production: "Manisa Üretim", rootCause: "Üretim kapasite sapması", action: "Kritik SKU için emniyet stoğu + kapasite dengeleme" },
  { product: "Soğuk Çay Şeftali 500ml", orderCode: "SIP-2026-0147", customer: "BİM", deliveryDate: "2026-03-03", plannedDate: "2026-03-03", shippedQty: 800, plannedQty: 800, warehouse: "Yan Depo 2", production: "Ankara Üretim", rootCause: "-", action: "Performans korunmalı" },
  { product: "Maden Suyu 6'lı", orderCode: "SIP-2026-0148", customer: "ŞOK", deliveryDate: "2026-03-04", plannedDate: "2026-03-04", shippedQty: 430, plannedQty: 500, warehouse: "Yan Depo 3", production: "Tekirdağ Üretim", rootCause: "Hammadde tedarik gecikmesi", action: "Alternatif tedarikçi + erken uyarı" },
  { product: "Limonata 1L", orderCode: "SIP-2026-0149", customer: "MİGROS", deliveryDate: "2026-03-06", plannedDate: "2026-03-05", shippedQty: 620, plannedQty: 700, warehouse: "Yan Depo 4", production: "Adana Üretim", rootCause: "Sevkiyat planlaması zayıf", action: "Rota optimizasyonu ve çıkış slot yönetimi" },
  { product: "Ayran 200ml", orderCode: "SIP-2026-0150", customer: "A101", deliveryDate: "2026-03-05", plannedDate: "2026-03-05", shippedQty: 1500, plannedQty: 1500, warehouse: "Yan Depo 5", production: "Konya Üretim", rootCause: "-", action: "Performans korunmalı" },
  { product: "Soda 330ml", orderCode: "SIP-2026-0151", customer: "MİGROS", deliveryDate: "2026-03-07", plannedDate: "2026-03-06", shippedQty: 760, plannedQty: 900, warehouse: "Yan Depo 6", production: "Bursa Üretim", rootCause: "Talep artışı yanlış tahmin", action: "Tahmin modelinde kampanya etkisi parametresi" },
  { product: "Kola 1L", orderCode: "SIP-2026-0152", customer: "BİM", deliveryDate: "2026-03-08", plannedDate: "2026-03-08", shippedQty: 980, plannedQty: 980, warehouse: "1100 Ana Depo", production: "Kocaeli Fabrika", rootCause: "-", action: "Performans korunmalı" },
];

const bullwhipSeries = [
  { week: "H1", value: 88 },
  { week: "H2", value: 92 },
  { week: "H3", value: 85 },
  { week: "H4", value: 90 },
  { week: "H5", value: 94 },
  { week: "H6", value: 87 },
  { week: "H7", value: 91 },
  { week: "H8", value: 89 },
];

function formatDate(value) { return new Date(value).toLocaleDateString("tr-TR"); }
function isOnTime(order) { return new Date(order.deliveryDate) <= new Date(order.plannedDate); }
function isInFull(order) { return order.shippedQty >= order.plannedQty; }
function isOtif(order) { return isOnTime(order) && isInFull(order); }
function percent(part, total) { return total ? `${Math.round((part / total) * 100)}%` : "0%"; }

function levelClass(rate) {
  if (rate >= 95) return "level-good";
  if (rate >= 85) return "level-medium";
  return "level-low";
}

function renderKpis() {
  const total = orders.length;
  document.getElementById("otifValue").textContent = percent(orders.filter(isOtif).length, total);
  document.getElementById("onTimeValue").textContent = percent(orders.filter(isOnTime).length, total);
  document.getElementById("inFullValue").textContent = percent(orders.filter(isInFull).length, total);

  const sumPlan = orders.reduce((a, b) => a + b.plannedQty, 0);
  const sumShipped = orders.reduce((a, b) => a + b.shippedQty, 0);
  document.getElementById("supplyMatchValue").textContent = percent(sumShipped, sumPlan);
}

function renderBullwhipChart() {
  const chart = document.getElementById("bullwhipChart");
  chart.innerHTML = "";
  bullwhipSeries.forEach((item) => {
    const el = document.createElement("div");
    el.className = "bar-item";
    el.innerHTML = `<div class="bar-value">${item.value}%</div><div class="bar" style="height:${Math.max(item.value * 1.4, 10)}px"></div><div class="bar-label">${item.week}</div>`;
    chart.appendChild(el);
  });
}

function renderOrdersTable() {
  const body = document.getElementById("ordersBody");
  body.innerHTML = "";
  orders.forEach((order) => {
    const otif = isOtif(order);
    const row = document.createElement("tr");
    row.innerHTML = `<td>${order.product}</td><td>${order.orderCode}</td><td>${order.customer}</td><td>${formatDate(order.deliveryDate)}</td><td>${formatDate(order.plannedDate)}</td><td>${order.shippedQty}</td><td>${order.plannedQty}</td><td>${order.warehouse}</td><td>${order.production}</td><td><span class="status ${otif ? "status-ok" : "status-warn"}">${otif ? "OTIF Uygun" : "Gecikme / Eksik"}</span></td>`;
    body.appendChild(row);
  });
}

function renderWarehouseOtif() {
  const targetWarehouses = ["1100 Ana Depo", "Yan Depo 1", "Yan Depo 2", "Yan Depo 3", "Yan Depo 4", "Yan Depo 5", "Yan Depo 6"];
  const wrapper = document.getElementById("warehouseCards");
  wrapper.innerHTML = "";
  targetWarehouses.forEach((warehouse) => {
    const list = orders.filter((o) => o.warehouse === warehouse);
    const rate = list.length ? Math.round((list.filter(isOtif).length / list.length) * 100) : 0;
    const card = document.createElement("article");
    card.className = "warehouse-card";
    card.innerHTML = `<strong>${warehouse}</strong><span class="warehouse-rate ${levelClass(rate)}">${rate}%</span><small>${list.length} sipariş</small>`;
    wrapper.appendChild(card);
  });
}

function renderCustomerOtif() {
  const grouped = orders.reduce((acc, order) => ((acc[order.customer] ??= []).push(order), acc), {});
  const rows = Object.entries(grouped).map(([customer, list]) => ({ customer, total: list.length, rate: Math.round((list.filter(isOtif).length / list.length) * 100) })).sort((a, b) => a.rate - b.rate);

  const body = document.getElementById("customerBody");
  body.innerHTML = "";
  rows.forEach((row) => {
    const level = row.rate >= 95 ? "Yüksek" : row.rate >= 85 ? "Orta" : "Düşük";
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${row.customer}</td><td>${row.total}</td><td class="${levelClass(row.rate)}">${row.rate}%</td><td>${level}</td>`;
    body.appendChild(tr);
  });
}

function renderRootCauseActions() {
  const list = document.getElementById("rootCauseList");
  list.innerHTML = "";
  orders.filter((o) => !isOtif(o)).forEach((order) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${order.product} - ${order.customer}</strong><br/>Kök neden: ${order.rootCause}<br/>Aksiyon: ${order.action}`;
    list.appendChild(li);
  });
}

function renderProductOptions() {
  const select = document.getElementById("productSelect");
  select.innerHTML = [...new Set(orders.map((o) => o.product))].map((p) => `<option value="${p}">${p}</option>`).join("");
}

function renderProductDetail(productName) {
  const list = orders.filter((o) => o.product === productName);
  const total = list.length;
  document.getElementById("productOtif").textContent = percent(list.filter(isOtif).length, total);
  document.getElementById("productOnTime").textContent = percent(list.filter(isOnTime).length, total);
  document.getElementById("productInFull").textContent = percent(list.filter(isInFull).length, total);
  document.getElementById("productSupply").textContent = percent(list.reduce((a, b) => a + b.shippedQty, 0), list.reduce((a, b) => a + b.plannedQty, 0));

  const body = document.getElementById("productOrdersBody");
  body.innerHTML = "";
  list.forEach((order) => {
    const otifStatus = isOtif(order);
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${order.orderCode}</td><td>${order.customer}</td><td>${order.plannedQty}</td><td>${order.shippedQty}</td><td>${formatDate(order.deliveryDate)} / ${formatDate(order.plannedDate)}</td><td><span class="status ${otifStatus ? "status-ok" : "status-warn"}">${otifStatus ? "OTIF Uygun" : "Gecikme / Eksik"}</span></td>`;
    body.appendChild(tr);
  });

  const worst = list.find((o) => !isOtif(o)) || list[0];
  document.getElementById("productRootCause").innerHTML = `<strong>Kök Neden:</strong> ${worst.rootCause}<br/><strong>Önerilen Aksiyon:</strong> ${worst.action}<br/><strong>Üretim Yeri:</strong> ${worst.production}<br/><strong>Depo:</strong> ${worst.warehouse}<br/><strong>Müşteri:</strong> ${worst.customer}`;
}

function renderCustomerOptions() {
  const select = document.getElementById("customerSelect");
  const fixedCustomers = ["GK (Geleneksel Kanal)", "A101", "BİM", "ŞOK", "MİGROS"];
  select.innerHTML = fixedCustomers.map((c) => `<option value="${c}">${c}</option>`).join("");
}

function renderCustomerDetail(customerName) {
  const list = orders.filter((o) => o.customer === customerName);
  const total = list.length;
  document.getElementById("customerOtif").textContent = percent(list.filter(isOtif).length, total);
  document.getElementById("customerOnTime").textContent = percent(list.filter(isOnTime).length, total);
  document.getElementById("customerInFull").textContent = percent(list.filter(isInFull).length, total);
  document.getElementById("customerSupply").textContent = percent(list.reduce((a, b) => a + b.shippedQty, 0), list.reduce((a, b) => a + b.plannedQty, 0));

  const body = document.getElementById("customerOrdersBody");
  body.innerHTML = "";
  list.forEach((order) => {
    const tr = document.createElement("tr");
    const otifStatus = isOtif(order);
    tr.innerHTML = `<td>${order.orderCode}</td><td>${order.product}</td><td>${order.plannedQty} / ${order.shippedQty}</td><td>${formatDate(order.deliveryDate)} / ${formatDate(order.plannedDate)}</td><td>${order.warehouse}</td><td><span class="status ${otifStatus ? "status-ok" : "status-warn"}">${otifStatus ? "OTIF Uygun" : "Gecikme / Eksik"}</span></td>`;
    body.appendChild(tr);
  });

  const low = list.filter((o) => !isOtif(o));
  const detail = low.length
    ? low.map((o) => `<li><strong>${o.product}</strong>: ${o.rootCause} → ${o.action}</li>`).join("")
    : "<li><strong>Bu müşteride düşük OTIF sipariş yok.</strong></li>";
  document.getElementById("customerRootCause").innerHTML = `<strong>${customerName}</strong> için öncelikli aksiyonlar:<ul>${detail}</ul>`;
}

function setupTabs() {
  const tabs = document.querySelectorAll(".tab");
  const screens = document.querySelectorAll(".screen");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      screens.forEach((s) => s.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.target).classList.add("active");
    });
  });
}

function init() {
  renderKpis();
  renderBullwhipChart();
  renderOrdersTable();
  renderWarehouseOtif();
  renderCustomerOtif();
  renderRootCauseActions();
  renderProductOptions();
  renderCustomerOptions();

  const productSelect = document.getElementById("productSelect");
  renderProductDetail(productSelect.value);
  productSelect.addEventListener("change", (event) => renderProductDetail(event.target.value));

  const customerSelect = document.getElementById("customerSelect");
  renderCustomerDetail(customerSelect.value);
  customerSelect.addEventListener("change", (event) => renderCustomerDetail(event.target.value));

  setupTabs();
}

init();
