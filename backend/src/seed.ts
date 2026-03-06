import type { DbSchema } from "./types.js";
import { hash, id, nowIso } from "./utils.js";

const ts = nowIso();
const SEED_DEFAULT_PASSWORD = process.env.SEED_DEFAULT_PASSWORD || "123456";

const adminUserId = id();
const employeeUserId = id();
const clientUserId = id();

export const seedData: DbSchema = {
  users: [
    {
      id: adminUserId,
      firstName: "Manuel",
      lastName: "Guzman",
      email: "admin@kitchai.com",
      phone: "+1 234 570",
      role: "admin",
      passwordHash: hash(SEED_DEFAULT_PASSWORD),
      active: true,
      createdAt: ts
    },
    {
      id: employeeUserId,
      firstName: "Maria",
      lastName: "Gomez",
      email: "empleado@kitchai.com",
      phone: "+1 234 567",
      role: "employee",
      passwordHash: hash(SEED_DEFAULT_PASSWORD),
      active: true,
      createdAt: ts
    },
    {
      id: clientUserId,
      firstName: "Cliente",
      lastName: "Demo",
      email: "cliente@kitchai.com",
      phone: "+1 234 999",
      role: "client",
      passwordHash: hash(SEED_DEFAULT_PASSWORD),
      active: true,
      createdAt: ts
    }
  ],
  sessions: [],
  menuItems: [
    {
      id: id(),
      name: "Caprese Salad",
      description: "Rodaja de tomate fresco, mozzarella y albahaca.",
      price: 8,
      category: "Entradas",
      image: "/images/caprese-salad.jpg",
      available: true,
      createdAt: ts
    },
    {
      id: id(),
      name: "Grilled Salmon",
      description: "Filete de salmon a la parrilla con esparragos.",
      price: 16,
      category: "Platos Principales",
      image: "/images/grilled-salmon.jpg",
      available: true,
      createdAt: ts
    },
    {
      id: id(),
      name: "Tiramisu",
      description: "Postre clasico italiano con mascarpone.",
      price: 7.5,
      category: "Postres",
      image: "/images/caprese-salad.jpg",
      available: true,
      createdAt: ts
    }
  ],
  employees: [
    { id: id(), userId: adminUserId, salary: 3500 },
    { id: id(), userId: employeeUserId, salary: 2500 }
  ],
  orders: [
    {
      id: "#0016",
      table: "Mesa 2",
      status: "Pendiente",
      total: 40,
      createdAt: ts,
      createdBy: employeeUserId,
      items: []
    },
    {
      id: "#0015",
      table: "Mesa 3",
      status: "Entregado",
      total: 68,
      createdAt: ts,
      createdBy: employeeUserId,
      items: []
    }
  ],
  reservations: [
    {
      id: "#3012",
      date: "2026-02-20",
      hour: "17:00",
      guests: 3,
      name: "Juan Perez",
      email: "juan@mail.com",
      phone: "+1 111 222",
      status: "Pendiente",
      createdAt: ts
    }
  ],
  inventoryItems: [
    {
      id: id(),
      name: "Tomates",
      quantity: 50,
      unit: "kg",
      minStock: 20,
      cost: 3.5,
      status: "Normal",
      updatedAt: ts
    },
    {
      id: id(),
      name: "Salmon",
      quantity: 8,
      unit: "kg",
      minStock: 10,
      cost: 25,
      status: "Bajo",
      updatedAt: ts
    },
    {
      id: id(),
      name: "Lechuga",
      quantity: 3,
      unit: "kg",
      minStock: 10,
      cost: 2.5,
      status: "Critico",
      updatedAt: ts
    }
  ],
  inventoryMovements: [],
  activity: [
    {
      id: id(),
      user: "Maria Gomez",
      action: "registro",
      detail: "pedido #0016",
      time: "hace 2 min"
    }
  ]
};
