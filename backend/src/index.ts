import express from "express";
import cors from "cors";
import { initDb, readDb, writeDb } from "./db.js";
import { hash, verifyHash, id, inventoryStatus, nowIso } from "./utils.js";
import { requireAuth, requireRole } from "./auth.js";
import type { MovementType, Order, ReservationStatus, Role } from "./types.js";

const app = express();

const PORT = Number(process.env.PORT || 4000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "*";
const corsOrigin = FRONTEND_ORIGIN === "*" ? true : FRONTEND_ORIGIN;
const DEFAULT_EMPLOYEE_PASSWORD = process.env.DEFAULT_EMPLOYEE_PASSWORD || "123456";

app.use(cors({ origin: corsOrigin, credentials: FRONTEND_ORIGIN !== "*" }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "kitchai-backend", date: nowIso() });
});

app.post("/auth/register", (req, res) => {
  const { firstName, lastName, email, password, phone } = req.body as {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  };
  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ message: "Datos incompletos" });
  }

  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: "Email ya registrado" });
  }

  const user = {
    id: id(),
    firstName,
    lastName,
    email: email.toLowerCase(),
    phone,
    role: "client" as Role,
    passwordHash: hash(password),
    active: true,
    createdAt: nowIso()
  };

  db.users.push(user);
  writeDb(db);
  return res.status(201).json({
    message: "Usuario creado",
    user: { ...user, passwordHash: undefined }
  });
});

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password) return res.status(400).json({ message: "Datos incompletos" });

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.active);
  if (!user || !verifyHash(password, user.passwordHash)) {
    return res.status(401).json({ message: "Credenciales invalidas" });
  }

  const token = id();
  db.sessions.push({ token, userId: user.id, createdAt: nowIso() });
  writeDb(db);

  return res.json({
    token,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role
    }
  });
});

app.get("/auth/me", requireAuth, (req, res) => {
  const user = req.currentUser!;
  return res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role
  });
});

app.get("/menu-items", (req, res) => {
  const db = readDb();
  const q = String(req.query.q || "").toLowerCase();
  const category = String(req.query.category || "");
  const result = db.menuItems.filter((m) => {
    const matchQ = !q || m.name.toLowerCase().includes(q);
    const matchCategory = !category || category === "Todos" || m.category === category;
    return matchQ && matchCategory;
  });
  return res.json(result);
});

app.post("/menu-items", requireAuth, requireRole(["admin"]), (req, res) => {
  const db = readDb();
  const body = req.body as {
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    available?: boolean;
  };

  if (!body.name || !body.description || !body.category || Number.isNaN(Number(body.price))) {
    return res.status(400).json({ message: "Datos invalidos" });
  }

  const item = {
    id: id(),
    name: body.name,
    description: body.description,
    price: Number(body.price),
    category: body.category,
    image: body.image || "/placeholder.jpg",
    available: body.available ?? true,
    createdAt: nowIso()
  };
  db.menuItems.push(item);
  writeDb(db);
  return res.status(201).json(item);
});

app.patch("/menu-items/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const db = readDb();
  const item = db.menuItems.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ message: "No encontrado" });
  Object.assign(item, req.body);
  writeDb(db);
  return res.json(item);
});

app.delete("/menu-items/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const db = readDb();
  const before = db.menuItems.length;
  db.menuItems = db.menuItems.filter((m) => m.id !== req.params.id);
  if (db.menuItems.length === before) return res.status(404).json({ message: "No encontrado" });
  writeDb(db);
  return res.json({ message: "Eliminado" });
});

app.get("/employees", requireAuth, requireRole(["admin"]), (_req, res) => {
  const db = readDb();
  const payload = db.employees.map((e) => {
    const user = db.users.find((u) => u.id === e.userId)!;
    return {
      id: e.id,
      userId: e.userId,
      name: `${user.firstName} ${user.lastName}`.trim(),
      role: user.role === "employee" ? "Mesero" : user.role === "admin" ? "Admin" : "Cliente",
      email: user.email,
      phone: user.phone,
      salary: e.salary
    };
  });
  return res.json(payload);
});

app.post("/employees", requireAuth, requireRole(["admin"]), (req, res) => {
  const db = readDb();
  const body = req.body as {
    name: string;
    email: string;
    phone?: string;
    role?: string;
    salary: number;
    password?: string;
  };
  if (!body.name || !body.email || Number.isNaN(Number(body.salary))) {
    return res.status(400).json({ message: "Datos invalidos" });
  }
  if (db.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) {
    return res.status(409).json({ message: "Email ya existe" });
  }

  const [firstName, ...rest] = body.name.trim().split(/\s+/);
  const lastName = rest.join(" ");
  const role: Role = body.role?.toLowerCase() === "admin" ? "admin" : "employee";

  const user = {
    id: id(),
    firstName,
    lastName,
    email: body.email.toLowerCase(),
    phone: body.phone,
    role,
    passwordHash: hash(body.password || DEFAULT_EMPLOYEE_PASSWORD),
    active: true,
    createdAt: nowIso()
  };
  const employee = {
    id: id(),
    userId: user.id,
    salary: Number(body.salary)
  };
  db.users.push(user);
  db.employees.push(employee);
  writeDb(db);
  return res.status(201).json({ id: employee.id });
});

app.delete("/employees/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const db = readDb();
  const employee = db.employees.find((e) => e.id === req.params.id);
  if (!employee) return res.status(404).json({ message: "No encontrado" });
  db.employees = db.employees.filter((e) => e.id !== req.params.id);
  db.users = db.users.filter((u) => u.id !== employee.userId);
  writeDb(db);
  return res.json({ message: "Empleado eliminado" });
});

app.get("/orders", requireAuth, (req, res) => {
  const db = readDb();
  const q = String(req.query.q || "").toLowerCase();
  const status = String(req.query.status || "");
  const filtered = db.orders.filter((o) => {
    const matchQ = !q || o.id.toLowerCase().includes(q) || o.table.toLowerCase().includes(q);
    const matchStatus = !status || status === "Todos" || o.status === status;
    return matchQ && matchStatus;
  });
  return res.json(filtered);
});

app.post("/orders", requireAuth, requireRole(["admin", "employee"]), (req, res) => {
  const db = readDb();
  const body = req.body as { table: string; items?: Order["items"]; status?: Order["status"] };
  if (!body.table) return res.status(400).json({ message: "Mesa requerida" });
  const orderNumber = db.orders.length + 1;
  const orderId = `#${String(orderNumber).padStart(4, "0")}`;
  const items = body.items ?? [];
  const total = items.reduce((acc, i) => acc + i.quantity * i.unitPrice, 0);
  const order: Order = {
    id: orderId,
    table: body.table,
    status: body.status || "Pendiente",
    total,
    createdAt: nowIso(),
    createdBy: req.currentUser?.id,
    items
  };
  db.orders.unshift(order);
  writeDb(db);
  return res.status(201).json(order);
});

app.patch("/orders/:id/status", requireAuth, requireRole(["admin", "employee"]), (req, res) => {
  const db = readDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: "No encontrado" });
  const status = req.body.status as Order["status"];
  if (!status) return res.status(400).json({ message: "Estado requerido" });
  order.status = status;
  writeDb(db);
  return res.json(order);
});

app.get("/inventory/items", requireAuth, (req, res) => {
  const db = readDb();
  const q = String(req.query.q || "").toLowerCase();
  const items = db.inventoryItems.filter((i) => !q || i.name.toLowerCase().includes(q));
  return res.json(items);
});

app.post("/inventory/items", requireAuth, requireRole(["admin"]), (req, res) => {
  const db = readDb();
  const body = req.body as {
    name: string;
    quantity: number;
    unit: string;
    minStock: number;
    cost: number;
  };
  if (!body.name || !body.unit) return res.status(400).json({ message: "Datos invalidos" });
  const quantity = Number(body.quantity);
  const minStock = Number(body.minStock);
  const item = {
    id: id(),
    name: body.name,
    quantity,
    unit: body.unit,
    minStock,
    cost: Number(body.cost),
    status: inventoryStatus(quantity, minStock),
    updatedAt: nowIso()
  };
  db.inventoryItems.push(item);
  writeDb(db);
  return res.status(201).json(item);
});

app.post("/inventory/movements", requireAuth, requireRole(["admin", "employee"]), (req, res) => {
  const db = readDb();
  const body = req.body as {
    itemId: string;
    type: MovementType;
    quantity: number;
    unitCost?: number;
    note?: string;
  };
  const item = db.inventoryItems.find((i) => i.id === body.itemId);
  if (!item) return res.status(404).json({ message: "Item no encontrado" });
  const quantity = Number(body.quantity);
  if (!quantity || quantity <= 0) return res.status(400).json({ message: "Cantidad invalida" });

  if (body.type === "in") item.quantity += quantity;
  if (body.type === "out") item.quantity -= quantity;
  if (body.type === "adjustment") item.quantity = quantity;

  item.status = inventoryStatus(item.quantity, item.minStock);
  item.updatedAt = nowIso();

  db.inventoryMovements.unshift({
    id: id(),
    itemId: item.id,
    type: body.type,
    quantity,
    unitCost: body.unitCost,
    note: body.note,
    createdAt: nowIso(),
    createdBy: req.currentUser?.id
  });
  writeDb(db);
  return res.status(201).json(item);
});

app.get("/reservations", requireAuth, requireRole(["admin", "employee"]), (_req, res) => {
  const db = readDb();
  return res.json(db.reservations);
});

app.post("/reservations", (req, res) => {
  const db = readDb();
  const body = req.body as {
    date: string;
    hour: string;
    guests: number;
    name: string;
    email: string;
    phone?: string;
  };
  if (!body.date || !body.hour || !body.name || !body.email) {
    return res.status(400).json({ message: "Datos incompletos" });
  }
  const reservation = {
    id: `#${3000 + db.reservations.length + 1}`,
    date: body.date,
    hour: body.hour,
    guests: Number(body.guests || 1),
    name: body.name,
    email: body.email,
    phone: body.phone,
    status: "Pendiente" as ReservationStatus,
    createdAt: nowIso()
  };
  db.reservations.unshift(reservation);
  writeDb(db);
  return res.status(201).json(reservation);
});

app.patch("/reservations/:id/status", requireAuth, requireRole(["admin", "employee"]), (req, res) => {
  const db = readDb();
  const reservation = db.reservations.find((r) => r.id === req.params.id);
  if (!reservation) return res.status(404).json({ message: "No encontrado" });
  reservation.status = req.body.status as ReservationStatus;
  writeDb(db);
  return res.json(reservation);
});

app.get("/reports/kpis", requireAuth, requireRole(["admin"]), (_req, res) => {
  const db = readDb();
  const sales = db.orders.reduce((acc, o) => acc + o.total, 0);
  const activeOrders = db.orders.filter((o) => o.status !== "Entregado").length;
  const lowStock = db.inventoryItems.filter((i) => i.status !== "Normal").length;
  const today = new Date().toISOString().slice(0, 10);
  const reservationsToday = db.reservations.filter((r) => r.date === today).length;
  res.json({
    sales,
    reservationsToday,
    activeOrders,
    lowStock,
    totalEmployees: db.employees.length
  });
});

app.get("/reports/sales-weekly", requireAuth, requireRole(["admin"]), (_req, res) => {
  const db = readDb();
  const labels = ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB", "DOM"];
  const data = labels.map((day) => ({ day, sales: 0 }));
  db.orders.forEach((o, idx) => {
    data[idx % 7].sales += o.total;
  });
  return res.json(data);
});

app.get("/dashboard/admin", requireAuth, requireRole(["admin"]), (_req, res) => {
  const db = readDb();
  const labels = ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB", "DOM"];
  const weeklyData = labels.map((day) => ({ day, sales: 0 }));
  db.orders.forEach((o, idx) => {
    weeklyData[idx % 7].sales += o.total;
  });
  const recentOrders = db.orders.slice(0, 8);
  const employees = db.employees.slice(0, 8).map((e) => {
    const user = db.users.find((u) => u.id === e.userId)!;
    return { id: e.id, name: `${user.firstName} ${user.lastName}`, role: user.role, salary: e.salary };
  });
  return res.json({
    recentOrders,
    employees,
    weeklyData,
    recentActivity: db.activity.slice(0, 8)
  });
});

app.get("/dashboard/employee", requireAuth, requireRole(["employee", "admin"]), (_req, res) => {
  const db = readDb();
  return res.json({
    recentOrders: db.orders.slice(0, 8),
    lowStockItems: db.inventoryItems.filter((i) => i.status !== "Normal")
  });
});

app.post("/chat/ask", requireAuth, (req, res) => {
  const db = readDb();
  const question = String(req.body?.question || "").toLowerCase();
  let answer = "Entendido. Estoy procesando tu consulta.";
  if (question.includes("inventario")) {
    const low = db.inventoryItems.filter((i) => i.status !== "Normal").length;
    answer = `Hay ${low} productos con stock bajo o critico.`;
  } else if (question.includes("pedido")) {
    const active = db.orders.filter((o) => o.status !== "Entregado").length;
    answer = `Actualmente hay ${active} pedidos en proceso.`;
  } else if (question.includes("menu")) {
    answer = `El menu cuenta con ${db.menuItems.length} platos registrados.`;
  }
  return res.json({ answer });
});

const start = async () => {
  await initDb();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`KitchAI backend running on http://localhost:${PORT}`);
  });
};

void start();
