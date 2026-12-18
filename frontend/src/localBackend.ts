import { User, UserRole } from './types';

const DB_KEY = 'operix_local_db_v1';

interface LocalUser extends User {
  password: string;
}

interface LocalDB {
  users: LocalUser[];
  suppliers: any[];
  products: any[];
  transactions: any[];
  customers: any[];
  interactions: any[];
  employees: any[];
  attendance: any[];
  orders: any[];
  notifications: any[];
  activity_logs: any[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysFromToday(offset: number): string {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
}

function createInitialDB(): LocalDB {
  const t = todayStr();
  return {
    users: [
      { id: 1, email: 'admin@operix.io', password: 'OperixAdmin!2026', full_name: 'Elena Vance', role: 'administrator', department: 'Executive Operations', business_id: 1, business_name: 'Apex Industrial Systems', business_industry: 'Manufacturing & Global Logistics' },
      { id: 2, email: 'manager@operix.io', password: 'OperixManager!2026', full_name: 'Marcus Chen', role: 'manager', department: 'Supply Chain & Inventory', business_id: 1, business_name: 'Apex Industrial Systems', business_industry: 'Manufacturing & Global Logistics' },
      { id: 3, email: 'staff@operix.io', password: 'OperixStaff!2026', full_name: 'Priya Nair', role: 'staff', department: 'Warehouse Floor', business_id: 1, business_name: 'Apex Industrial Systems', business_industry: 'Manufacturing & Global Logistics' },
    ],
    suppliers: [
      { id: 1, name: 'Kestrel Precision Metals', contact_name: 'Henrik Lindqvist', email: 'orders@kestrelmetals.com', phone: '+1-312-555-0142', country: 'USA', lead_time_days: 5, rating: 4.8, status: 'preferred' },
      { id: 2, name: 'Vortex Semiconductor Corp', contact_name: 'Aiko Tanaka', email: 'supply@vortexsemi.jp', phone: '+81-3-5555-0193', country: 'Japan', lead_time_days: 12, rating: 4.6, status: 'preferred' },
      { id: 3, name: 'Nordic Polymer Works', contact_name: 'Soren Berg', email: 'logistics@nordicpolymer.se', phone: '+46-8-555-0177', country: 'Sweden', lead_time_days: 9, rating: 4.3, status: 'active' },
      { id: 4, name: 'Atlas Packaging & Freight', contact_name: 'Carlos Mendez', email: 'dispatch@atlaspack.mx', phone: '+52-55-5550-0128', country: 'Mexico', lead_time_days: 4, rating: 4.1, status: 'under_review' },
    ],
    products: [
      { id: 1, business_id: 1, supplier_id: 1, supplier_name: 'Kestrel Precision Metals', name: 'CNC Titanium Spindle Shaft', sku: 'OPX-CNC-101', category: 'Machining', quantity: 42, unit_price: 485, reorder_threshold: 15, unit: 'units', location: 'Bay A-01', updated_at: nowIso(), created_at: nowIso() },
      { id: 2, business_id: 1, supplier_id: 2, supplier_name: 'Vortex Semiconductor Corp', name: 'Industrial Servo Controller v4', sku: 'OPX-SRV-204', category: 'Electronics', quantity: 9, unit_price: 1240, reorder_threshold: 15, unit: 'units', location: 'Vault E-12', updated_at: nowIso(), created_at: nowIso() },
      { id: 3, business_id: 1, supplier_id: 3, supplier_name: 'Nordic Polymer Works', name: 'High-Density Thermal Gasket Roll', sku: 'OPX-THM-309', category: 'Consumables', quantity: 128, unit_price: 64.5, reorder_threshold: 40, unit: 'rolls', location: 'Rack C-04', updated_at: nowIso(), created_at: nowIso() },
      { id: 4, business_id: 1, supplier_id: 1, supplier_name: 'Kestrel Precision Metals', name: 'Hydraulic Pressure Valve 350Bar', sku: 'OPX-HYD-412', category: 'Hydraulics', quantity: 18, unit_price: 310, reorder_threshold: 20, unit: 'units', location: 'Bay B-07', updated_at: nowIso(), created_at: nowIso() },
      { id: 5, business_id: 1, supplier_id: 2, supplier_name: 'Vortex Semiconductor Corp', name: 'Edge IoT Telemetry Gateway', sku: 'OPX-IOT-518', category: 'Electronics', quantity: 34, unit_price: 690, reorder_threshold: 12, unit: 'units', location: 'Vault E-03', updated_at: nowIso(), created_at: nowIso() },
      { id: 6, business_id: 1, supplier_id: 4, supplier_name: 'Atlas Packaging & Freight', name: 'Reinforced Export Pallet Crate', sku: 'OPX-PKG-602', category: 'Packaging', quantity: 215, unit_price: 28, reorder_threshold: 60, unit: 'crates', location: 'Dock D-02', updated_at: nowIso(), created_at: nowIso() },
      { id: 7, business_id: 1, supplier_id: 3, supplier_name: 'Nordic Polymer Works', name: 'Carbon-Fiber Drive Belt 2400mm', sku: 'OPX-BLT-715', category: 'Machining', quantity: 6, unit_price: 195, reorder_threshold: 12, unit: 'units', location: 'Bay A-09', updated_at: nowIso(), created_at: nowIso() },
      { id: 8, business_id: 1, supplier_id: 1, supplier_name: 'Kestrel Precision Metals', name: 'Precision Laser Alignment Sensor', sku: 'OPX-SEN-820', category: 'Robotics', quantity: 27, unit_price: 875, reorder_threshold: 10, unit: 'units', location: 'Vault E-08', updated_at: nowIso(), created_at: nowIso() },
    ],
    transactions: [
      { id: 1, product_id: 1, product_name: 'CNC Titanium Spindle Shaft', sku: 'OPX-CNC-101', transaction_type: 'stock_in', quantity_delta: 25, previous_quantity: 17, new_quantity: 42, reason: 'Scheduled replenishment PO-9012', actor_name: 'Marcus Chen', created_at: daysFromToday(-3) + 'T10:00:00Z' },
      { id: 2, product_id: 2, product_name: 'Industrial Servo Controller v4', sku: 'OPX-SRV-204', transaction_type: 'stock_out', quantity_delta: -11, previous_quantity: 20, new_quantity: 9, reason: 'Assembly Line 2 batch allocation', actor_name: 'Priya Nair', created_at: daysFromToday(-2) + 'T14:30:00Z' },
      { id: 3, product_id: 7, product_name: 'Carbon-Fiber Drive Belt 2400mm', sku: 'OPX-BLT-715', transaction_type: 'stock_out', quantity_delta: -8, previous_quantity: 14, new_quantity: 6, reason: 'Emergency conveyor replacement', actor_name: 'Priya Nair', created_at: daysFromToday(-1) + 'T09:15:00Z' },
    ],
    customers: [
      { id: 1, company_name: 'Helios Automotive GmbH', contact_name: 'Lukas Weber', email: 'l.weber@helios-auto.de', phone: '+49-89-5550-441', status: 'active', enquiry_topic: 'Annual servo controller supply contract', follow_up_date: daysFromToday(4), estimated_value: 145000, assigned_name: 'Marcus Chen', notes: 'Key Tier-1 OEM partner.', is_overdue: 0, updated_at: nowIso() },
      { id: 2, company_name: 'Meridian Cold Chain Logistics', contact_name: 'Sarah Jenkins', email: 'sjenkins@meridiancold.com', phone: '+1-404-555-0188', status: 'prospect', enquiry_topic: 'IoT telemetry gateway pilot for 12 depots', follow_up_date: daysFromToday(-2), estimated_value: 68000, assigned_name: 'Marcus Chen', notes: 'Requested updated SLA & volume pricing.', is_overdue: 1, updated_at: nowIso() },
      { id: 3, company_name: 'Pacific Rim Retail Group', contact_name: 'David Lim', email: 'dlim@pacificrimretail.sg', phone: '+65-6555-0134', status: 'lead', enquiry_topic: 'Automated warehouse pallet tracking', follow_up_date: daysFromToday(-1), estimated_value: 92000, assigned_name: 'Priya Nair', notes: 'Inbound enquiry from Q4 expo.', is_overdue: 1, updated_at: nowIso() },
      { id: 4, company_name: 'Vanguard Aerospace Parts', contact_name: 'Claire Moreau', email: 'cmoreau@vanguard-aero.fr', phone: '+33-1-5550-2290', status: 'at_risk', enquiry_topic: 'CNC spindle tolerance certification', follow_up_date: daysFromToday(1), estimated_value: 210000, assigned_name: 'Elena Vance', notes: 'Needs QA audit report before renewal.', is_overdue: 0, updated_at: nowIso() },
    ],
    interactions: [
      { id: 1, customer_id: 1, interaction_type: 'meeting', summary: 'Q4 volume forecast review', outcome: 'Confirmed 120 servo units for Q1', actor_name: 'Marcus Chen', created_at: nowIso() },
      { id: 2, customer_id: 2, interaction_type: 'enquiry', summary: 'Requested API telemetry integration specs', outcome: 'Pending follow-up call', actor_name: 'Marcus Chen', created_at: nowIso() },
    ],
    employees: [
      { id: 1, employee_code: 'EMP-1001', full_name: 'Marcus Chen', email: 'marcus.chen@apexindustrial.io', department: 'Operations', designation: 'Operations Manager', status: 'active', today_status: 'present', check_in: '08:45', check_out: null, attendance_notes: '', corrected_by: null },
      { id: 2, employee_code: 'EMP-1002', full_name: 'Priya Nair', email: 'priya.nair@apexindustrial.io', department: 'Warehouse', designation: 'Inventory Specialist', status: 'active', today_status: 'present', check_in: '08:50', check_out: null, attendance_notes: '', corrected_by: null },
      { id: 3, employee_code: 'EMP-1003', full_name: 'Jordan Brooks', email: 'jordan.brooks@apexindustrial.io', department: 'Logistics', designation: 'Fleet Coordinator', status: 'active', today_status: 'present', check_in: '08:40', check_out: null, attendance_notes: '', corrected_by: null },
      { id: 4, employee_code: 'EMP-1004', full_name: 'Sofia Rodriguez', email: 'sofia.rodriguez@apexindustrial.io', department: 'Engineering', designation: 'Automation Lead', status: 'active', today_status: 'present', check_in: '08:55', check_out: null, attendance_notes: '', corrected_by: null },
      { id: 5, employee_code: 'EMP-1005', full_name: "Liam O'Connor", email: 'liam.oconnor@apexindustrial.io', department: 'Quality', designation: 'QA Inspector', status: 'active', today_status: 'late', check_in: '09:42', check_out: null, attendance_notes: 'Transit delay reported', corrected_by: null },
      { id: 6, employee_code: 'EMP-1006', full_name: 'Kenji Sato', email: 'kenji.sato@apexindustrial.io', department: 'Engineering', designation: 'Robotics Technician', status: 'on_leave', today_status: 'absent', check_in: null, check_out: null, attendance_notes: 'Approved medical leave', corrected_by: null },
    ],
    attendance: [
      { day: daysFromToday(-2), present: 5, late: 0, absent: 1 },
      { day: daysFromToday(-1), present: 5, late: 0, absent: 1 },
      { day: t, present: 4, late: 1, absent: 1 },
    ],
    orders: [
      { id: 1, supplier_id: 2, supplier_name: 'Vortex Semiconductor Corp', order_number: 'PO-2026-8841', title: 'Q1 Servo Controller Batch', items_summary: '25x Industrial Servo Controller v4', total_amount: 31000, status: 'delayed', order_date: daysFromToday(-14), expected_delivery_date: daysFromToday(-2), actual_delivery_date: null, tracking_code: 'TRK-VTX-99210', carrier: 'Pacific Air Cargo', notes: 'Customs clearance hold', updated_at: nowIso() },
      { id: 2, supplier_id: 1, supplier_name: 'Kestrel Precision Metals', order_number: 'PO-2026-8854', title: 'Titanium Spindle Replenishment', items_summary: '30x CNC Titanium Spindle Shaft', total_amount: 14550, status: 'in_transit', order_date: daysFromToday(-5), expected_delivery_date: daysFromToday(2), actual_delivery_date: null, tracking_code: 'TRK-KST-44102', carrier: 'Operix Freight', notes: 'En route to Chicago Hub', updated_at: nowIso() },
      { id: 3, supplier_id: 3, supplier_name: 'Nordic Polymer Works', order_number: 'PO-2026-8860', title: 'Thermal Gasket & Drive Belts', items_summary: '50x Thermal Gasket Roll, 20x Drive Belt', total_amount: 7125, status: 'dispatched', order_date: daysFromToday(-3), expected_delivery_date: daysFromToday(5), actual_delivery_date: null, tracking_code: 'TRK-NRD-77319', carrier: 'Nordic Sea Express', notes: '', updated_at: nowIso() },
      { id: 4, supplier_id: 1, supplier_name: 'Kestrel Precision Metals', order_number: 'PO-2026-8820', title: 'Laser Sensor Calibration Kit', items_summary: '12x Precision Laser Alignment Sensor', total_amount: 10500, status: 'delivered', order_date: daysFromToday(-18), expected_delivery_date: daysFromToday(-8), actual_delivery_date: daysFromToday(-9), tracking_code: 'TRK-KST-30911', carrier: 'Operix Freight', notes: 'Signed & received', updated_at: nowIso() },
    ],
    notifications: [
      { id: 1, title: 'Low Stock: Industrial Servo Controller v4', description: 'Available quantity (9 units) is below reorder threshold (15 units).', priority: 'critical', category: 'inventory', related_entity_type: 'product', related_entity_id: 2, dedup_key: 'low_stock:product:2', is_read: 0, is_resolved: 0, created_at: nowIso() },
      { id: 2, title: 'Low Stock: Carbon-Fiber Drive Belt 2400mm', description: 'Available quantity (6 units) is below reorder threshold (12 units).', priority: 'critical', category: 'inventory', related_entity_type: 'product', related_entity_id: 7, dedup_key: 'low_stock:product:7', is_read: 0, is_resolved: 0, created_at: nowIso() },
      { id: 3, title: 'Delayed Shipment: PO-2026-8841', description: 'Q1 Servo Controller Batch passed expected delivery date by 2 days.', priority: 'critical', category: 'supply_chain', related_entity_type: 'order', related_entity_id: 1, dedup_key: 'delayed_order:order:1', is_read: 0, is_resolved: 0, created_at: nowIso() },
      { id: 4, title: 'Overdue Follow-up: Meridian Cold Chain Logistics', description: 'Scheduled follow-up date has passed.', priority: 'high', category: 'crm', related_entity_type: 'customer', related_entity_id: 2, dedup_key: 'overdue_followup:customer:2', is_read: 0, is_resolved: 0, created_at: nowIso() },
    ],
    activity_logs: [
      { id: 1, actor_name: 'Elena Vance', action: 'SYSTEM_SEED', entity_type: 'business', details: 'Initialized OPERIX workspace with baseline demonstration dataset.', is_simulated: 1, created_at: nowIso() },
      { id: 2, actor_name: 'Priya Nair', action: 'STOCK_OUT', entity_type: 'product', details: 'Issued 8 units of Carbon-Fiber Drive Belt 2400mm.', is_simulated: 1, created_at: nowIso() },
    ],
  };
}

function loadDB(): LocalDB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as LocalDB;
  } catch {
    // ignore
  }
  const init = createInitialDB();
  localStorage.setItem(DB_KEY, JSON.stringify(init));
  return init;
}

function saveDB(db: LocalDB): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function getAuthUser(db: LocalDB, token: string | null): LocalUser {
  if (!token || !token.startsWith('local-token-')) {
    throw new Error('Authentication required.');
  }
  const id = Number(token.replace('local-token-', ''));
  const user = db.users.find((u) => u.id === id);
  if (!user) throw new Error('Session expired. Please log in again.');
  return user;
}

function nextId(arr: Array<{ id: number }>): number {
  return arr.length ? Math.max(...arr.map((x) => x.id)) + 1 : 1;
}

export async function handleLocalApi<T>(
  path: string,
  options: RequestInit = {},
  token: string | null = null
): Promise<T> {
  const db = loadDB();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(String(options.body)) : {};
  const url = new URL(path, 'http://localhost');
  const pathname = url.pathname;

  // Auth routes
  if (pathname === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email && u.password === body.password);
    if (!user) throw new Error('Invalid email or password.');
    const { password: _, ...safeUser } = user;
    return { access_token: `local-token-${user.id}`, token_type: 'bearer', user: safeUser } as T;
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists.');
    }
    const newUser: LocalUser = {
      id: nextId(db.users),
      email,
      password: body.password,
      full_name: body.full_name,
      role: (body.role || 'staff') as UserRole,
      department: body.department || 'Operations',
      business_id: 1,
      business_name: 'Apex Industrial Systems',
      business_industry: 'Manufacturing & Global Logistics',
    };
    db.users.push(newUser);
    saveDB(db);
    const { password: _, ...safeUser } = newUser;
    return { access_token: `local-token-${newUser.id}`, token_type: 'bearer', user: safeUser } as T;
  }

  if (pathname === '/api/auth/forgot-password' && method === 'POST') {
    return { sent: true, message: 'Demo reset token: operix-reset-2026', demo_reset_token: 'operix-reset-2026' } as T;
  }

  if (pathname === '/api/auth/reset-password' && method === 'POST') {
    return { reset: true, message: 'Password updated successfully. You can now sign in.' } as T;
  }

  if (pathname === '/api/public/contact' && method === 'POST') {
    return { received: true, message: 'Thank you. Your inquiry has been logged.' } as T;
  }

  // Protected routes
  const user = getAuthUser(db, token);

  if (pathname === '/api/auth/me') {
    const { password: _, ...safeUser } = user;
    return { user: safeUser } as T;
  }

  if (pathname === '/api/auth/profile' && method === 'PATCH') {
    if (body.full_name) user.full_name = body.full_name;
    if (body.department) user.department = body.department;
    saveDB(db);
    const { password: _, ...safeUser } = user;
    return { user: safeUser } as T;
  }

  if (pathname === '/api/users') {
    if (user.role !== 'administrator') throw new Error('Administrator role required.');
    return { items: db.users.map(({ password: _, ...u }) => u) } as T;
  }

  if (pathname === '/api/notifications') {
    const includeResolved = url.searchParams.get('include_resolved') === 'true';
    const items = db.notifications.filter((n) => includeResolved || n.is_resolved === 0);
    const unread_count = db.notifications.filter((n) => n.is_read === 0 && n.is_resolved === 0).length;
    return { items, unread_count } as T;
  }

  if (pathname.match(/^\/api\/notifications\/\d+\/read$/) && method === 'PATCH') {
    const id = Number(pathname.split('/')[3]);
    const n = db.notifications.find((x) => x.id === id);
    if (n) n.is_read = 1;
    saveDB(db);
    return { id, is_read: true } as T;
  }

  if (pathname === '/api/notifications/read-all' && method === 'POST') {
    db.notifications.forEach((n) => (n.is_read = 1));
    saveDB(db);
    return { all_read: true } as T;
  }

  if (pathname === '/api/dashboard/summary') {
    const cat = url.searchParams.get('category') || 'All';
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const filteredProds = db.products.filter(
      (p) => (cat === 'All' || p.category === cat) && (!search || p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search))
    );
    const invVal = filteredProds.reduce((acc, p) => acc + p.quantity * p.unit_price, 0);
    const lowStock = filteredProds.filter((p) => p.quantity < p.reorder_threshold);
    const overdue = db.customers.filter((c) => c.is_overdue === 1);

    const statusCounts: Record<string, { count: number; value: number }> = {};
    db.customers.forEach((c) => {
      statusCounts[c.status] = statusCounts[c.status] || { count: 0, value: 0 };
      statusCounts[c.status].count += 1;
      statusCounts[c.status].value += c.estimated_value;
    });

    const orderCounts: Record<string, number> = {};
    db.orders.forEach((o) => {
      orderCounts[o.status] = (orderCounts[o.status] || 0) + 1;
    });

    return {
      last_updated: nowIso(),
      data_mode: 'Cloud Standalone Mode (Browser Persistence)',
      kpis: {
        total_products: filteredProds.length,
        inventory_value: Math.round(invVal * 100) / 100,
        active_customers: db.customers.length,
        total_employees: db.employees.filter((e) => e.status === 'active').length,
        present_today: db.employees.filter((e) => ['present', 'late', 'half_day'].includes(e.today_status)).length,
        pending_orders: db.orders.filter((o) => o.status !== 'delivered').length,
        delayed_shipments: db.orders.filter((o) => o.status === 'delayed').length,
        active_alerts: db.notifications.filter((n) => n.is_resolved === 0).length,
      },
      charts: {
        inventory_movement: db.transactions.slice(0, 7).map((t) => ({
          day: t.created_at.slice(0, 10),
          stock_in: t.quantity_delta > 0 ? t.quantity_delta : 0,
          stock_out: t.quantity_delta < 0 ? Math.abs(t.quantity_delta) : 0,
        })),
        employee_attendance: db.attendance,
        customer_pipeline: Object.entries(statusCounts).map(([status, v]) => ({ status, ...v })),
        order_status: Object.entries(orderCounts).map(([status, count]) => ({ status, count })),
      },
      low_stock_alerts: lowStock,
      overdue_followups: overdue,
      recent_activity: db.activity_logs.slice(0, 10),
      categories: Array.from(new Set(db.products.map((p) => p.category))),
    } as T;
  }

  if (pathname === '/api/inventory/products' && method === 'GET') {
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const cat = url.searchParams.get('category') || 'All';
    const lowOnly = url.searchParams.get('low_stock_only') === 'true';
    const items = db.products.filter(
      (p) =>
        (cat === 'All' || p.category === cat) &&
        (!lowOnly || p.quantity < p.reorder_threshold) &&
        (!search || p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search))
    );
    return { items, categories: Array.from(new Set(db.products.map((p) => p.category))) } as T;
  }

  if (pathname === '/api/inventory/products' && method === 'POST') {
    const sup = db.suppliers.find((s) => s.id === body.supplier_id);
    const prod = {
      id: nextId(db.products),
      business_id: 1,
      ...body,
      supplier_name: sup?.name || 'Unassigned',
      updated_at: nowIso(),
      created_at: nowIso(),
    };
    db.products.unshift(prod);
    saveDB(db);
    return { product: prod, alert: null } as T;
  }

  if (pathname.match(/^\/api\/inventory\/products\/\d+$/) && method === 'PUT') {
    const id = Number(pathname.split('/')[4]);
    const prod = db.products.find((p) => p.id === id);
    if (!prod) throw new Error('Product not found.');
    Object.assign(prod, body, { updated_at: nowIso() });
    saveDB(db);
    return { product: prod, alert: null } as T;
  }

  if (pathname.match(/^\/api\/inventory\/products\/\d+$/) && method === 'DELETE') {
    if (user.role !== 'administrator') throw new Error('Administrator role required.');
    const id = Number(pathname.split('/')[4]);
    db.products = db.products.filter((p) => p.id !== id);
    saveDB(db);
    return { deleted: true, product_id: id } as T;
  }

  if (pathname.match(/^\/api\/inventory\/products\/\d+\/stock$/) && method === 'POST') {
    const id = Number(pathname.split('/')[4]);
    const prod = db.products.find((p) => p.id === id);
    if (!prod) throw new Error('Product not found.');
    const prev = prod.quantity;
    let nextQ = prev;
    if (body.transaction_type === 'stock_in') nextQ = prev + body.quantity;
    else if (body.transaction_type === 'stock_out') {
      if (body.quantity > prev) throw new Error(`Insufficient stock (${prev} available).`);
      nextQ = prev - body.quantity;
    } else nextQ = body.quantity;
    prod.quantity = nextQ;
    prod.updated_at = nowIso();
    db.transactions.unshift({
      id: nextId(db.transactions),
      product_id: id,
      product_name: prod.name,
      sku: prod.sku,
      transaction_type: body.transaction_type,
      quantity_delta: nextQ - prev,
      previous_quantity: prev,
      new_quantity: nextQ,
      reason: body.reason,
      actor_name: user.full_name,
      created_at: nowIso(),
    });
    let alert: any = null;
    const dkey = `low_stock:product:${id}`;
    const existing = db.notifications.find((n) => n.dedup_key === dkey && n.is_resolved === 0);
    if (nextQ < prod.reorder_threshold) {
      if (!existing) {
        alert = {
          id: nextId(db.notifications),
          title: `Low Stock: ${prod.name}`,
          description: `Available quantity (${nextQ} ${prod.unit}) is below reorder threshold (${prod.reorder_threshold}).`,
          priority: 'critical',
          category: 'inventory',
          related_entity_type: 'product',
          related_entity_id: id,
          dedup_key: dkey,
          is_read: 0,
          is_resolved: 0,
          created_at: nowIso(),
        };
        db.notifications.unshift(alert);
      }
    } else if (existing) {
      existing.is_resolved = 1;
    }
    db.activity_logs.unshift({
      id: nextId(db.activity_logs),
      actor_name: user.full_name,
      action: body.transaction_type.toUpperCase(),
      entity_type: 'product',
      details: `${body.transaction_type} on ${prod.name} [${prev} -> ${nextQ}]`,
      is_simulated: 0,
      created_at: nowIso(),
    });
    saveDB(db);
    return { product: prod, alert } as T;
  }

  if (pathname === '/api/inventory/transactions') {
    return { items: db.transactions } as T;
  }

  if (pathname === '/api/crm/customers' && method === 'GET') {
    return { items: db.customers } as T;
  }

  if (pathname === '/api/crm/customers' && method === 'POST') {
    const cust = { id: nextId(db.customers), ...body, assigned_name: user.full_name, is_overdue: 0, updated_at: nowIso() };
    db.customers.unshift(cust);
    saveDB(db);
    return { customer: cust, alert: null } as T;
  }

  if (pathname.match(/^\/api\/crm\/customers\/\d+$/) && method === 'PUT') {
    const id = Number(pathname.split('/')[4]);
    const cust = db.customers.find((c) => c.id === id);
    if (cust) Object.assign(cust, body, { updated_at: nowIso() });
    saveDB(db);
    return { customer: cust, alert: null } as T;
  }

  if (pathname.match(/^\/api\/crm\/customers\/\d+\/interactions$/)) {
    const id = Number(pathname.split('/')[4]);
    if (method === 'GET') {
      return { items: db.interactions.filter((i) => i.customer_id === id) } as T;
    }
    const inter = { id: nextId(db.interactions), customer_id: id, ...body, actor_name: user.full_name, created_at: nowIso() };
    db.interactions.unshift(inter);
    saveDB(db);
    return { interaction: inter } as T;
  }

  if (pathname === '/api/employees' && method === 'GET') {
    return { items: db.employees, departments: Array.from(new Set(db.employees.map((e) => e.department))) } as T;
  }

  if (pathname === '/api/employees' && method === 'POST') {
    const emp = { id: nextId(db.employees), ...body, status: 'active', today_status: null, check_in: null, check_out: null, attendance_notes: '', corrected_by: null };
    db.employees.push(emp);
    saveDB(db);
    return { employee: emp } as T;
  }

  if (pathname === '/api/employees/attendance' && method === 'POST') {
    const emp = db.employees.find((e) => e.id === body.employee_id);
    if (!emp) throw new Error('Employee not found.');
    const nowTime = new Date().toTimeString().slice(0, 5);
    if (body.action === 'check_in') {
      emp.today_status = 'present';
      emp.check_in = nowTime;
    } else if (body.action === 'check_out') {
      emp.check_out = nowTime;
    } else {
      emp.today_status = body.status || 'present';
      emp.check_in = body.check_in || emp.check_in;
      emp.check_out = body.check_out || emp.check_out;
      emp.attendance_notes = body.notes || '';
      emp.corrected_by = user.id;
      db.activity_logs.unshift({
        id: nextId(db.activity_logs),
        actor_name: user.full_name,
        action: 'ATTENDANCE_CORRECTED',
        entity_type: 'employee',
        details: `Corrected attendance for ${emp.full_name} to ${emp.today_status}.`,
        is_simulated: 0,
        created_at: nowIso(),
      });
    }
    saveDB(db);
    return { attendance: emp } as T;
  }

  if (pathname === '/api/employees/attendance/report') {
    const summary: Record<string, number> = {};
    db.employees.forEach((e) => {
      if (e.today_status) summary[e.today_status] = (summary[e.today_status] || 0) + 1;
    });
    return {
      date: todayStr(),
      summary,
      correction_logs: db.activity_logs.filter((l) => l.action === 'ATTENDANCE_CORRECTED'),
    } as T;
  }

  if (pathname === '/api/supply-chain/suppliers') {
    return { items: db.suppliers } as T;
  }

  if (pathname === '/api/supply-chain/orders' && method === 'GET') {
    return { items: db.orders } as T;
  }

  if (pathname === '/api/supply-chain/orders' && method === 'POST') {
    const sup = db.suppliers.find((s) => s.id === body.supplier_id);
    const ord = { id: nextId(db.orders), ...body, supplier_name: sup?.name || 'Direct', status: 'placed', order_date: todayStr(), tracking_code: `TRK-${Date.now().toString().slice(-5)}`, updated_at: nowIso() };
    db.orders.unshift(ord);
    saveDB(db);
    return { order: ord, alert: null } as T;
  }

  if (pathname.match(/^\/api\/supply-chain\/orders\/\d+\/status$/) && method === 'PATCH') {
    const id = Number(pathname.split('/')[4]);
    const ord = db.orders.find((o) => o.id === id);
    if (ord) ord.status = body.status;
    saveDB(db);
    return { order: ord, alert: null } as T;
  }

  if (pathname === '/api/ai/insights') {
    const low = db.products.filter((p) => p.quantity < p.reorder_threshold);
    return {
      generated_at: nowIso(),
      data_source: 'live_database',
      methodology_note: 'Insights derived directly from current OPERIX operational records.',
      insights: [
        {
          id: 'ins-1',
          domain: 'inventory',
          priority: low.length ? 'critical' : 'low',
          title: low.length ? `Replenishment Priority: ${low[0].name}` : 'All Inventory Above Thresholds',
          observed_data: low.length ? `${low.length} SKUs are below reorder threshold. ${low[0].name} has ${low[0].quantity} ${low[0].unit}.` : 'All tracked SKUs are healthy.',
          ai_recommendation: low.length ? `Issue purchase order to ${low[0].supplier_name || 'supplier'} to restore safety stock.` : 'Maintain current cycle count cadence.',
          explanation: 'Computed from live product quantities and reorder thresholds.',
        },
      ],
    } as T;
  }

  if (pathname === '/api/analytics') {
    const byCat: Record<string, { sku_count: number; total_units: number; total_value: number }> = {};
    db.products.forEach((p) => {
      byCat[p.category] = byCat[p.category] || { sku_count: 0, total_units: 0, total_value: 0 };
      byCat[p.category].sku_count += 1;
      byCat[p.category].total_units += p.quantity;
      byCat[p.category].total_value += p.quantity * p.unit_price;
    });
    return {
      generated_at: nowIso(),
      inventory_by_category: Object.entries(byCat).map(([category, v]) => ({ category, ...v })),
      attendance_by_department: [{ department: 'Operations', headcount: db.employees.length, present_records: 5, absent_records: 1 }],
      crm_pipeline: [],
      supply_chain_spend: [],
    } as T;
  }

  throw new Error(`Endpoint not available: ${pathname}`);
}
