const fs = require("fs");
const path = require("path");

const dataDir = process.env.DATA_DIR || path.join(__dirname, "data");
const dataFile = path.join(dataDir, "orders.json");

function ensureStoreFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(
      dataFile,
      JSON.stringify(
        {
          orders: [],
          riders: [],
          users: []
        },
        null,
        2
      )
    );
  }
}

function readStore() {
  ensureStoreFile();
  const raw = fs.readFileSync(dataFile, "utf8");
  return JSON.parse(raw);
}

function writeStore(data) {
  ensureStoreFile();
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

function sanitizeOrder(order) {
  return {
    ...order,
    estimatedFee: Number(order.estimatedFee || 59)
  };
}

module.exports = {
  createId,
  readStore,
  sanitizeOrder,
  writeStore
};
