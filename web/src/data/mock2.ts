// Sample data for the remaining modules: orders and payments, catalog, marketing, sequences, reports, settings, B2C.
import { customers, orders, type Order } from './mock'

// ---- Orders and payments -------------------------------------------------------------------

export type OrderLine = { productId: string; qty: number; unitPrice: number; discount: number }
export type OrderEvent = { at: string; kind: 'confirmed' | 'delivered' | 'invoiced' | 'payment' | 'note' | 'overdue'; text: string; amount?: number; by?: string }
export type Milestone = { title: string; due: string; done: boolean; ownerId: string }
export type OrderDetail = {
  orderId: string
  dealId?: string
  poNumber: string
  lines: OrderLine[]
  deliveryDate: string
  deliveredAt?: string
  terms: string
  events: OrderEvent[]
  paid: number
  milestones?: Milestone[] // service work
  hours?: { sold: number; logged: number }
  recurring?: { every: 'month' | 'quarter' | 'year'; amount: number; nextInvoice: string; invoiced: number; of: number; renewsAt: string }
  project?: Project
}
export type Phase = { name: string; start: string; end: string; status: 'Done' | 'In progress' | 'Planned'; billing: number; invoiced: boolean }
export type ChangeOrder = { title: string; amount: number; status: 'Approved' | 'Proposed' | 'Declined' }
export type Project = { managerId: string; health: 'On track' | 'At risk' | 'Late'; budgetHours: number; loggedHours: number; phases: Phase[]; changeOrders: ChangeOrder[]; summary: string }

export const orderDetails: Record<string, OrderDetail> = {
  o2: {
    orderId: 'o2',
    dealId: 'd12',
    poNumber: 'PO-NW-5521',
    lines: [{ productId: 'pr1', qty: 40, unitPrice: 540, discount: 10 }, { productId: 'pr5', qty: 2, unitPrice: 1200, discount: 0 }],
    deliveryDate: '2026-11-20',
    terms: 'Net 30',
    paid: 0,
    events: [
      { at: '2026-11-05T10:20:00', kind: 'confirmed', text: 'Order confirmed from opportunity "Driver app pilot". PO-NW-5521 received.', by: 'u1' },
      { at: '2026-11-06T09:00:00', kind: 'note', text: 'Warehouse: 40 seats provisioned, training booked 18 Nov.', by: 'u1' },
    ],
  },
  o1: {
    orderId: 'o1',
    poNumber: 'PO-NW-5488',
    lines: [{ productId: 'pr1', qty: 85, unitPrice: 540, discount: 5 }],
    deliveryDate: '2026-10-30',
    deliveredAt: '2026-10-29',
    terms: 'Net 30',
    paid: 0,
    events: [
      { at: '2026-10-28T14:00:00', kind: 'confirmed', text: 'Renewal order confirmed. PO-NW-5488 received.', by: 'u1' },
      { at: '2026-10-29T08:30:00', kind: 'delivered', text: '85 licences renewed for 12 months.' },
      { at: '2026-10-29T09:00:00', kind: 'invoiced', text: 'INV-2026-301 issued, due 28 Nov.', amount: 44000 },
    ],
  },
  o6: {
    orderId: 'o6',
    dealId: 'd13',
    poNumber: 'PO-KH-2210',
    lines: [{ productId: 'pr1', qty: 50, unitPrice: 540, discount: 0 }, { productId: 'pr2', qty: 1, unitPrice: 4500, discount: 0 }, { productId: 'pr5', qty: 4, unitPrice: 1200, discount: 0 }],
    deliveryDate: '2026-11-01',
    deliveredAt: '2026-10-31',
    terms: 'Net 30',
    paid: 18000,
    events: [
      { at: '2026-10-15T11:00:00', kind: 'confirmed', text: 'Order confirmed from opportunity "Pharmacy module". PO-KH-2210 received.', by: 'u3' },
      { at: '2026-10-31T16:00:00', kind: 'delivered', text: 'Pharmacy module live at 2 clinics.' },
      { at: '2026-10-16T09:00:00', kind: 'invoiced', text: 'INV-2026-296 issued, due 15 Nov.', amount: 36000 },
      { at: '2026-11-04T10:00:00', kind: 'payment', text: 'Partial payment received by bank transfer.', amount: 18000, by: 'u3' },
    ],
  },
  o10: {
    orderId: 'o10',
    poNumber: 'PO-TA-0931',
    lines: [{ productId: 'pr1', qty: 30, unitPrice: 540, discount: 0 }],
    deliveryDate: '2026-06-20',
    deliveredAt: '2026-06-20',
    terms: 'Net 30',
    paid: 0,
    events: [
      { at: '2026-06-18T09:00:00', kind: 'confirmed', text: 'Order confirmed. PO-TA-0931 received.', by: 'u3' },
      { at: '2026-06-20T10:00:00', kind: 'delivered', text: '30 licences, 6 months.' },
      { at: '2026-06-19T09:00:00', kind: 'invoiced', text: 'INV-2026-224 issued, due 19 Jul.', amount: 18500 },
      { at: '2026-07-20T06:00:00', kind: 'overdue', text: 'Invoice INV-2026-224 is overdue. Reminder sent automatically.' },
      { at: '2026-09-02T06:00:00', kind: 'overdue', text: '45 days overdue. Account flagged at risk; new orders need finance approval.' },
    ],
  },
}

orderDetails.o15 = {
  orderId: 'o15',
  poNumber: 'PO-SE-0440',
  lines: [{ productId: 'pr7', qty: 3, unitPrice: 1500, discount: 0 }, { productId: 'pr9', qty: 24, unitPrice: 150, discount: 0 }, { productId: 'pr6', qty: 4, unitPrice: 320, discount: 5 }],
  deliveryDate: '2026-12-05',
  terms: 'Net 30',
  paid: 0,
  hours: { sold: 24, logged: 6 },
  milestones: [
    { title: 'Kick-off and site survey', due: '2026-11-12', done: true, ownerId: 'u4' },
    { title: 'Install Perth site', due: '2026-11-19', done: false, ownerId: 'u4' },
    { title: 'Install Fremantle and Bunbury', due: '2026-11-28', done: false, ownerId: 'u4' },
    { title: 'Handover and sign-off', due: '2026-12-05', done: false, ownerId: 'u4' },
  ],
  events: [
    { at: '2026-11-06T10:00:00', kind: 'confirmed', text: 'Order confirmed from opportunity "Site rollout". PO-SE-0440 received.', by: 'u4' },
    { at: '2026-11-12T16:30:00', kind: 'note', text: 'Site survey done at Perth, 6 hours logged. Fremantle needs a longer cable run; quoted as a change order.', by: 'u4' },
  ],
}
orderDetails.o16 = {
  orderId: 'o16',
  poNumber: 'PO-KH-2231',
  lines: [{ productId: 'pr8', qty: 12, unitPrice: 900, discount: 0 }],
  deliveryDate: '2026-11-01',
  deliveredAt: '2026-11-01',
  terms: 'Net 14',
  paid: 900,
  recurring: { every: 'month', amount: 900, nextInvoice: '2026-12-01', invoiced: 2, of: 12, renewsAt: '2027-10-31' },
  events: [
    { at: '2026-10-20T09:00:00', kind: 'confirmed', text: 'Retainer agreed: 12 months, billed monthly. PO-KH-2231 received.', by: 'u3' },
    { at: '2026-11-01T06:00:00', kind: 'delivered', text: 'Service started. Named engineer: Dion Pratama. SLA: 4-hour response.' },
    { at: '2026-11-01T06:05:00', kind: 'invoiced', text: 'INV-2026-299 issued for November, due 15 Nov.', amount: 900 },
    { at: '2026-11-08T11:00:00', kind: 'payment', text: 'November invoice paid.', amount: 900 },
    { at: '2026-11-01T06:05:00', kind: 'note', text: 'Next invoice 1 Dec, raised automatically.' },
  ],
}

orderDetails.o17 = {
  orderId: 'o17',
  dealId: 'd1',
  poNumber: 'PO-NW-5470',
  lines: [{ productId: 'pr2', qty: 1, unitPrice: 4500, discount: 0 }, { productId: 'pr9', qty: 380, unitPrice: 150, discount: 10 }, { productId: 'pr7', qty: 4, unitPrice: 1500, discount: 0 }, { productId: 'pr6', qty: 60, unitPrice: 290, discount: 0 }],
  deliveryDate: '2027-02-27',
  terms: 'Milestone billing, Net 30',
  paid: 21500,
  hours: { sold: 380, logged: 142 },
  project: {
    managerId: 'u1',
    health: 'At risk',
    budgetHours: 380,
    loggedHours: 142,
    summary: 'Replace the paper picking process at the Rotterdam hub with the mobile app and scanners. 4 phases, fixed price per phase, hours tracked against budget.',
    phases: [
      { name: 'Discovery and design', start: '2026-10-13', end: '2026-10-31', status: 'Done', billing: 21500, invoiced: true },
      { name: 'Build and integration', start: '2026-11-03', end: '2026-12-12', status: 'In progress', billing: 30100, invoiced: false },
      { name: 'Pilot, zone A', start: '2026-12-15', end: '2027-01-23', status: 'Planned', billing: 17200, invoiced: false },
      { name: 'Rollout and handover', start: '2027-01-26', end: '2027-02-27', status: 'Planned', billing: 17200, invoiced: false },
    ],
    changeOrders: [
      { title: 'Extra WMS integration (SAP connector)', amount: 9800, status: 'Approved' },
      { title: 'Second pilot zone', amount: 6400, status: 'Proposed' },
    ],
  },
  events: [
    { at: '2026-10-10T09:00:00', kind: 'confirmed', text: 'Project confirmed from opportunity "Rotterdam hub rollout". Signed SOW and PO-NW-5470 received.', by: 'u1' },
    { at: '2026-10-31T17:00:00', kind: 'note', text: 'Phase 1 signed off by Jonas Berg. Design document v1.2 accepted.', by: 'u1' },
    { at: '2026-11-01T09:00:00', kind: 'invoiced', text: 'Milestone 1 invoiced: INV-2026-300, due 1 Dec.', amount: 21500 },
    { at: '2026-11-05T14:00:00', kind: 'note', text: 'Change order approved: SAP connector, +$9,800, +40 hours. Phase 2 end moves to 12 Dec.', by: 'u1' },
    { at: '2026-11-06T10:30:00', kind: 'payment', text: 'Milestone 1 paid early.', amount: 21500 },
    { at: '2026-11-08T18:00:00', kind: 'overdue', text: 'Hours burn ahead of plan: 37% of budget used, 28% of work done. Flagged at risk.' },
  ],
}

orderDetails.o18 = {
  orderId: 'o18',
  poNumber: 'PO-KH-2204',
  lines: [{ productId: 'pr2', qty: 1, unitPrice: 4500, discount: 0 }, { productId: 'pr9', qty: 200, unitPrice: 150, discount: 0 }, { productId: 'pr5', qty: 6, unitPrice: 1200, discount: 0 }],
  deliveryDate: '2027-01-16',
  terms: 'Milestone billing, Net 30',
  paid: 12000,
  hours: { sold: 200, logged: 84 },
  project: {
    managerId: 'u3',
    health: 'On track',
    budgetHours: 200,
    loggedHours: 84,
    summary: 'Replace paper intake forms with tablets at 3 clinics. 3 phases, billed on sign-off.',
    phases: [
      { name: 'Design forms and workflow', start: '2026-09-23', end: '2026-10-10', status: 'Done', billing: 12000, invoiced: true },
      { name: 'Pilot clinic', start: '2026-10-13', end: '2026-11-21', status: 'In progress', billing: 15000, invoiced: false },
      { name: 'Roll out to 2 clinics and train', start: '2026-11-24', end: '2027-01-16', status: 'Planned', billing: 15000, invoiced: false },
    ],
    changeOrders: [],
  },
  events: [
    { at: '2026-09-22T10:00:00', kind: 'confirmed', text: 'Project confirmed. Signed SOW and PO-KH-2204 received.', by: 'u3' },
    { at: '2026-10-10T16:00:00', kind: 'note', text: 'Phase 1 signed off by Dr. Sari Wulandari.', by: 'u3' },
    { at: '2026-10-02T09:00:00', kind: 'invoiced', text: 'Milestone 1 invoiced: INV-2026-288, due 1 Nov.', amount: 12000 },
    { at: '2026-10-28T11:00:00', kind: 'payment', text: 'Milestone 1 paid.', amount: 12000 },
  ],
}

export const orderDetail = (o: Order): OrderDetail =>
  orderDetails[o.id] ?? {
    orderId: o.id,
    poNumber: `PO-${o.number.slice(-4)}`,
    lines: [{ productId: 'pr1', qty: Math.max(1, Math.round(o.amount / 540)), unitPrice: 540, discount: 0 }],
    deliveryDate: o.date,
    deliveredAt: o.status === 'Confirmed' ? undefined : o.date,
    terms: customers.find((c) => c.id === o.customerId)?.paymentTerms ?? 'Net 30',
    paid: o.status === 'Paid' ? o.amount : 0,
    events: [
      { at: `${o.date}T09:00:00`, kind: 'confirmed', text: 'Order confirmed.' },
      ...(o.status !== 'Confirmed' ? [{ at: `${o.date}T15:00:00`, kind: 'delivered' as const, text: o.items }] : []),
      ...(o.status === 'Paid' ? [{ at: `${o.date}T15:00:00`, kind: 'payment' as const, text: 'Paid in full.', amount: o.amount }] : []),
    ],
  }

export const orderSteps = ['Confirmed', 'Delivered', 'Invoiced', 'Paid'] as const
/** Product, Service or Mixed, from the lines. Decides the wording: delivered vs completed, stock vs schedule. */
export type OrderKind = 'Product' | 'Service' | 'Mixed' | 'Project'
export const orderKind = (d: OrderDetail, kindOf: (productId: string) => 'Product' | 'Service'): OrderKind => {
  if (d.project) return 'Project'
  const kinds = new Set(d.lines.map((l) => kindOf(l.productId)))
  return kinds.size > 1 ? 'Mixed' : kinds.has('Service') ? 'Service' : 'Product'
}
export const orderStepIndex = (s: Order['status']) => Math.max(0, orderSteps.indexOf(s as (typeof orderSteps)[number]))

export const allOrders = orders

// ---- Catalog ---------------------------------------------------------------------------------

export type CatalogItem = {
  productId: string
  category: 'Licences' | 'Services' | 'Support' | 'Add-ons' | 'Hardware'
  description: string
  cost: number
  stock: number | null // null = not stocked (service)
  leadTimeDays: number
  active: boolean
  sold12m: number
  tiers: { minQty: number; price: number }[]
}

export const catalog: CatalogItem[] = [
  { productId: 'pr1', category: 'Licences', description: 'One named user for 12 months. Includes mobile app and standard support.', cost: 180, stock: null, leadTimeDays: 1, active: true, sold12m: 1860, tiers: [{ minQty: 1, price: 540 }, { minQty: 50, price: 496 }, { minQty: 150, price: 459 }] },
  { productId: 'pr2', category: 'Services', description: 'Setup, data migration from spreadsheets or another CRM, go-live support.', cost: 2600, stock: null, leadTimeDays: 14, active: true, sold12m: 23, tiers: [{ minQty: 1, price: 4500 }] },
  { productId: 'pr3', category: 'Support', description: '4-hour response, named support engineer, quarterly health check.', cost: 900, stock: null, leadTimeDays: 1, active: true, sold12m: 31, tiers: [{ minQty: 1, price: 2400 }] },
  { productId: 'pr4', category: 'Add-ons', description: 'REST API, webhooks and 100k calls per day.', cost: 300, stock: null, leadTimeDays: 1, active: true, sold12m: 19, tiers: [{ minQty: 1, price: 1800 }] },
  { productId: 'pr5', category: 'Services', description: 'On-site or remote, up to 12 people.', cost: 650, stock: null, leadTimeDays: 7, active: true, sold12m: 44, tiers: [{ minQty: 1, price: 1200 }, { minQty: 3, price: 1050 }] },
  { productId: 'pr6', category: 'Hardware', description: 'Rugged 2D scanner, paired to the mobile app. 2-year warranty.', cost: 190, stock: 42, leadTimeDays: 3, active: true, sold12m: 310, tiers: [{ minQty: 1, price: 320 }, { minQty: 25, price: 290 }] },
  { productId: 'pr7', category: 'Services', description: 'Engineer on site: install, configure, test, train the local lead. One working day per site.', cost: 700, stock: null, leadTimeDays: 10, active: true, sold12m: 27, tiers: [{ minQty: 1, price: 1500 }, { minQty: 5, price: 1350 }] },
  { productId: 'pr8', category: 'Support', description: 'Named engineer, monthly health check, 4-hour response, up to 10 hours of changes a month. 12-month term, billed monthly.', cost: 380, stock: null, leadTimeDays: 1, active: true, sold12m: 96, tiers: [{ minQty: 1, price: 900 }] },
  { productId: 'pr9', category: 'Services', description: 'Consulting or custom work by the hour. Logged against the order.', cost: 70, stock: null, leadTimeDays: 1, active: true, sold12m: 612, tiers: [{ minQty: 1, price: 150 }, { minQty: 40, price: 135 }] },
]

export type PriceBook = { id: string; name: string; currency: string; adjust: number; appliesTo: string; products: number; default?: boolean }
export const priceBooks: PriceBook[] = [
  { id: 'pb1', name: 'Standard', currency: 'USD', adjust: 0, appliesTo: 'Everyone', products: 9, default: true },
  { id: 'pb2', name: 'Partner resale', currency: 'USD', adjust: -20, appliesTo: 'Reseller partners', products: 9 },
  { id: 'pb3', name: 'Indonesia', currency: 'IDR', adjust: -8, appliesTo: 'Companies in Indonesia', products: 8 },
  { id: 'pb4', name: 'Education', currency: 'USD', adjust: -25, appliesTo: 'Industry: Education', products: 3 },
]

// ---- Marketing: forms -------------------------------------------------------------------------

export type FormField = { id: string; label: string; type: 'text' | 'email' | 'phone' | 'select' | 'textarea' | 'checkbox' | 'hidden'; required: boolean; maps: string }
export type WebForm = {
  id: string
  name: string
  kind: 'Embedded' | 'Landing page' | 'Popup'
  url: string
  status: 'Live' | 'Draft' | 'Paused'
  views30d: number
  submissions30d: number
  fields: FormField[]
  onSubmit: { create: 'Lead' | 'Contact'; owner: string; segment?: string; tag?: string; notify: boolean; doubleOptIn: boolean; thankYou: string }
  updatedAt: string
}

export const forms: WebForm[] = [
  {
    id: 'f1', name: 'Request a quote', kind: 'Embedded', url: 'spruce.example/pricing', status: 'Live', views30d: 4120, submissions30d: 143, updatedAt: '2026-10-30',
    fields: [
      { id: 'ff1', label: 'Work email', type: 'email', required: true, maps: 'contact.email' },
      { id: 'ff2', label: 'Full name', type: 'text', required: true, maps: 'contact.name' },
      { id: 'ff3', label: 'Company', type: 'text', required: true, maps: 'company.name' },
      { id: 'ff4', label: 'Team size', type: 'select', required: false, maps: 'company.size' },
      { id: 'ff5', label: 'What do you need?', type: 'textarea', required: false, maps: 'lead.notes' },
      { id: 'ff6', label: 'utm_source, utm_campaign', type: 'hidden', required: false, maps: 'lead.source' },
    ],
    onSubmit: { create: 'Lead', owner: 'Round robin · Sales', segment: 'Website leads', tag: 'pricing-page', notify: true, doubleOptIn: false, thankYou: 'Thanks. Someone from sales calls you within one working day.' },
  },
  {
    id: 'f2', name: 'Newsletter', kind: 'Popup', url: 'spruce.example/*', status: 'Live', views30d: 18400, submissions30d: 212, updatedAt: '2026-09-12',
    fields: [{ id: 'ff7', label: 'Email', type: 'email', required: true, maps: 'contact.email' }, { id: 'ff8', label: 'I agree to receive emails', type: 'checkbox', required: true, maps: 'contact.consent' }],
    onSubmit: { create: 'Contact', owner: 'Marketing', segment: 'Newsletter', notify: false, doubleOptIn: true, thankYou: 'Check your inbox to confirm.' },
  },
  {
    id: 'f3', name: 'Logistics webinar, 3 Dec', kind: 'Landing page', url: 'spruce.example/webinar-logistics', status: 'Live', views30d: 2210, submissions30d: 96, updatedAt: '2026-11-03',
    fields: [{ id: 'ff9', label: 'Work email', type: 'email', required: true, maps: 'contact.email' }, { id: 'ff10', label: 'Full name', type: 'text', required: true, maps: 'contact.name' }, { id: 'ff11', label: 'Company', type: 'text', required: false, maps: 'company.name' }],
    onSubmit: { create: 'Lead', owner: 'Maya Rahmani', segment: 'Webinar · Logistics Dec', tag: 'webinar', notify: false, doubleOptIn: false, thankYou: 'You are registered. Calendar invite is on its way.' },
  },
  {
    id: 'f4', name: 'Partner application', kind: 'Landing page', url: 'spruce.example/partners/apply', status: 'Draft', views30d: 0, submissions30d: 0, updatedAt: '2026-11-08',
    fields: [{ id: 'ff12', label: 'Company', type: 'text', required: true, maps: 'company.name' }, { id: 'ff13', label: 'Contact email', type: 'email', required: true, maps: 'contact.email' }, { id: 'ff14', label: 'Partner type', type: 'select', required: true, maps: 'partner.kind' }],
    onSubmit: { create: 'Lead', owner: 'Dion Pratama', tag: 'partner-application', notify: true, doubleOptIn: false, thankYou: 'Thanks. We review applications every Friday.' },
  },
]

export type Submission = { id: string; formId: string; at: string; name: string; email: string; company: string; source: string; became: string }
export const submissions: Submission[] = [
  { id: 's1', formId: 'f1', at: '2026-11-09T09:12:00', name: 'Priya Nair', email: 'priya@lumenretail.com', company: 'Lumen Retail', source: 'google / cpc · pricing-nov', became: 'Lead · Maya' },
  { id: 's2', formId: 'f1', at: '2026-11-08T17:40:00', name: 'Tomás Ferreira', email: 't.ferreira@portoferry.pt', company: 'Porto Ferry', source: 'linkedin / paid · q4-logistics', became: 'Lead · Lena' },
  { id: 's3', formId: 'f1', at: '2026-11-08T11:05:00', name: 'Nadia Khoury', email: 'nadia@cedarclinics.com', company: 'Cedar Clinics', source: 'direct', became: 'Existing contact, updated' },
  { id: 's4', formId: 'f3', at: '2026-11-08T08:30:00', name: 'Ahmed Saleh', email: 'ahmed@gulfhaul.ae', company: 'Gulf Haul', source: 'email / newsletter', became: 'Lead · Maya' },
  { id: 's5', formId: 'f2', at: '2026-11-07T21:14:00', name: '', email: 'k.ong@gmail.com', company: '', source: 'organic', became: 'Contact · awaiting confirmation' },
]

// ---- Marketing: email campaigns -------------------------------------------------------------

export type EmailCampaign = {
  id: string
  name: string
  subjectA: string
  subjectB?: string
  segment: string
  status: 'Draft' | 'Scheduled' | 'Sending' | 'Sent'
  sendAt: string
  recipients: number
  delivered: number
  opened: number
  clicked: number
  replied: number
  unsubscribed: number
  bounced: number
  ownerId: string
  template: string
}

export const emailCampaigns: EmailCampaign[] = [
  { id: 'e1', name: 'November product update', subjectA: 'New in Spruce: driver app, faster quotes', subjectB: 'Three things your team asked for', segment: 'All customers · opted in', status: 'Sent', sendAt: '2026-11-04T09:00:00', recipients: 1240, delivered: 1221, opened: 612, clicked: 188, replied: 14, unsubscribed: 6, bounced: 19, ownerId: 'u2', template: 'Product update' },
  { id: 'e2', name: 'Logistics webinar invite', subjectA: 'Cut quote-to-order time in half (webinar, 3 Dec)', segment: 'Logistics prospects', status: 'Sent', sendAt: '2026-11-02T08:30:00', recipients: 860, delivered: 849, opened: 331, clicked: 96, replied: 9, unsubscribed: 4, bounced: 11, ownerId: 'u2', template: 'Event invite' },
  { id: 'e3', name: 'Dormant customers, come back offer', subjectA: 'We miss you. 15% off your next order', segment: 'Dormant customers', status: 'Scheduled', sendAt: '2026-11-12T09:00:00', recipients: 84, delivered: 0, opened: 0, clicked: 0, replied: 0, unsubscribed: 0, bounced: 0, ownerId: 'u4', template: 'Offer' },
  { id: 'e4', name: 'Webinar reminder, 1 day before', subjectA: 'Tomorrow: quote-to-order webinar', segment: 'Webinar · Logistics Dec', status: 'Scheduled', sendAt: '2026-12-02T09:00:00', recipients: 96, delivered: 0, opened: 0, clicked: 0, replied: 0, unsubscribed: 0, bounced: 0, ownerId: 'u2', template: 'Event reminder' },
  { id: 'e5', name: 'Year-end pricing notice', subjectA: '2027 price list and how to lock in 2026 rates', segment: 'All customers · opted in', status: 'Draft', sendAt: '', recipients: 1240, delivered: 0, opened: 0, clicked: 0, replied: 0, unsubscribed: 0, bounced: 0, ownerId: 'u1', template: 'Announcement' },
]

export const emailTemplates = ['Product update', 'Event invite', 'Event reminder', 'Offer', 'Announcement', 'Plain text from a rep']

// ---- Marketing: campaigns and attribution ---------------------------------------------------

export type Campaign = {
  id: string
  name: string
  channel: 'Paid search' | 'Paid social' | 'Email' | 'Event' | 'Partner' | 'Content'
  status: 'Active' | 'Planned' | 'Ended'
  start: string
  end: string
  budget: number
  spent: number
  leads: number
  opportunities: number
  pipeline: number
  won: { first: number; last: number; linear: number }
  ownerId: string
}

export const campaigns: Campaign[] = [
  { id: 'cp1', name: 'Q4 logistics push', channel: 'Paid social', status: 'Active', start: '2026-10-01', end: '2026-12-31', budget: 24000, spent: 15800, leads: 212, opportunities: 31, pipeline: 418000, won: { first: 96000, last: 54000, linear: 71000 }, ownerId: 'u2' },
  { id: 'cp2', name: 'Pricing page search ads', channel: 'Paid search', status: 'Active', start: '2026-01-01', end: '2026-12-31', budget: 36000, spent: 31200, leads: 486, opportunities: 64, pipeline: 702000, won: { first: 188000, last: 241000, linear: 214000 }, ownerId: 'u2' },
  { id: 'cp3', name: 'Logistics webinar, 3 Dec', channel: 'Event', status: 'Active', start: '2026-11-01', end: '2026-12-03', budget: 6000, spent: 2100, leads: 96, opportunities: 4, pipeline: 61000, won: { first: 0, last: 0, linear: 0 }, ownerId: 'u2' },
  { id: 'cp4', name: 'Partner co-marketing, Cloudbase', channel: 'Partner', status: 'Active', start: '2026-06-01', end: '2027-05-31', budget: 12000, spent: 5400, leads: 38, opportunities: 12, pipeline: 236000, won: { first: 112000, last: 86000, linear: 98000 }, ownerId: 'u3' },
  { id: 'cp5', name: 'Healthcare case study series', channel: 'Content', status: 'Active', start: '2026-08-01', end: '2026-12-31', budget: 8000, spent: 6900, leads: 74, opportunities: 9, pipeline: 188000, won: { first: 34000, last: 72000, linear: 51000 }, ownerId: 'u4' },
  { id: 'cp6', name: 'Trade fair, Jakarta', channel: 'Event', status: 'Ended', start: '2026-03-10', end: '2026-03-12', budget: 18000, spent: 19400, leads: 140, opportunities: 22, pipeline: 0, won: { first: 142000, last: 88000, linear: 109000 }, ownerId: 'u3' },
  { id: 'cp7', name: '2027 price-lock email', channel: 'Email', status: 'Planned', start: '2026-12-01', end: '2026-12-20', budget: 0, spent: 0, leads: 0, opportunities: 0, pipeline: 0, won: { first: 0, last: 0, linear: 0 }, ownerId: 'u1' },
]

export type AttributionModel = 'first' | 'last' | 'linear'

// ---- Marketing: journeys ------------------------------------------------------------------------

export type JourneyNode = { id: string; kind: 'trigger' | 'wait' | 'branch' | 'email' | 'task' | 'field' | 'exit'; title: string; detail: string; count: number; yes?: string; no?: string }
export type Journey = { id: string; name: string; status: 'Active' | 'Paused' | 'Draft'; entered: number; active: number; completed: number; goal: string; goalHit: number; nodes: JourneyNode[]; updatedAt: string }

export const journeys: Journey[] = [
  {
    id: 'j1', name: 'New website lead follow-up', status: 'Active', entered: 412, active: 38, completed: 374, goal: 'Opportunity created', goalHit: 61, updatedAt: '2026-10-22',
    nodes: [
      { id: 'n1', kind: 'trigger', title: 'Form submitted', detail: 'Request a quote', count: 412 },
      { id: 'n2', kind: 'email', title: 'Send email', detail: 'Thanks, here is the catalogue', count: 412 },
      { id: 'n3', kind: 'task', title: 'Create task for owner', detail: 'Call within 1 working day · High', count: 412 },
      { id: 'n4', kind: 'wait', title: 'Wait', detail: '3 days', count: 390 },
      { id: 'n5', kind: 'branch', title: 'Opportunity exists?', detail: 'Any open opportunity on the company', count: 390, yes: 'n8', no: 'n6' },
      { id: 'n6', kind: 'email', title: 'Send email', detail: 'Still interested? Pick a time', count: 268 },
      { id: 'n7', kind: 'field', title: 'Update field', detail: 'Lead status → Nurture', count: 240 },
      { id: 'n8', kind: 'exit', title: 'Exit', detail: 'Goal reached or nurture', count: 374 },
    ],
  },
  {
    id: 'j2', name: 'Reorder reminder', status: 'Active', entered: 96, active: 14, completed: 82, goal: 'Inquiry created', goalHit: 47, updatedAt: '2026-09-30',
    nodes: [
      { id: 'n1', kind: 'trigger', title: 'Date reached', detail: 'Next expected order − 7 days', count: 96 },
      { id: 'n2', kind: 'task', title: 'Create task for account manager', detail: 'Call about the next order', count: 96 },
      { id: 'n3', kind: 'wait', title: 'Wait', detail: '7 days', count: 71 },
      { id: 'n4', kind: 'branch', title: 'Inquiry created?', detail: '', count: 71, yes: 'n6', no: 'n5' },
      { id: 'n5', kind: 'email', title: 'Send email', detail: 'Your usual order, one click to reorder', count: 38 },
      { id: 'n6', kind: 'exit', title: 'Exit', detail: '', count: 82 },
    ],
  },
  {
    id: 'j3', name: 'Overdue invoice chase', status: 'Active', entered: 23, active: 3, completed: 20, goal: 'Invoice paid', goalHit: 18, updatedAt: '2026-08-14',
    nodes: [
      { id: 'n1', kind: 'trigger', title: 'Invoice overdue', detail: '1 day past due', count: 23 },
      { id: 'n2', kind: 'email', title: 'Send email', detail: 'Friendly reminder with invoice attached', count: 23 },
      { id: 'n3', kind: 'wait', title: 'Wait', detail: '7 days', count: 19 },
      { id: 'n4', kind: 'task', title: 'Create task', detail: 'Account manager calls finance contact', count: 12 },
      { id: 'n5', kind: 'wait', title: 'Wait', detail: '14 days', count: 9 },
      { id: 'n6', kind: 'field', title: 'Update field', detail: 'Customer health → At risk · credit hold', count: 4 },
      { id: 'n7', kind: 'exit', title: 'Exit', detail: '', count: 20 },
    ],
  },
  { id: 'j4', name: 'Webinar no-show nurture', status: 'Draft', entered: 0, active: 0, completed: 0, goal: 'Meeting booked', goalHit: 0, updatedAt: '2026-11-08', nodes: [{ id: 'n1', kind: 'trigger', title: 'Tag added', detail: 'webinar-no-show', count: 0 }, { id: 'n2', kind: 'email', title: 'Send email', detail: 'Recording and slides', count: 0 }, { id: 'n3', kind: 'exit', title: 'Exit', detail: '', count: 0 }] },
]

// ---- Sales sequences -------------------------------------------------------------------------

export type SequenceStep = { day: number; kind: 'email' | 'call' | 'task' | 'linkedin'; title: string; detail: string }
export type Sequence = { id: string; name: string; purpose: string; ownerId: string; status: 'Active' | 'Paused'; enrolled: number; replied: number; meetings: number; stopOn: string[]; steps: SequenceStep[] }

export const sequences: Sequence[] = [
  {
    id: 'sq1', name: 'Quote follow-up', purpose: 'After a quote is sent and nothing happens.', ownerId: 'u1', status: 'Active', enrolled: 14, replied: 6, meetings: 3, stopOn: ['Reply', 'Quote accepted', 'Stage change'],
    steps: [
      { day: 0, kind: 'email', title: 'Quote sent', detail: 'Automatic, with PDF attached' },
      { day: 3, kind: 'call', title: 'Call to walk through the quote', detail: 'Ask about quantities and timing' },
      { day: 5, kind: 'email', title: 'Any questions on the quote?', detail: 'Short, offers a sample' },
      { day: 10, kind: 'call', title: 'Second call', detail: 'Ask for the decision date' },
      { day: 14, kind: 'email', title: 'Quote expires soon', detail: 'Valid-until reminder' },
      { day: 21, kind: 'task', title: 'Decide: extend quote or mark lost', detail: 'Owner task' },
    ],
  },
  {
    id: 'sq2', name: 'New inbound lead', purpose: 'Website or event lead with no reply yet.', ownerId: 'u2', status: 'Active', enrolled: 41, replied: 17, meetings: 9, stopOn: ['Reply', 'Meeting booked'],
    steps: [
      { day: 0, kind: 'call', title: 'Call within the hour', detail: 'Inbound leads cool fast' },
      { day: 0, kind: 'email', title: 'Thanks for your interest', detail: 'Catalogue and price list' },
      { day: 2, kind: 'call', title: 'Second call', detail: '' },
      { day: 4, kind: 'linkedin', title: 'Connect on LinkedIn', detail: 'With a short note' },
      { day: 7, kind: 'email', title: 'Case study from their industry', detail: 'Picked by industry field' },
      { day: 12, kind: 'email', title: 'Last check-in', detail: 'Break-up email' },
    ],
  },
  {
    id: 'sq3', name: 'Dormant customer reactivation', purpose: 'No order for longer than usual.', ownerId: 'u4', status: 'Paused', enrolled: 0, replied: 11, meetings: 4, stopOn: ['Reply', 'Inquiry created'],
    steps: [
      { day: 0, kind: 'email', title: 'What changed?', detail: 'Personal note from the account manager' },
      { day: 4, kind: 'call', title: 'Call the buyer', detail: '' },
      { day: 9, kind: 'email', title: 'Offer', detail: 'Come-back pricing on their usual order' },
    ],
  },
]

export type Enrollment = { id: string; sequenceId: string; contactId: string; dealId?: string; step: number; nextAt: string; state: 'Active' | 'Replied' | 'Finished' | 'Bounced' }
export const enrollments: Enrollment[] = [
  { id: 'en1', sequenceId: 'sq1', contactId: 'p3', dealId: 'd2', step: 2, nextAt: '2026-11-10', state: 'Active' },
  { id: 'en2', sequenceId: 'sq1', contactId: 'p10', dealId: 'd7', step: 4, nextAt: '2026-11-11', state: 'Active' },
  { id: 'en3', sequenceId: 'sq1', contactId: 'p14', dealId: 'd15', step: 1, nextAt: '2026-11-09', state: 'Active' },
  { id: 'en4', sequenceId: 'sq1', contactId: 'p6', dealId: 'd6', step: 3, nextAt: '', state: 'Replied' },
  { id: 'en5', sequenceId: 'sq2', contactId: 'p13', step: 2, nextAt: '2026-11-09', state: 'Active' },
  { id: 'en6', sequenceId: 'sq2', contactId: 'p8', step: 6, nextAt: '', state: 'Finished' },
]

// ---- Reports -------------------------------------------------------------------------------------

export type Widget = { id: string; title: string; type: 'number' | 'bar' | 'line' | 'donut' | 'table' | 'funnel'; source: string; w: 1 | 2 | 3; note?: string }
export type Dashboard = { id: string; name: string; description: string; audience: string; widgets: Widget[]; ownerId: string; shared: boolean }

export const dashboards: Dashboard[] = [
  {
    id: 'db1', name: 'Sales weekly', description: 'What the sales team looks at every Monday.', audience: 'Sales team', ownerId: 'u1', shared: true,
    widgets: [
      { id: 'w1', title: 'Orders confirmed this month', type: 'number', source: 'Orders · sum amount · this month', w: 1 },
      { id: 'w2', title: 'Open pipeline', type: 'number', source: 'Opportunities · open · weighted', w: 1 },
      { id: 'w3', title: 'Inquiries this week', type: 'number', source: 'Opportunities · created · this week', w: 1 },
      { id: 'w4', title: 'Pipeline by stage', type: 'funnel', source: 'Opportunities · count and amount by stage', w: 2 },
      { id: 'w5', title: 'Won by rep', type: 'bar', source: 'Orders · sum by owner · this quarter', w: 1 },
      { id: 'w6', title: 'Orders per month', type: 'line', source: 'Orders · count by month · 12 months', w: 2 },
      { id: 'w7', title: 'Lost reasons', type: 'donut', source: 'Opportunities · lost · by reason · this quarter', w: 1 },
      { id: 'w8', title: 'Stalled opportunities', type: 'table', source: 'Opportunities · no activity 14 days', w: 3 },
    ],
  },
  { id: 'db2', name: 'Marketing', description: 'Leads, campaigns and what they turn into.', audience: 'Marketing', ownerId: 'u2', shared: true, widgets: [{ id: 'w1', title: 'Leads this month', type: 'number', source: 'Leads · created · this month', w: 1 }, { id: 'w2', title: 'Cost per lead by campaign', type: 'bar', source: 'Campaigns · spent ÷ leads', w: 2 }, { id: 'w3', title: 'Lead to inquiry rate', type: 'line', source: 'Leads · converted ÷ created · by month', w: 2 }, { id: 'w4', title: 'Email engagement', type: 'donut', source: 'Email campaigns · opened / clicked / none', w: 1 }] },
  { id: 'db3', name: 'Customer health', description: 'Who is growing, who is quiet, who owes money.', audience: 'Account managers', ownerId: 'u3', shared: true, widgets: [{ id: 'w1', title: 'Revenue 12 months', type: 'number', source: 'Orders · sum · 12 months', w: 1 }, { id: 'w2', title: 'Overdue invoices', type: 'number', source: 'Invoices · overdue · sum', w: 1 }, { id: 'w3', title: 'Reorders due in 30 days', type: 'number', source: 'Customers · next expected order ≤ 30 days', w: 1 }, { id: 'w4', title: 'Customers by health', type: 'donut', source: 'Customers · by stage', w: 1 }, { id: 'w5', title: 'Revenue by product line', type: 'bar', source: 'Order lines · sum by product · 12 months', w: 2 }] },
  { id: 'db4', name: 'My week', description: 'Personal view: my tasks, my deals, my numbers.', audience: 'Only me', ownerId: 'u4', shared: false, widgets: [{ id: 'w1', title: 'My tasks due', type: 'number', source: 'Tasks · open · owner is me', w: 1 }, { id: 'w2', title: 'My open opportunities', type: 'table', source: 'Opportunities · open · owner is me', w: 2 }] },
]

export const reportLibrary = [
  { group: 'Sales', items: ['Pipeline by stage', 'Won and lost by month', 'Sales cycle length', 'Quote to order conversion', 'Lost reasons', 'Rep leaderboard', 'Forecast vs quota'] },
  { group: 'Customers', items: ['Revenue by customer', 'Reorder calendar', 'Dormant and at-risk accounts', 'Product whitespace', 'Outstanding and overdue'] },
  { group: 'Marketing', items: ['Leads by source', 'Campaign ROI', 'Form conversion', 'Email engagement', 'Journey performance'] },
  { group: 'Activity', items: ['Calls and meetings by rep', 'Tasks completed on time', 'Response time to inbound leads'] },
]

// ---- Settings ------------------------------------------------------------------------------------

export type Role = 'Admin' | 'Manager' | 'Rep' | 'Marketer' | 'Finance' | 'Read only'
export type User = { id: string; name: string; email: string; role: Role; team: string; status: 'Active' | 'Invited' | 'Deactivated'; lastSeen: string }
export const users: User[] = [
  { id: 'u1', name: 'Gembit S.', email: 'gembit@spruce.example', role: 'Admin', team: 'Sales · APAC', status: 'Active', lastSeen: '2026-11-09T11:50:00' },
  { id: 'u2', name: 'Maya Rahmani', email: 'maya@spruce.example', role: 'Marketer', team: 'Marketing', status: 'Active', lastSeen: '2026-11-09T10:12:00' },
  { id: 'u3', name: 'Dion Pratama', email: 'dion@spruce.example', role: 'Rep', team: 'Sales · Indonesia', status: 'Active', lastSeen: '2026-11-09T09:40:00' },
  { id: 'u4', name: 'Lena Fischer', email: 'lena@spruce.example', role: 'Manager', team: 'Sales · APAC', status: 'Active', lastSeen: '2026-11-08T18:02:00' },
  { id: 'u5', name: 'Farah Idris', email: 'farah@spruce.example', role: 'Finance', team: 'Finance', status: 'Invited', lastSeen: '' },
]
export const teams = [
  { name: 'Sales · APAC', members: 2, manager: 'Lena Fischer', visibility: 'Own and team records', quota: 450000 },
  { name: 'Sales · Indonesia', members: 1, manager: 'Lena Fischer', visibility: 'Own and team records', quota: 300000 },
  { name: 'Marketing', members: 1, manager: 'Maya Rahmani', visibility: 'All contacts, no amounts', quota: 0 },
  { name: 'Finance', members: 1, manager: 'Gembit S.', visibility: 'Orders and invoices only', quota: 0 },
]
export const permissions: { area: string; rights: Record<Role, string> }[] = [
  { area: 'Contacts and companies', rights: { Admin: 'All', Manager: 'Team', Rep: 'Own + team read', Marketer: 'All read, edit marketing fields', Finance: 'Read', 'Read only': 'Read' } },
  { area: 'Opportunities and quotes', rights: { Admin: 'All', Manager: 'Team', Rep: 'Own', Marketer: 'Read', Finance: 'Read', 'Read only': 'Read' } },
  { area: 'Orders and invoices', rights: { Admin: 'All', Manager: 'Team read', Rep: 'Own read', Marketer: 'None', Finance: 'All', 'Read only': 'Read' } },
  { area: 'Campaigns, forms, journeys', rights: { Admin: 'All', Manager: 'Read', Rep: 'Read', Marketer: 'All', Finance: 'None', 'Read only': 'Read' } },
  { area: 'Settings and billing', rights: { Admin: 'All', Manager: 'Pipeline and teams', Rep: 'None', Marketer: 'None', Finance: 'Billing', 'Read only': 'None' } },
]
export type CustomField = { object: string; name: string; type: string; required: boolean; usedIn: string }
export const customFields: CustomField[] = [
  { object: 'Company', name: 'Tax ID', type: 'Text', required: false, usedIn: 'Quotes, invoices' },
  { object: 'Company', name: 'Delivery region', type: 'Select', required: true, usedIn: 'Orders, segments' },
  { object: 'Opportunity', name: 'Competitor', type: 'Select', required: false, usedIn: 'Lost analysis' },
  { object: 'Opportunity', name: 'Sample sent', type: 'Checkbox', required: false, usedIn: 'Pipeline card' },
  { object: 'Contact', name: 'WhatsApp', type: 'Phone', required: false, usedIn: 'Quick log' },
  { object: 'Customer', name: 'Preferred courier', type: 'Text', required: false, usedIn: 'Orders' },
]
export type Integration = { name: string; kind: string; status: 'Connected' | 'Available' | 'Error'; detail: string }
export const integrations: Integration[] = [
  { name: 'Google Workspace', kind: 'Email and calendar', status: 'Connected', detail: '4 mailboxes syncing · meetings appear in Activities' },
  { name: 'WhatsApp Business', kind: 'Messaging', status: 'Connected', detail: '+62 21 555 0100 · messages logged to the contact timeline' },
  { name: 'Xero', kind: 'Accounting', status: 'Connected', detail: 'Invoices and payments sync both ways, every 15 minutes' },
  { name: 'Microsoft 365', kind: 'Email and calendar', status: 'Available', detail: 'Outlook mail and calendar' },
  { name: 'Slack', kind: 'Notifications', status: 'Available', detail: 'Post order confirmations and overdue alerts to a channel' },
  { name: 'Zapier / webhooks', kind: 'Automation', status: 'Error', detail: 'Webhook "order.confirmed" failed 3 times today · endpoint returned 500' },
  { name: 'Public API', kind: 'Developers', status: 'Connected', detail: '2 API keys · 14,200 calls this month' },
]
export const importHistory = [
  { at: '2026-11-03', file: 'leads-webinar-oct.csv', object: 'Leads', rows: 212, created: 198, updated: 9, skipped: 5, by: 'u2' },
  { at: '2026-10-12', file: 'customers-2026.xlsx', object: 'Companies + contacts', rows: 640, created: 0, updated: 640, skipped: 0, by: 'u1' },
  { at: '2026-09-01', file: 'hubspot-export.csv', object: 'Contacts', rows: 3120, created: 2980, updated: 0, skipped: 140, by: 'u1' },
]
export const plan = { name: 'Growth', seats: 5, seatsUsed: 4, pricePerSeat: 49, renewsAt: '2027-02-01', contacts: 4820, contactsLimit: 25000, emailsMonth: 2100, emailsLimit: 20000 }

// ---- B2C: individual customers -------------------------------------------------------------

export type Individual = { id: string; name: string; email: string; phone: string; city: string; since: string; orders: number; spent: number; lastOrderAt: string; channel: 'Website' | 'Store' | 'WhatsApp' | 'Marketplace'; segment: string; consent: 'Opted in' | 'Not asked' | 'Opted out'; ownerId: string | null }
export const individuals: Individual[] = [
  { id: 'in1', name: 'Kevin Ong', email: 'k.ong@gmail.com', phone: '+65 9123 4455', city: 'Singapore', since: '2026-02-11', orders: 6, spent: 3240, lastOrderAt: '2026-11-01', channel: 'Website', segment: 'Repeat · high value', consent: 'Opted in', ownerId: null },
  { id: 'in2', name: 'Sari Dewi', email: 'sari.dewi@yahoo.com', phone: '+62 812 3344 5566', city: 'Bandung', since: '2026-07-20', orders: 2, spent: 540, lastOrderAt: '2026-10-14', channel: 'WhatsApp', segment: 'Repeat', consent: 'Opted in', ownerId: 'u3' },
  { id: 'in3', name: 'Marcus Lee', email: 'marcus@outlook.com', phone: '+61 400 111 222', city: 'Melbourne', since: '2026-10-30', orders: 1, spent: 540, lastOrderAt: '2026-10-30', channel: 'Marketplace', segment: 'First order', consent: 'Not asked', ownerId: null },
  { id: 'in4', name: 'Aisha Rahman', email: 'aisha.r@gmail.com', phone: '+60 12 345 6789', city: 'Kuala Lumpur', since: '2025-11-02', orders: 9, spent: 6120, lastOrderAt: '2026-09-02', channel: 'Store', segment: 'Repeat · high value · quiet', consent: 'Opted in', ownerId: 'u4' },
  { id: 'in5', name: 'Tom Becker', email: 'tbecker@proton.me', phone: '+49 170 000 1122', city: 'Berlin', since: '2026-05-15', orders: 3, spent: 1460, lastOrderAt: '2026-08-21', channel: 'Website', segment: 'Repeat · quiet', consent: 'Opted out', ownerId: null },
  { id: 'in6', name: 'Nur Hidayah', email: 'nur.h@gmail.com', phone: '+62 821 9988 7766', city: 'Jakarta', since: '2026-11-07', orders: 1, spent: 1200, lastOrderAt: '2026-11-07', channel: 'WhatsApp', segment: 'First order', consent: 'Opted in', ownerId: 'u3' },
]
export const individualOrders = [
  { id: 'io1', individualId: 'in1', number: 'WO-10231', at: '2026-11-01', amount: 540, items: '1 seat, annual', status: 'Paid', channel: 'Website' },
  { id: 'io2', individualId: 'in1', number: 'WO-09877', at: '2026-08-02', amount: 1080, items: '2 seats, annual', status: 'Paid', channel: 'Website' },
  { id: 'io3', individualId: 'in1', number: 'WO-09102', at: '2026-05-05', amount: 540, items: '1 seat, annual', status: 'Paid', channel: 'Website' },
  { id: 'io4', individualId: 'in1', number: 'WO-08716', at: '2026-02-11', amount: 1080, items: '1 seat + training day', status: 'Refunded', channel: 'Website' },
]
