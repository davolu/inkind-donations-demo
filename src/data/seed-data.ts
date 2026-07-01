// ============================================================
// Kindwell — seed dataset. Single source of truth for BOTH the
// Postgres seed (prisma/seed-core.ts) and the in-memory JSON
// fallback (src/lib/store.ts), so the live site looks identical
// whether or not a database is attached.
// ============================================================
import type {
  Acknowledgment,
  CatalogItem,
  Donation,
  DonationLine,
  Need,
  Nonprofit,
  PurchaseOrder,
  Supplier,
  User,
} from "@/lib/types";

export const BRAND = {
  name: "Kindwell",
  short: "Kindwell",
  tagline: "In-kind giving, with measurable impact.",
  blurb:
    "Kindwell connects donors who give goods and services with the nonprofits that need them — and automates the procurement and fulfilment in between.",
};

// ---- Demo credentials (overridable via env in seed-core) ----
export const DEMO_USERS = {
  donor: { email: "donor@kindwell.org", password: "donor2026" },
  nonprofit: { email: "partner@kindwell.org", password: "partner2026" },
  admin: { email: "admin@kindwell.org", password: "admin2026" },
};

export const users: User[] = [
  {
    id: "u-donor",
    email: DEMO_USERS.donor.email,
    name: "Maya Chen",
    password: DEMO_USERS.donor.password,
    role: "DONOR",
    company: "Meridian Technologies",
    phone: "(415) 555-0142",
  },
  {
    id: "u-donor2",
    email: "james@northwind.com",
    name: "James Okafor",
    password: "donor2026",
    role: "DONOR",
    company: "Northwind Foundation",
    phone: "(503) 555-0188",
  },
  {
    id: "u-np",
    email: DEMO_USERS.nonprofit.email,
    name: "Grace Mbeki",
    password: DEMO_USERS.nonprofit.password,
    role: "NONPROFIT",
    company: "Hearthside Food Bank",
    phone: "(510) 555-0110",
  },
  {
    id: "u-admin",
    email: DEMO_USERS.admin.email,
    name: "Samuel Reed",
    password: DEMO_USERS.admin.password,
    role: "ADMIN",
    company: "Kindwell",
    phone: "(628) 555-0100",
  },
];

export const nonprofits: Nonprofit[] = [
  {
    id: "np-1",
    name: "Hearthside Food Bank",
    mission: "Ending hunger across the East Bay with dignity and fresh food.",
    category: "FOOD",
    city: "Oakland",
    state: "CA",
    accent: "amber",
    managerId: "u-np",
  },
  {
    id: "np-2",
    name: "Brightpath Youth Shelter",
    mission: "Safe housing and a path forward for unaccompanied youth.",
    category: "HOUSEHOLD",
    city: "Portland",
    state: "OR",
    accent: "sky",
    managerId: null,
  },
  {
    id: "np-3",
    name: "New Roots Refugee Center",
    mission: "Helping newly arrived families build a stable, welcoming home.",
    category: "CLOTHING",
    city: "Austin",
    state: "TX",
    accent: "violet",
    managerId: null,
  },
  {
    id: "np-4",
    name: "Cornerstone Community Clinic",
    mission: "Free primary and preventive care for uninsured neighbors.",
    category: "MEDICAL",
    city: "Phoenix",
    state: "AZ",
    accent: "emerald",
    managerId: null,
  },
];

export const catalog: CatalogItem[] = [
  {
    id: "ci-foodbox",
    sku: "FD-BOX",
    name: "Emergency Food Box",
    type: "GOODS",
    category: "FOOD",
    unit: "box",
    unitValue: 45,
    impactMetric: "meals",
    impactPerUnit: 20,
    description: "A week of shelf-stable meals for a family of four.",
    active: true,
  },
  {
    id: "ci-grocery",
    sku: "FD-CRATE",
    name: "Fresh Grocery Crate",
    type: "GOODS",
    category: "FOOD",
    unit: "crate",
    unitValue: 55,
    impactMetric: "meals",
    impactPerUnit: 25,
    description: "Fresh produce, dairy, and protein for balanced meals.",
    active: true,
  },
  {
    id: "ci-blanket",
    sku: "HH-BLNK",
    name: "Winter Blanket",
    type: "GOODS",
    category: "HOUSEHOLD",
    unit: "each",
    unitValue: 25,
    impactMetric: "people kept warm",
    impactPerUnit: 1,
    description: "Heavy fleece blanket for cold-weather sheltering.",
    active: true,
  },
  {
    id: "ci-hygiene",
    sku: "HY-KIT",
    name: "Hygiene Kit",
    type: "GOODS",
    category: "HYGIENE",
    unit: "kit",
    unitValue: 18,
    impactMetric: "people served",
    impactPerUnit: 1,
    description: "Soap, toothbrush, sanitary and personal-care essentials.",
    active: true,
  },
  {
    id: "ci-school",
    sku: "SC-PACK",
    name: "School Supply Pack",
    type: "GOODS",
    category: "SCHOOL_SUPPLIES",
    unit: "pack",
    unitValue: 30,
    impactMetric: "students",
    impactPerUnit: 1,
    description: "A full year of notebooks, pens, and a backpack per student.",
    active: true,
  },
  {
    id: "ci-coat",
    sku: "CL-COAT",
    name: "Winter Coat",
    type: "GOODS",
    category: "CLOTHING",
    unit: "each",
    unitValue: 60,
    impactMetric: "people kept warm",
    impactPerUnit: 1,
    description: "Insulated, weather-rated coat in assorted sizes.",
    active: true,
  },
  {
    id: "ci-firstaid",
    sku: "MD-FAK",
    name: "First Aid Kit",
    type: "GOODS",
    category: "MEDICAL",
    unit: "kit",
    unitValue: 35,
    impactMetric: "people served",
    impactPerUnit: 4,
    description: "Clinic-grade first aid supplies for community response.",
    active: true,
  },
  {
    id: "ci-laptop",
    sku: "TC-LAP",
    name: "Refurbished Laptop",
    type: "GOODS",
    category: "TECHNOLOGY",
    unit: "each",
    unitValue: 220,
    impactMetric: "students",
    impactPerUnit: 1,
    description: "Refurbished laptop to close the digital divide for a student.",
    active: true,
  },
  {
    id: "ci-legal",
    sku: "SV-LEGAL",
    name: "Pro Bono Legal Hour",
    type: "SERVICE",
    category: "PROFESSIONAL_SERVICE",
    unit: "hour",
    unitValue: 150,
    impactMetric: "hours of counsel",
    impactPerUnit: 1,
    description: "Immigration and housing legal counsel from licensed attorneys.",
    active: true,
  },
  {
    id: "ci-telehealth",
    sku: "SV-TELE",
    name: "Telehealth Consult",
    type: "SERVICE",
    category: "MEDICAL",
    unit: "session",
    unitValue: 90,
    impactMetric: "hours of care",
    impactPerUnit: 1,
    description: "A remote clinical consultation with a volunteer physician.",
    active: true,
  },
];

export const suppliers: Supplier[] = [
  {
    id: "sup-food",
    name: "Regional Food Distributors",
    category: "FOOD",
    contactEmail: "orders@rfd-supply.example",
    leadTimeDays: 3,
    active: true,
  },
  {
    id: "sup-general",
    name: "Civic Goods Wholesale",
    category: "HOUSEHOLD",
    contactEmail: "fulfillment@civicgoods.example",
    leadTimeDays: 5,
    active: true,
  },
  {
    id: "sup-medical",
    name: "MedSupply Direct",
    category: "MEDICAL",
    contactEmail: "po@medsupplydirect.example",
    leadTimeDays: 4,
    active: true,
  },
  {
    id: "sup-tech",
    name: "ReNew Tech Refurbishers",
    category: "TECHNOLOGY",
    contactEmail: "intake@renewtech.example",
    leadTimeDays: 7,
    active: true,
  },
  {
    id: "sup-apparel",
    name: "Apparel Collective",
    category: "CLOTHING",
    contactEmail: "wholesale@apparelcollective.example",
    leadTimeDays: 6,
    active: true,
  },
];

export const needs: Need[] = [
  // Hearthside Food Bank
  { id: "nd-1", nonprofitId: "np-1", catalogItemId: "ci-foodbox", targetQty: 200, fulfilledQty: 80, priority: "URGENT", note: "Summer demand is up 30% — boxes go out same day.", createdAt: "2026-05-01T09:00:00.000Z" },
  { id: "nd-2", nonprofitId: "np-1", catalogItemId: "ci-grocery", targetQty: 100, fulfilledQty: 20, priority: "HIGH", note: "Fresh crates for our weekend distribution.", createdAt: "2026-05-04T09:00:00.000Z" },
  { id: "nd-3", nonprofitId: "np-1", catalogItemId: "ci-hygiene", targetQty: 80, fulfilledQty: 15, priority: "MEDIUM", note: null, createdAt: "2026-05-06T09:00:00.000Z" },
  // Brightpath Youth Shelter
  { id: "nd-4", nonprofitId: "np-2", catalogItemId: "ci-blanket", targetQty: 150, fulfilledQty: 40, priority: "HIGH", note: "Intake doubled ahead of winter.", createdAt: "2026-05-02T09:00:00.000Z" },
  { id: "nd-5", nonprofitId: "np-2", catalogItemId: "ci-school", targetQty: 120, fulfilledQty: 30, priority: "MEDIUM", note: "Back-to-school packs for residents.", createdAt: "2026-05-09T09:00:00.000Z" },
  { id: "nd-6", nonprofitId: "np-2", catalogItemId: "ci-laptop", targetQty: 25, fulfilledQty: 5, priority: "MEDIUM", note: "For our job-readiness lab.", createdAt: "2026-05-12T09:00:00.000Z" },
  // New Roots Refugee Center
  { id: "nd-7", nonprofitId: "np-3", catalogItemId: "ci-coat", targetQty: 100, fulfilledQty: 25, priority: "URGENT", note: "First winter for most arriving families.", createdAt: "2026-04-20T09:00:00.000Z" },
  { id: "nd-8", nonprofitId: "np-3", catalogItemId: "ci-hygiene", targetQty: 60, fulfilledQty: 18, priority: "MEDIUM", note: null, createdAt: "2026-04-24T09:00:00.000Z" },
  { id: "nd-9", nonprofitId: "np-3", catalogItemId: "ci-legal", targetQty: 40, fulfilledQty: 8, priority: "HIGH", note: "Asylum filing deadlines are tight.", createdAt: "2026-04-28T09:00:00.000Z" },
  // Cornerstone Community Clinic
  { id: "nd-10", nonprofitId: "np-4", catalogItemId: "ci-firstaid", targetQty: 70, fulfilledQty: 12, priority: "HIGH", note: "Restocking mobile clinic vans.", createdAt: "2026-05-03T09:00:00.000Z" },
  { id: "nd-11", nonprofitId: "np-4", catalogItemId: "ci-telehealth", targetQty: 50, fulfilledQty: 9, priority: "MEDIUM", note: "Volunteer physician hours for rural patients.", createdAt: "2026-05-07T09:00:00.000Z" },
];

export const donations: Donation[] = [
  {
    id: "don-1041", number: "DON-1041", status: "ACKNOWLEDGED", donorId: "u-donor", nonprofitId: "np-3",
    donorNote: "Hope this helps families stay warm this winter.",
    totalValue: 1500, itemCount: 25,
    pledgedAt: "2026-04-15T16:00:00.000Z", fulfilledAt: "2026-04-21T16:00:00.000Z",
    receivedAt: "2026-04-25T16:00:00.000Z", acknowledgedAt: "2026-04-28T16:00:00.000Z",
    createdAt: "2026-04-15T16:00:00.000Z",
  },
  {
    id: "don-1042", number: "DON-1042", status: "ACKNOWLEDGED", donorId: "u-donor", nonprofitId: "np-1",
    donorNote: "From the whole Meridian team — thank you for what you do.",
    totalValue: 2250, itemCount: 50,
    pledgedAt: "2026-05-10T16:00:00.000Z", fulfilledAt: "2026-05-14T16:00:00.000Z",
    receivedAt: "2026-05-18T16:00:00.000Z", acknowledgedAt: "2026-05-20T16:00:00.000Z",
    createdAt: "2026-05-10T16:00:00.000Z",
  },
  {
    id: "don-1043", number: "DON-1043", status: "RECEIVED", donorId: "u-donor", nonprofitId: "np-1",
    donorNote: "A mix of fresh and shelf-stable for the weekend drive.",
    totalValue: 1370, itemCount: 35,
    pledgedAt: "2026-06-05T16:00:00.000Z", fulfilledAt: "2026-06-09T16:00:00.000Z",
    receivedAt: "2026-06-12T16:00:00.000Z", acknowledgedAt: null,
    createdAt: "2026-06-05T16:00:00.000Z",
  },
  {
    id: "don-1044", number: "DON-1044", status: "FULFILLED", donorId: "u-donor", nonprofitId: "np-1",
    donorNote: null,
    totalValue: 1350, itemCount: 30,
    pledgedAt: "2026-06-18T16:00:00.000Z", fulfilledAt: "2026-06-24T16:00:00.000Z",
    receivedAt: null, acknowledgedAt: null,
    createdAt: "2026-06-18T16:00:00.000Z",
  },
  {
    id: "don-1045", number: "DON-1045", status: "PROCURING", donorId: "u-donor", nonprofitId: "np-2",
    donorNote: "For the job-readiness lab.",
    totalValue: 1100, itemCount: 5,
    pledgedAt: "2026-06-26T16:00:00.000Z", fulfilledAt: null, receivedAt: null, acknowledgedAt: null,
    createdAt: "2026-06-26T16:00:00.000Z",
  },
  {
    id: "don-1046", number: "DON-1046", status: "PLEDGED", donorId: "u-donor2", nonprofitId: "np-4",
    donorNote: "Happy to cover volunteer physician sessions.",
    totalValue: 900, itemCount: 10,
    pledgedAt: "2026-06-29T16:00:00.000Z", fulfilledAt: null, receivedAt: null, acknowledgedAt: null,
    createdAt: "2026-06-29T16:00:00.000Z",
  },
];

export const donationLines: DonationLine[] = [
  { id: "dl-1041a", donationId: "don-1041", catalogItemId: "ci-coat", quantity: 25, unitValue: 60, lineValue: 1500, impactMetric: "people kept warm", impactValue: 25 },
  { id: "dl-1042a", donationId: "don-1042", catalogItemId: "ci-foodbox", quantity: 50, unitValue: 45, lineValue: 2250, impactMetric: "meals", impactValue: 1000 },
  { id: "dl-1043a", donationId: "don-1043", catalogItemId: "ci-grocery", quantity: 20, unitValue: 55, lineValue: 1100, impactMetric: "meals", impactValue: 500 },
  { id: "dl-1043b", donationId: "don-1043", catalogItemId: "ci-hygiene", quantity: 15, unitValue: 18, lineValue: 270, impactMetric: "people served", impactValue: 15 },
  { id: "dl-1044a", donationId: "don-1044", catalogItemId: "ci-foodbox", quantity: 30, unitValue: 45, lineValue: 1350, impactMetric: "meals", impactValue: 600 },
  { id: "dl-1045a", donationId: "don-1045", catalogItemId: "ci-laptop", quantity: 5, unitValue: 220, lineValue: 1100, impactMetric: "students", impactValue: 5 },
  { id: "dl-1046a", donationId: "don-1046", catalogItemId: "ci-telehealth", quantity: 10, unitValue: 90, lineValue: 900, impactMetric: "hours of care", impactValue: 10 },
];

export const purchaseOrders: PurchaseOrder[] = [
  { id: "po-5041", number: "PO-5041", status: "SHIPPED", donationId: "don-1041", supplierId: "sup-apparel", totalCost: 1050, supplierRef: "AC-77410", createdAt: "2026-04-15T16:05:00.000Z", sentAt: "2026-04-15T16:05:00.000Z", shippedAt: "2026-04-21T16:00:00.000Z" },
  { id: "po-5042", number: "PO-5042", status: "SHIPPED", donationId: "don-1042", supplierId: "sup-food", totalCost: 1575, supplierRef: "RFD-88231", createdAt: "2026-05-10T16:05:00.000Z", sentAt: "2026-05-10T16:05:00.000Z", shippedAt: "2026-05-14T16:00:00.000Z" },
  { id: "po-5043", number: "PO-5043", status: "SHIPPED", donationId: "don-1043", supplierId: "sup-food", totalCost: 959, supplierRef: "RFD-88456", createdAt: "2026-06-05T16:05:00.000Z", sentAt: "2026-06-05T16:05:00.000Z", shippedAt: "2026-06-09T16:00:00.000Z" },
  { id: "po-5044", number: "PO-5044", status: "SHIPPED", donationId: "don-1044", supplierId: "sup-food", totalCost: 945, supplierRef: "RFD-88702", createdAt: "2026-06-18T16:05:00.000Z", sentAt: "2026-06-18T16:05:00.000Z", shippedAt: "2026-06-24T16:00:00.000Z" },
  { id: "po-5045", number: "PO-5045", status: "SENT", donationId: "don-1045", supplierId: "sup-tech", totalCost: 770, supplierRef: "RNT-40192", createdAt: "2026-06-26T16:05:00.000Z", sentAt: "2026-06-26T16:05:00.000Z", shippedAt: null },
];

export const acknowledgments: Acknowledgment[] = [
  { id: "ack-1041", donationId: "don-1041", message: "Your coats reached 25 newly arrived neighbors before the first cold snap. From all of us at New Roots — thank you.", signedBy: "New Roots Family Services", createdAt: "2026-04-28T16:00:00.000Z" },
  { id: "ack-1042", donationId: "don-1042", message: "Maya — your 50 food boxes became 1,000 meals for East Bay families this month. We're so grateful to you and the Meridian team.", signedBy: "Grace Mbeki, Hearthside Food Bank", createdAt: "2026-05-20T16:00:00.000Z" },
];
