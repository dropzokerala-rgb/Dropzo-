const http = require("http");
const fs = require("fs");
const path = require("path");
const { createId, readStore, writeStore } = require("./store");

const PORT = process.env.PORT || 5050;
const USER_PORT = process.env.USER_PORT || 5101;
const RIDER_PORT = process.env.RIDER_PORT || 5102;
const ADMIN_PORT = process.env.ADMIN_PORT || 5103;
const ADMIN_FILE = path.join(__dirname, "public", "index.html");
const USER_FILE = path.join(__dirname, "public", "user.html");
const RIDER_FILE = path.join(__dirname, "public", "rider.html");
const HOME_FILE = path.join(__dirname, "public", "home.html");
const APP_CONFIG_FILE = path.join(__dirname, "public", "app-config.js");
const ALLOWED_STATUSES = ["pending", "accepted", "picked", "out_for_delivery", "delivered"];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

function sendHtml(res, statusCode, html) {
  res.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

function sendJavascript(res, statusCode, code) {
  res.writeHead(statusCode, { "Content-Type": "application/javascript; charset=utf-8" });
  res.end(code);
}

function notFound(res) {
  sendJson(res, 404, { message: "Not found" });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function serveFile(res, filePath) {
  fs.readFile(filePath, "utf8", (error, html) => {
    if (error) {
      sendHtml(res, 500, "<h1>Unable to load page</h1>");
      return;
    }
    sendHtml(res, 200, html);
  });
}

function serveJavascriptFile(res, filePath) {
  fs.readFile(filePath, "utf8", (error, code) => {
    if (error) {
      sendJavascript(res, 500, "console.error('Unable to load script');");
      return;
    }
    sendJavascript(res, 200, code);
  });
}

function sortOrders(orders) {
  return [...orders].sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
}

function filterOrders(orders, url) {
  const customerPhone = url.searchParams.get("customerPhone");
  const riderId = url.searchParams.get("riderId");
  const userId = url.searchParams.get("userId");
  const status = url.searchParams.get("status");

  return sortOrders(orders).filter((order) => {
    if (customerPhone && order.customerPhone !== customerPhone) {
      return false;
    }

    if (userId && order.userId !== userId) {
      return false;
    }

    if (riderId) {
      if (riderId === "unassigned" && order.riderId) {
        return false;
      }

      if (riderId !== "unassigned" && order.riderId !== riderId) {
        return false;
      }
    }

    if (status && order.status !== status) {
      return false;
    }

    return true;
  });
}

function handleGetOrders(url, res) {
  const store = readStore();
  sendJson(res, 200, { orders: filterOrders(store.orders, url) });
}

function handleGetOrder(orderId, res) {
  const store = readStore();
  const order = store.orders.find((entry) => entry.id === orderId);

  if (!order) {
    notFound(res);
    return;
  }

  sendJson(res, 200, { order });
}

async function handleLogin(req, res) {
  const body = await readBody(req);
  const { role, name, phone } = body;

  if (!role || !phone) {
    sendJson(res, 400, { message: "role and phone are required." });
    return;
  }

  const store = readStore();
  const collectionName = role === "rider" ? "riders" : "users";
  const existing = store[collectionName].find((entry) => entry.phone === phone);
  const idPrefix = role === "rider" ? "rider" : "user";
  const fallbackName = role === "rider" ? `Rider ${phone.slice(-4)}` : `User ${phone.slice(-4)}`;

  const record = existing || {
    id: createId(idPrefix),
    name: name || fallbackName,
    phone
  };

  record.name = name || record.name || fallbackName;
  record.phone = phone;

  if (!existing) {
    store[collectionName].push(record);
  }

  writeStore(store);
  sendJson(res, 200, { user: { ...record, role } });
}

async function handleCreateOrder(req, res) {
  const body = await readBody(req);
  const {
    userId,
    customerName,
    customerPhone,
    itemName,
    shopPreference,
    deliveryAddress
  } = body;

  if (!userId || !customerName || !customerPhone || !itemName || !shopPreference || !deliveryAddress) {
    sendJson(res, 400, { message: "userId, customerName, customerPhone, itemName, shopPreference, and deliveryAddress are required." });
    return;
  }

  const store = readStore();
  const now = new Date().toISOString();
  const order = {
    id: createId("ord"),
    userId,
    customerName,
    customerPhone,
    itemName,
    shopPreference,
    deliveryAddress,
    estimatedFee: Number(body.estimatedFee || 59),
    status: "pending",
    riderId: "",
    riderName: "",
    createdAt: now,
    updatedAt: now
  };

  if (!store.users.find((entry) => entry.id === userId || entry.phone === customerPhone)) {
    store.users.push({
      id: userId,
      name: customerName,
      phone: customerPhone
    });
  }

  store.orders.unshift(order);
  writeStore(store);
  sendJson(res, 201, { order });
}

async function handleUpdateOrder(req, res, orderId) {
  const body = await readBody(req);
  const store = readStore();
  const order = store.orders.find((entry) => entry.id === orderId);

  if (!order) {
    notFound(res);
    return;
  }

  if (body.status && !ALLOWED_STATUSES.includes(body.status)) {
    sendJson(res, 400, { message: "Invalid status" });
    return;
  }

  if (body.riderId && !body.riderName) {
    const knownRider = store.riders.find((entry) => entry.id === body.riderId);
    if (knownRider) {
      body.riderName = knownRider.name;
      body.riderPhone = knownRider.phone;
    }
  }

  order.status = body.status || order.status;
  order.riderId = body.riderId !== undefined ? body.riderId : order.riderId;
  order.riderName = body.riderName !== undefined ? body.riderName : order.riderName;
  order.updatedAt = new Date().toISOString();

  if (order.riderId && order.riderName && !store.riders.find((entry) => entry.id === order.riderId)) {
    store.riders.push({
      id: order.riderId,
      name: order.riderName,
      phone: body.riderPhone || ""
    });
  }

  writeStore(store);
  sendJson(res, 200, { order });
}

function handleMeta(res) {
  const store = readStore();
  sendJson(res, 200, { estimatedFee: 59, riders: store.riders });
}

const apiServer = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  try {
    if (req.method === "GET" && url.pathname === "/") {
      serveFile(res, HOME_FILE);
      return;
    }

    if (req.method === "GET" && url.pathname === "/app-config.js") {
      serveJavascriptFile(res, APP_CONFIG_FILE);
      return;
    }

    if (req.method === "GET" && url.pathname === "/health") {
      sendJson(res, 200, { ok: true, port: PORT });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/auth/login") {
      await handleLogin(req, res);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/meta") {
      handleMeta(res);
      return;
    }

    if (req.method === "GET" && (url.pathname === "/orders" || url.pathname === "/api/orders")) {
      handleGetOrders(url, res);
      return;
    }

    if (req.method === "POST" && (url.pathname === "/order" || url.pathname === "/api/orders")) {
      await handleCreateOrder(req, res);
      return;
    }

    const orderGetMatch = url.pathname.match(/^\/(?:api\/orders|order)\/([^/]+)$/);
    if (req.method === "GET" && orderGetMatch) {
      handleGetOrder(orderGetMatch[1], res);
      return;
    }

    const orderUpdateMatch = url.pathname.match(/^\/(?:order|api\/orders)\/([^/]+)$/);
    if ((req.method === "PUT" || req.method === "PATCH") && orderUpdateMatch) {
      await handleUpdateOrder(req, res, orderUpdateMatch[1]);
      return;
    }

    const legacyStatusMatch = url.pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
    if ((req.method === "PUT" || req.method === "PATCH") && legacyStatusMatch) {
      await handleUpdateOrder(req, res, legacyStatusMatch[1]);
      return;
    }

    const legacyAssignMatch = url.pathname.match(/^\/api\/orders\/([^/]+)\/assign$/);
    if ((req.method === "PUT" || req.method === "PATCH") && legacyAssignMatch) {
      await handleUpdateOrder(req, res, legacyAssignMatch[1]);
      return;
    }

    const legacyDecisionMatch = url.pathname.match(/^\/api\/orders\/([^/]+)\/rider-decision$/);
    if ((req.method === "PUT" || req.method === "PATCH") && legacyDecisionMatch) {
      const body = await readBody(req);
      const store = readStore();
      const order = store.orders.find((entry) => entry.id === legacyDecisionMatch[1]);
      const rider = store.riders.find((entry) => entry.id === body.riderId);

      if (!order || !rider) {
        sendJson(res, 400, { message: "Order or rider not found" });
        return;
      }

      if (body.decision === "accept") {
        order.status = "accepted";
        order.riderId = rider.id;
        order.riderName = rider.name;
      } else {
        order.status = "pending";
        order.riderId = "";
        order.riderName = "";
      }

      order.updatedAt = new Date().toISOString();
      writeStore(store);
      sendJson(res, 200, { order });
      return;
    }

    notFound(res);
  } catch (error) {
    sendJson(res, 500, { message: error.message || "Server error" });
  }
});

function createPageServer(filePath, label) {
  return http
    .createServer((req, res) => {
      if (req.url === "/app-config.js") {
        serveJavascriptFile(res, APP_CONFIG_FILE);
        return;
      }

      serveFile(res, filePath);
    })
    .listen(label.port, () => {
      console.log(`${label.name} running on http://localhost:${label.port}`);
    });
}

apiServer.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});

createPageServer(USER_FILE, { name: "User web", port: USER_PORT });
createPageServer(RIDER_FILE, { name: "Rider web", port: RIDER_PORT });
createPageServer(ADMIN_FILE, { name: "Admin panel", port: ADMIN_PORT });
