#!/usr/bin/env node
/**
 * ShopPulse demo-data generator.
 *
 *   node scripts/generate-data.mjs          (or: npm run data)
 *
 * Writes the same dataset to:
 *   src/assets/static/data/data.json   static source read by services/api.js (CONFIG.source = "json")
 *   db.json                            json-server database (npm run api, CONFIG.source = "api")
 *
 * Everything is seeded, so the output is identical on every run. Aggregates (kpis, revenueByMonth,
 * categories, product.sold, customer.orders/lifetimeValue) are computed from the orders ledger,
 * so the numbers in the UI always add up. All names and figures are synthetic.
 */
import { writeFileSync, mkdirSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const SEED = 20261130
const END = Date.UTC(2026, 10, 30, 18, 29, 59) // 30 Nov 2026 23:59:59 IST
const DAY = 86_400_000
const IST = 5.5 * 3_600_000

// ---------------------------------------------------------------- seeded random helpers
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(SEED)
const between = (min, max) => min + rand() * (max - min)
const int = (min, max) => Math.floor(between(min, max + 1))
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const weighted = (entries) => {
  const total = entries.reduce((s, [, w]) => s + w, 0)
  let r = rand() * total
  for (const [value, w] of entries) { if ((r -= w) <= 0) return value }
  return entries[entries.length - 1][0]
}
const round = (n, step = 1) => Math.round(n / step) * step

/** ISO timestamp in IST with an explicit +05:30 offset */
function istIso(ms) {
  const d = new Date(ms + IST)
  const p = (n) => String(n).padStart(2, "0")
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}T${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:00+05:30`
}
const istDate = (ms) => istIso(ms).slice(0, 10)
const istMonth = (ms) => istIso(ms).slice(0, 7)

// ---------------------------------------------------------------- catalogue
const categories = [
  { id: "skincare", name: "Skincare" },
  { id: "haircare", name: "Haircare" },
  { id: "bath-body", name: "Bath & Body" },
  { id: "wellness", name: "Wellness" },
  { id: "makeup", name: "Makeup" },
  { id: "home", name: "Home Fragrance" },
]

const catalogue = {
  skincare: [["Vitamin C Serum 30ml", 699], ["Niacinamide 10% Serum", 549], ["Ceramide Moisturiser 50g", 599], ["Kumkumadi Face Oil 15ml", 899], ["SPF 50 Sunscreen Gel", 449], ["Gentle Foaming Cleanser", 349], ["Rice Water Toner 150ml", 399], ["Retinol Night Cream", 799]],
  haircare: [["Onion & Bhringraj Hair Oil", 399], ["Rosemary Scalp Serum", 649], ["Keratin Repair Shampoo", 449], ["Hibiscus Conditioner", 429], ["Anti-Dandruff Tonic", 499], ["Argan Hair Mask 200g", 599], ["Wooden Neem Comb", 249]],
  "bath-body": [["Ubtan Body Scrub", 449], ["Sandalwood Body Lotion", 399], ["Charcoal Soap Bar (3 pack)", 299], ["Coconut Body Wash", 349], ["Shea Foot Cream", 299], ["Rose Bath Salts", 379], ["Kokum Lip Balm", 199]],
  wellness: [["Ashwagandha Gummies", 599], ["Plant Protein (Chocolate) 1kg", 1899], ["Biotin Hair Gummies", 649], ["Apple Cider Vinegar Tablets", 499], ["Turmeric & Ginger Shots", 899], ["Magnesium Sleep Tea", 449], ["Collagen Builder Powder", 1299]],
  makeup: [["Matte Liquid Lipstick", 499], ["Kajal Pencil Smudgeproof", 249], ["Tinted Lip & Cheek Balm", 399], ["Hydrating BB Cream", 549], ["Brow Shaping Gel", 349], ["Setting Mist 100ml", 449]],
  home: [["Mogra Soy Candle", 799], ["Vetiver Reed Diffuser", 1199], ["Masala Chai Room Spray", 499], ["Jasmine Incense Cones", 299], ["Lemongrass Essential Oil", 449]],
}

const products = []
let pid = 1001
for (const cat of categories) {
  for (const [name, price] of catalogue[cat.id]) {
    const reorderLevel = pick([30, 40, 50, 60, 75])
    products.push({
      id: `P-${pid}`,
      name,
      category: cat.id,
      price,
      stock: 0,
      reorderLevel,
      sold: 0,
      rating: Math.round(between(3.7, 4.9) * 10) / 10,
      reviews: int(40, 2400),
      image: `assets/static/images/products/P-${pid}.webp`,
      popularity: between(0.4, 2.2),
    })
    pid++
  }
}

// ---------------------------------------------------------------- customers
const firstNames = ["Aisha", "Rohan", "Priya", "Arjun", "Sneha", "Vikram", "Ananya", "Kabir", "Meera", "Aditya", "Ishita", "Rahul", "Diya", "Karan", "Pooja", "Siddharth", "Nisha", "Aman", "Kavya", "Farhan", "Tanvi", "Nikhil", "Riya", "Harsh", "Zara", "Varun", "Neha", "Yash", "Shreya", "Dev", "Simran", "Manish", "Lakshmi", "Arnav", "Fatima", "Gaurav", "Pallavi", "Rehan", "Sanya", "Tejas", "Anjali", "Imran", "Bhavna", "Chirag", "Divya", "Esha", "Mohit", "Naina", "Omkar", "Ritika"]
const lastNames = ["Khan", "Sharma", "Iyer", "Patel", "Reddy", "Singh", "Gupta", "Nair", "Menon", "Das", "Joshi", "Kulkarni", "Banerjee", "Chopra", "Rao", "Mehta", "Bhatt", "Pillai", "Kapoor", "Agarwal", "Desai", "Mukherjee", "Shetty", "Verma", "Ahmed", "Fernandes", "Thakur", "Saxena", "Hegde", "Bose"]
const cities = [["Mumbai", 18], ["Bengaluru", 17], ["Delhi", 15], ["Hyderabad", 10], ["Pune", 9], ["Chennai", 8], ["Kolkata", 6], ["Ahmedabad", 5], ["Jaipur", 4], ["Kochi", 3], ["Lucknow", 3], ["Chandigarh", 2], ["Indore", 2], ["Guwahati", 1]]

const CUSTOMER_COUNT = 900
const customers = []
const usedNames = new Set()
for (let i = 0; i < CUSTOMER_COUNT; i++) {
  let name
  do { name = `${pick(firstNames)} ${pick(lastNames)}` } while (usedNames.has(name))
  usedNames.add(name)
  customers.push({
    id: `C-${2001 + i}`,
    name,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.in`,
    city: weighted(cities),
    // loyal customers order far more often than one-off buyers
    loyalty: weighted([[0.4, 45], [1, 35], [2.6, 15], [5, 5]]),
    orders: 0,
    lifetimeValue: 0,
    firstOrder: null,
    lastOrder: null,
    segment: "new",
  })
}

// ---------------------------------------------------------------- orders ledger (12 months)
// Daily order volume grows through the year with a festive peak (Diwali fell on 8 Nov 2026).
const START = END - 365 * DAY + 1
const seasonality = { "12": 1.05, "01": 0.85, "02": 0.8, "03": 0.9, "04": 0.88, "05": 0.92, "06": 0.86, "07": 0.95, "08": 1.05, "09": 1.0, "10": 1.45, "11": 1.6 }
const payments = [["UPI", 52], ["COD", 21], ["Card", 18], ["Netbanking", 6], ["Wallet", 3]]

const orders = []
let oid = 48100
let nextNew = 0
for (let day = 0; day < 365; day++) {
  const dayStart = START + day * DAY
  const month = istMonth(dayStart).slice(5)
  const growth = 0.75 + (day / 365) * 0.5
  const weekend = [0, 6].includes(new Date(dayStart + IST).getUTCDay()) ? 1.15 : 1
  const expected = 4.6 * growth * seasonality[month] * weekend
  const count = Math.max(0, Math.round(expected + between(-1.6, 1.6)))

  for (let n = 0; n < count; n++) {
    const placed = dayStart + int(7, 23) * 3_600_000 + int(0, 59) * 60_000 - IST
    // about half of all orders come from first-time buyers; the rest are repeat orders,
    // weighted towards loyal customers
    const firstTimer = nextNew < customers.length && (nextNew === 0 || rand() < 0.48)
    const customer = firstTimer ? customers[nextNew++] : weighted(customers.slice(0, nextNew).map((c) => [c, c.loyalty]))
    const lineCount = weighted([[1, 52], [2, 32], [3, 12], [4, 4]])
    const items = []
    for (let l = 0; l < lineCount; l++) {
      const product = weighted(products.map((p) => [p, p.popularity]))
      if (items.some((it) => it.productId === product.id)) continue
      items.push({ productId: product.id, qty: weighted([[1, 75], [2, 20], [3, 5]]), price: product.price })
    }
    const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0)
    const shipping = subtotal >= 499 ? 0 : 49
    const ageDays = (END - placed) / DAY

    // older orders have settled; recent ones are still moving through fulfilment
    let status
    if (ageDays > 12) status = weighted([["delivered", 93], ["returned", 7]])
    else if (ageDays > 5) status = weighted([["delivered", 62], ["shipped", 24], ["returned", 6], ["processing", 5], ["pending", 3]])
    else if (ageDays > 2) status = weighted([["shipped", 48], ["processing", 27], ["delivered", 14], ["pending", 11]])
    else status = weighted([["pending", 46], ["processing", 38], ["shipped", 16]])

    orders.push({
      id: `ORD-${oid++}`,
      date: istIso(placed),
      customerId: customer.id,
      items,
      total: subtotal + shipping,
      shipping,
      status,
      payment: weighted(payments),
      city: customer.city,
    })
  }
}
orders.sort((a, b) => b.date.localeCompare(a.date))

// ---------------------------------------------------------------- derived fields
const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]))
const productIndex = byId(products)
const customerIndex = byId(customers)

for (const o of [...orders].reverse()) {
  const c = customerIndex[o.customerId]
  c.orders += 1
  if (o.status !== "returned") c.lifetimeValue += o.total
  c.firstOrder ??= o.date.slice(0, 10)
  c.lastOrder = o.date.slice(0, 10)
  if (o.status !== "returned") for (const it of o.items) productIndex[it.productId].sold += it.qty
}
const activeCustomers = customers.filter((c) => c.orders > 0)
for (const c of activeCustomers) {
  c.segment = c.orders > 1 ? "returning" : "new"
  delete c.loyalty
}

// stock: most products healthy, a handful below reorder level, two sold out
for (const p of products) {
  const r = rand()
  p.stock = r < 0.05 ? 0 : r < 0.17 ? int(4, p.reorderLevel - 2) : int(p.reorderLevel + 10, p.reorderLevel * 6)
  delete p.popularity
}

// KPI block: last 30 days vs the 30 days before (the UI recomputes it per period on the client)
function summarise(from, to) {
  const list = orders.filter((o) => { const t = Date.parse(o.date); return t > from && t <= to })
  const kept = list.filter((o) => o.status !== "returned")
  const revenue = kept.reduce((s, o) => s + o.total, 0)
  return { revenue, orders: list.length, aov: kept.length ? Math.round(revenue / kept.length) : 0, returnRate: list.length ? +(list.filter((o) => o.status === "returned").length / list.length).toFixed(3) : 0 }
}
const cur = summarise(END - 30 * DAY, END)
const prev = summarise(END - 60 * DAY, END - 30 * DAY)
const kpis = {
  period: "30d",
  revenue: { value: cur.revenue, previous: prev.revenue },
  orders: { value: cur.orders, previous: prev.orders },
  aov: { value: cur.aov, previous: prev.aov },
  returnRate: { value: cur.returnRate, previous: prev.returnRate },
}

const months = {}
for (const o of orders) {
  const m = o.date.slice(0, 7)
  months[m] ??= { month: m, revenue: 0, orders: 0 }
  months[m].orders += 1
  if (o.status !== "returned") months[m].revenue += o.total
}
const revenueByMonth = Object.values(months).sort((a, b) => a.month.localeCompare(b.month))

const catRevenue = {}
for (const o of orders) {
  if (o.status === "returned") continue
  for (const it of o.items) {
    const cat = productIndex[it.productId].category
    catRevenue[cat] = (catRevenue[cat] || 0) + it.qty * it.price
  }
}
const categoryList = categories.map((c) => ({ ...c, revenue: catRevenue[c.id] || 0 }))

// ---------------------------------------------------------------- notifications
const low = products.filter((p) => p.stock < p.reorderLevel).sort((a, b) => a.stock - b.stock)
const stuck = orders.filter((o) => o.status === "pending" && (END - Date.parse(o.date)) / DAY > 2)
const bigOrder = orders.slice(0, 40).reduce((a, b) => (b.total > a.total ? b : a))
const notifications = [
  { id: 1, type: "stock", text: `${low[0].name} is ${low[0].stock === 0 ? "out of stock" : `down to ${low[0].stock} units`}`, time: istIso(END - 3 * 3_600_000), read: false, link: "products.html?stock=low" },
  { id: 2, type: "order", text: `${stuck.length} pending orders are older than 48 hours`, time: istIso(END - 5 * 3_600_000), read: false, link: "orders.html?status=pending" },
  { id: 3, type: "order", text: `High-value order ${bigOrder.id} (₹${bigOrder.total.toLocaleString("en-IN")}) from ${bigOrder.city}`, time: bigOrder.date, read: false, link: `orders.html?q=${bigOrder.id}` },
  { id: 4, type: "stock", text: `${low.length} products are below their reorder level`, time: istIso(END - 26 * 3_600_000), read: true, link: "products.html?stock=low" },
  { id: 5, type: "report", text: "November revenue report is ready", time: istIso(END - 30 * 3_600_000), read: true, link: "index.html" },
]

const data = {
  meta: { brand: "ShopPulse", currency: "INR", generatedAt: "2026-11-30", seed: SEED, note: "Synthetic demo data generated by scripts/generate-data.mjs" },
  user: { name: "Krishna Mondal", email: "krishna@shoppulse.example", role: "Ops Manager", avatar: "assets/static/images/faces/1.jpg" },
  kpis,
  revenueByMonth,
  categories: categoryList,
  products,
  customers: activeCustomers,
  orders,
  notifications,
}

const json = JSON.stringify(data, null, 1)
const staticPath = resolve(root, "src/assets/static/data/data.json")
mkdirSync(dirname(staticPath), { recursive: true })
writeFileSync(staticPath, json + "\n")
writeFileSync(resolve(root, "db.json"), json + "\n")

console.log(`ShopPulse data written (seed ${SEED})
  orders:     ${orders.length} (${orders.filter((o) => ["pending", "processing"].includes(o.status)).length} open)
  products:   ${products.length} (${low.length} below reorder level)
  customers:  ${activeCustomers.length}
  revenue 30d ₹${cur.revenue.toLocaleString("en-IN")} vs ₹${prev.revenue.toLocaleString("en-IN")}
  files:      src/assets/static/data/data.json, db.json`)
