import { useState } from 'react'
import { Badge, Button, Checkbox, DataList, Divider, Group, Menu, Modal, NumberInput, Paper, Progress, SegmentedControl, Select, Stack, Stepper, Table, Tabs, Text, TextInput, Textarea, Title, Tooltip, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconArrowLeft, IconCash, IconCheck, IconDownload, IconFileInvoice, IconPlus, IconReceipt, IconTruckDelivery, IconAlertTriangle, IconNote, IconChevronDown, IconPackage, IconTool, IconClipboardList, IconRepeat, IconClockHour4 } from '@tabler/icons-react'
import { Link, useNavigate, useParams } from 'react-router'
import { companyById, customerById, dealById, invoices, money, orders, productById, type Order } from '../data/mock'
import { orderDetail, orderKind, orderStepIndex, orderSteps, type OrderKind } from '../data/mock2'
import { Field, OwnerAvatar, PageHeader, Stat, dateTime, longDate, shortDate } from '../components/ui'

const statusColor: Record<Order['status'], MantineColor> = { Quoted: 'gray', Confirmed: 'blue', Delivered: 'indigo', Invoiced: 'amber', Paid: 'spruce' }

const customerName = (o: Order) => companyById(customerById(o.customerId)?.companyId ?? null)?.name ?? '—'
const kindOf = (id: string) => productById(id).kind
const kindMeta: Record<OrderKind, { color: MantineColor; icon: typeof IconPackage; hint: string }> = {
  Product: { color: 'spruce', icon: IconPackage, hint: 'Goods: picked from stock or ordered, then delivered.' },
  Service: { color: 'indigo', icon: IconTool, hint: 'Work: scheduled, done by people, hours logged against what was sold.' },
  Mixed: { color: 'teal', icon: IconPackage, hint: 'Goods plus the work to install or run them.' },
  Project: { color: 'grape', icon: IconClipboardList, hint: 'A scoped engagement: phases, milestone billing, budget hours, change orders.' },
}
export function KindTag({ kind, size = 'sm', inline }: { kind: OrderKind; size?: 'xs' | 'sm'; inline?: boolean }) {
  const m = kindMeta[kind]
  const Icon = m.icon
  return (
    <Tooltip label={m.hint} w={240} multiline>
      <Badge component={inline ? 'span' : 'div'} size={size} color={m.color} variant="light" leftSection={<Icon size={size === 'xs' ? 10 : 12} />}>
        {kind}
      </Badge>
    </Tooltip>
  )
}
/** Second step reads "Delivered" for goods and "Completed" for work. */
const stepLabel = (kind: OrderKind, s: string) => (s === 'Delivered' && kind !== 'Product' ? (kind === 'Project' ? 'Delivered by phase' : 'Completed') : s)

export default function Orders() {
  const { id } = useParams()
  if (id) return <OrderDetail id={id} />
  return <OrderList />
}

function OrderList() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<string | null>('all')
  const [owner, setOwner] = useState<string | null>(null)
  const [kind, setKind] = useState('all')
  const open = orders.filter((o) => o.status !== 'Paid')
  const unpaid = invoices.filter((i) => i.status !== 'Paid')
  const overdue = invoices.filter((i) => i.status === 'Overdue')
  const thisMonth = orders.filter((o) => o.date >= '2026-11-01')
  const rows = orders
    .filter((o) => (tab === 'all' ? true : tab === 'open' ? o.status === 'Confirmed' || o.status === 'Delivered' : tab === 'unpaid' ? o.status === 'Invoiced' : o.status === 'Paid'))
    .filter((o) => !owner || customerById(o.customerId)?.accountManagerId === owner)
    .filter((o) => kind === 'all' || orderKind(orderDetail(o), kindOf) === kind)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Every confirmed sale from Order confirmed to Paid, whether it is goods, work, a retainer or a project. Delivery, invoices and payments are events on the order, so the pipeline stays about selling."
        actions={
          <>
            <Button variant="default" leftSection={<IconDownload size={16} />}>
              Export
            </Button>
            <Button leftSection={<IconPlus size={16} />} component={Link} to="/pipeline">
              Confirm from an opportunity
            </Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Confirmed this month" value={money(thisMonth.reduce((s, o) => s + o.amount, 0))} hint={`${thisMonth.length} orders`} tone="good" />
        <Stat label="To deliver" value={String(orders.filter((o) => o.status === 'Confirmed').length)} hint="Confirmed, not yet delivered" />
        <Stat label="Unpaid invoices" value={money(unpaid.reduce((s, i) => s + i.amount, 0))} hint={`${unpaid.length} invoices open`} tone="warn" />
        <Stat label="Overdue" value={money(overdue.reduce((s, i) => s + i.amount, 0))} hint={overdue.length ? `${overdue.length} invoice · ${customerName(orders.find((o) => o.id === overdue[0].orderId)!)}` : 'Nothing overdue'} tone={overdue.length ? 'bad' : 'good'} />
      </div>

      <Paper>
        <Group justify="space-between" px="sm" pt={4} wrap="wrap">
          <Tabs value={tab} onChange={setTab}>
            <Tabs.List>
              <Tabs.Tab value="all">All · {orders.length}</Tabs.Tab>
              <Tabs.Tab value="open">To deliver · {open.filter((o) => o.status === 'Confirmed' || o.status === 'Delivered').length}</Tabs.Tab>
              <Tabs.Tab value="unpaid">Awaiting payment · {orders.filter((o) => o.status === 'Invoiced').length}</Tabs.Tab>
              <Tabs.Tab value="paid">Paid · {orders.filter((o) => o.status === 'Paid').length}</Tabs.Tab>
            </Tabs.List>
          </Tabs>
          <Group gap="xs">
            <SegmentedControl size="xs" value={kind} onChange={setKind} data={[{ value: 'all', label: 'All kinds' }, 'Product', 'Service', 'Project', 'Mixed']} />
            <Select size="xs" w={170} placeholder="Account manager" clearable value={owner} onChange={setOwner} data={[{ value: 'u1', label: 'Gembit S.' }, { value: 'u2', label: 'Maya Rahmani' }, { value: 'u3', label: 'Dion Pratama' }, { value: 'u4', label: 'Lena Fischer' }]} />
          </Group>
        </Group>
        <Table.ScrollContainer minWidth={1000}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Order</Table.Th>
                <Table.Th>Customer</Table.Th>
                <Table.Th>Kind</Table.Th>
                <Table.Th>Items</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Payment</Table.Th>
                <Table.Th ta="right">Amount</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((o) => {
                const inv = invoices.find((i) => i.orderId === o.id)
                const d = orderDetail(o)
                return (
                  <Table.Tr key={o.id} className="cursor-pointer" onClick={() => navigate(`/orders/${o.id}`)}>
                    <Table.Td>
                      <Text size="sm" fw={500} className="tabular">
                        {o.number}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {d.poNumber}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{customerName(o)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <KindTag kind={orderKind(d, kindOf)} size="xs" />
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed" lineClamp={1}>
                        {o.items}
                      </Text>
                      {d.project && (
                        <Text size="xs" c={d.project.health === 'On track' ? 'spruce' : 'amber'}>
                          {d.project.phases.filter((p) => p.status === 'Done').length} of {d.project.phases.length} phases done · {d.project.health.toLowerCase()}
                        </Text>
                      )}
                      {d.recurring && (
                        <Text size="xs" c="dimmed">
                          {money(d.recurring.amount)} every {d.recurring.every} · next {shortDate(d.recurring.nextInvoice)}
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td>
                      <Badge color={statusColor[o.status]} variant="light">
                        {o.status}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed" className="whitespace-nowrap">
                        {shortDate(o.date)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      {inv ? (
                        <Text size="sm" c={inv.status === 'Overdue' ? 'red' : inv.status === 'Paid' ? 'spruce' : 'dimmed'} className="whitespace-nowrap">
                          {inv.status === 'Paid' ? 'Paid' : inv.status === 'Overdue' ? `Overdue since ${shortDate(inv.dueAt)}` : `Due ${shortDate(inv.dueAt)}`}
                          {d.paid > 0 && inv.status !== 'Paid' ? ` · ${money(d.paid)} received` : ''}
                        </Text>
                      ) : (
                        <Text size="sm" c="dimmed">
                          {o.status === 'Paid' ? 'Paid' : 'Not invoiced'}
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text size="sm" fw={500} className="tabular">
                        {money(o.amount)}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>
    </>
  )
}

const eventIcon = { confirmed: IconCheck, delivered: IconTruckDelivery, invoiced: IconFileInvoice, payment: IconCash, note: IconNote, overdue: IconAlertTriangle }
const eventTone = { confirmed: 'bg-spruce-100 text-spruce-700', delivered: 'bg-indigo-50 text-indigo-700', invoiced: 'bg-amber-50 text-amber-700', payment: 'bg-spruce-100 text-spruce-700', note: 'bg-gray-100 text-gray-600', overdue: 'bg-red-50 text-red-600' }

function OrderDetail({ id }: { id: string }) {
  const o = orders.find((x) => x.id === id)
  const [payOpen, setPayOpen] = useState(false)
  if (!o) return <Text>Order not found.</Text>
  const d = orderDetail(o)
  const cu = customerById(o.customerId)
  const co = companyById(cu?.companyId ?? null)
  const deal = dealById(d.dealId)
  const inv = invoices.find((i) => i.orderId === o.id)
  const subtotal = d.lines.reduce((s, l) => s + l.qty * l.unitPrice * (1 - l.discount / 100), 0)
  const due = o.amount - d.paid
  const events = [...d.events].sort((a, b) => b.at.localeCompare(a.at))
  const kind = orderKind(d, kindOf)
  const pj = d.project

  return (
    <>
      <Button variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />} component={Link} to="/orders" mb="sm" px={4}>
        All orders
      </Button>
      <PageHeader
        title={o.number}
        subtitle={
          <span>
            <KindTag kind={kind} size="xs" inline /> {co?.name} · {d.poNumber} · {o.items}
            {deal && (
              <>
                {' · from '}
                <Link to={`/pipeline?deal=${deal.id}`} className="text-spruce-700 hover:underline">
                  {deal.name}
                </Link>
              </>
            )}
          </span>
        }
        actions={
          <>
            <Button variant="default" leftSection={<IconReceipt size={16} />}>
              Order PDF
            </Button>
            {o.status === 'Confirmed' && kind === 'Product' && (
              <Button variant="default" leftSection={<IconTruckDelivery size={16} />} onClick={() => notifications.show({ message: 'Marked delivered. Delivery date logged on the order.', color: 'spruce' })}>
                Mark delivered
              </Button>
            )}
            {o.status === 'Confirmed' && kind !== 'Product' && (
              <Button variant="default" leftSection={<IconClockHour4 size={16} />} onClick={() => notifications.show({ message: 'Hours logged against the order and the consulting line.', color: 'spruce' })}>
                Log hours
              </Button>
            )}
            {pj && (
              <Button variant="default" leftSection={<IconPlus size={16} />} onClick={() => notifications.show({ message: 'Change order drafted. Send it as a quote; approval adds it to the order value and budget.', color: 'spruce' })}>
                Change order
              </Button>
            )}
            {!inv && o.status !== 'Paid' && (
              <Button variant="default" leftSection={<IconFileInvoice size={16} />} onClick={() => notifications.show({ message: `Invoice created for ${money(o.amount)}, ${d.terms}. Synced to Xero.`, color: 'spruce' })}>
                Create invoice
              </Button>
            )}
            {due > 0 && (
              <Button leftSection={<IconCash size={16} />} onClick={() => setPayOpen(true)}>
                Record payment
              </Button>
            )}
            <Menu position="bottom-end">
              <Menu.Target>
                <Button variant="default" rightSection={<IconChevronDown size={14} />}>
                  More
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item>Duplicate as new inquiry</Menu.Item>
                <Menu.Item>Add a note</Menu.Item>
                <Menu.Item color="red">Cancel order</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </>
        }
      />

      <Paper p="lg" mb="md">
        <Stepper active={orderStepIndex(o.status) + (o.status === 'Paid' ? 1 : 0)} size="sm" completedIcon={<IconCheck size={16} />}>
          {orderSteps.map((s) => {
            const when = s === 'Confirmed' ? o.date : s === 'Delivered' ? d.deliveredAt : s === 'Invoiced' ? inv?.issuedAt : inv?.status === 'Paid' ? inv.dueAt : undefined
            const desc = when
              ? longDate(when)
              : s === 'Delivered'
                ? pj
                  ? `${pj.phases.filter((p) => p.status === 'Done').length} of ${pj.phases.length} phases · ends ${longDate(d.deliveryDate)}`
                  : d.milestones
                    ? `${d.milestones.filter((m) => m.done).length} of ${d.milestones.length} milestones · by ${longDate(d.deliveryDate)}`
                    : `planned ${longDate(d.deliveryDate)}`
                : s === 'Invoiced' && pj
                  ? `${pj.phases.filter((p) => p.invoiced).length} of ${pj.phases.length} milestones billed`
                  : s === 'Paid' && inv
                    ? `due ${longDate(inv.dueAt)}`
                    : d.recurring
                      ? `${d.recurring.invoiced} of ${d.recurring.of} paid`
                      : '—'
            return <Stepper.Step key={s} label={stepLabel(kind, s)} description={desc} />
          })}
        </Stepper>
      </Paper>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4">
          <Paper p="lg">
            <Title order={3} mb="sm">
              Lines
            </Title>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th ta="right">Qty</Table.Th>
                  <Table.Th ta="right">Unit price</Table.Th>
                  <Table.Th ta="right">Discount</Table.Th>
                  <Table.Th ta="right">Line total</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {d.lines.map((l, i) => {
                  const p = productById(l.productId)
                  return (
                    <Table.Tr key={i}>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {p.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {p.sku}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right" className="tabular">
                        {l.qty} {p.unit}
                        {l.qty > 1 ? 's' : ''}
                      </Table.Td>
                      <Table.Td ta="right" className="tabular">
                        {money(l.unitPrice)}
                      </Table.Td>
                      <Table.Td ta="right" className="tabular">
                        {l.discount ? `${l.discount}%` : '—'}
                      </Table.Td>
                      <Table.Td ta="right" className="tabular">
                        {money(l.qty * l.unitPrice * (1 - l.discount / 100))}
                      </Table.Td>
                    </Table.Tr>
                  )
                })}
              </Table.Tbody>
            </Table>
            <Divider my="sm" />
            <div className="ml-auto grid w-[280px] grid-cols-2 gap-y-1 text-sm">
              <Text size="sm" c="dimmed">
                Subtotal
              </Text>
              <Text size="sm" ta="right" className="tabular">
                {money(subtotal)}
              </Text>
              <Text size="sm" c="dimmed">
                Tax
              </Text>
              <Text size="sm" ta="right" className="tabular">
                {money(Math.max(0, o.amount - subtotal))}
              </Text>
              <Text size="sm" fw={600}>
                Total
              </Text>
              <Text size="sm" fw={600} ta="right" className="tabular">
                {money(o.amount)}
              </Text>
              <Text size="sm" c="dimmed">
                Paid
              </Text>
              <Text size="sm" ta="right" className="tabular text-spruce-700">
                {money(d.paid)}
              </Text>
              <Text size="sm" fw={600} c={due > 0 && inv?.status === 'Overdue' ? 'red' : undefined}>
                Balance due
              </Text>
              <Text size="sm" fw={600} ta="right" className="tabular" c={due > 0 && inv?.status === 'Overdue' ? 'red' : undefined}>
                {money(due)}
              </Text>
            </div>
          </Paper>


          {pj && (
            <Paper p="lg">
              <Group justify="space-between" mb="xs" align="flex-start">
                <div>
                  <Title order={3}>Project</Title>
                  <Text size="sm" c="dimmed" mt={2}>
                    {pj.summary}
                  </Text>
                </div>
                <Badge color={pj.health === 'On track' ? 'spruce' : pj.health === 'At risk' ? 'amber' : 'red'} variant="light">
                  {pj.health}
                </Badge>
              </Group>
              <div className="my-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <Group justify="space-between" mb={4}>
                    <Text size="xs" c="dimmed">
                      Hours
                    </Text>
                    <Text size="xs" className="tabular">
                      {pj.loggedHours} of {pj.budgetHours}
                    </Text>
                  </Group>
                  <Progress value={(pj.loggedHours / pj.budgetHours) * 100} size={8} color={pj.loggedHours / pj.budgetHours > 0.9 ? 'red' : 'amber'} />
                </div>
                <div>
                  <Group justify="space-between" mb={4}>
                    <Text size="xs" c="dimmed">
                      Work done
                    </Text>
                    <Text size="xs" className="tabular">
                      {Math.round((pj.phases.filter((p) => p.status === 'Done').length / pj.phases.length) * 100 + (pj.phases.some((p) => p.status === 'In progress') ? 3 : 0))}%
                    </Text>
                  </Group>
                  <Progress value={Math.round((pj.phases.filter((p) => p.status === 'Done').length / pj.phases.length) * 100) + 3} size={8} color="spruce" />
                </div>
                <div>
                  <Group justify="space-between" mb={4}>
                    <Text size="xs" c="dimmed">
                      Billed
                    </Text>
                    <Text size="xs" className="tabular">
                      {money(pj.phases.filter((p) => p.invoiced).reduce((s, p) => s + p.billing, 0))} of {money(pj.phases.reduce((s, p) => s + p.billing, 0))}
                    </Text>
                  </Group>
                  <Progress value={(pj.phases.filter((p) => p.invoiced).reduce((s, p) => s + p.billing, 0) / pj.phases.reduce((s, p) => s + p.billing, 0)) * 100} size={8} color="spruce" />
                </div>
              </div>
              <Text size="sm" fw={600} mb={6} mt="md">
                Phases and milestone billing
              </Text>
              <Table verticalSpacing={6}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Phase</Table.Th>
                    <Table.Th>Dates</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th ta="right">Bills on completion</Table.Th>
                    <Table.Th>Invoice</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {pj.phases.map((ph, i) => (
                    <Table.Tr key={ph.name}>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {i + 1}. {ph.name}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed" className="whitespace-nowrap">
                          {shortDate(ph.start)} – {shortDate(ph.end)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge size="xs" variant="light" color={ph.status === 'Done' ? 'spruce' : ph.status === 'In progress' ? 'amber' : 'gray'}>
                          {ph.status}
                        </Badge>
                      </Table.Td>
                      <Table.Td ta="right" className="tabular">
                        {money(ph.billing)}
                      </Table.Td>
                      <Table.Td>
                        {ph.invoiced ? (
                          <Text size="xs" c="spruce">
                            Invoiced
                          </Text>
                        ) : ph.status === 'Done' ? (
                          <Button size="compact-xs" variant="light">
                            Invoice now
                          </Button>
                        ) : (
                          <Text size="xs" c="dimmed">
                            On sign-off
                          </Text>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
              <Text size="sm" fw={600} mb={6} mt="md">
                Change orders
              </Text>
              <Stack gap={4}>
                {pj.changeOrders.map((c) => (
                  <Group key={c.title} justify="space-between" className="rounded-md border border-line px-3 py-2">
                    <Text size="sm">{c.title}</Text>
                    <Group gap="xs">
                      <Text size="sm" className="tabular" fw={500}>
                        +{money(c.amount)}
                      </Text>
                      <Badge size="xs" variant="light" color={c.status === 'Approved' ? 'spruce' : c.status === 'Proposed' ? 'amber' : 'gray'}>
                        {c.status}
                      </Badge>
                    </Group>
                  </Group>
                ))}
              </Stack>
              <Text size="xs" c="dimmed" mt="sm">
                A change order is a small quote on the order: proposed, sent, approved. Approval adds it to the order value, the budget hours and the phase it touches.
              </Text>
            </Paper>
          )}

          {d.milestones && (
            <Paper p="lg">
              <Group justify="space-between" mb="sm">
                <Title order={3}>Work</Title>
                {d.hours && (
                  <Text size="sm" c="dimmed" className="tabular">
                    {d.hours.logged} of {d.hours.sold} hours logged
                  </Text>
                )}
              </Group>
              <Stack gap={6}>
                {d.milestones.map((m) => (
                  <Group key={m.title} justify="space-between" wrap="nowrap" className="rounded-md border border-line px-3 py-2">
                    <Checkbox size="sm" defaultChecked={m.done} label={m.title} styles={{ label: { textDecoration: m.done ? 'line-through' : undefined, color: m.done ? '#5d6b72' : undefined } }} />
                    <Group gap="xs" wrap="nowrap">
                      <Text size="xs" c={!m.done && m.due < '2026-11-09' ? 'red' : 'dimmed'} className="whitespace-nowrap">
                        {shortDate(m.due)}
                      </Text>
                      <OwnerAvatar id={m.ownerId} size={18} />
                    </Group>
                  </Group>
                ))}
              </Stack>
              <Text size="xs" c="dimmed" mt="sm">
                Milestones are tasks on the order: they show in the engineer's Today list and as the next step on the customer. The last one ticked marks the order Completed.
              </Text>
            </Paper>
          )}
          <Paper p="lg">
            <Group justify="space-between" mb="sm">
              <Title order={3}>What happened</Title>
              <Text size="xs" c="dimmed">
                System events and notes. Payments and invoices come from Xero.
              </Text>
            </Group>
            <Stack gap={0}>
              {events.map((e, i) => {
                const Icon = eventIcon[e.kind]
                return (
                  <div key={i} className="flex gap-3 py-2.5 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-line">
                    <span className={`grid size-7 shrink-0 place-items-center rounded-full ${eventTone[e.kind]}`}>
                      <Icon size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <Text size="sm">{e.text}</Text>
                      <Group gap={6} mt={2}>
                        <Text size="xs" c="dimmed">
                          {dateTime(e.at)}
                        </Text>
                        {e.amount != null && (
                          <Badge size="xs" variant="light" color={e.kind === 'payment' ? 'spruce' : 'amber'}>
                            {money(e.amount)}
                          </Badge>
                        )}
                        {e.by && <OwnerAvatar id={e.by} size={16} />}
                        {!e.by && (
                          <Badge size="xs" variant="outline" color="gray" styles={{ root: { borderColor: '#e3e8e6', color: '#5d6b72' } }}>
                            automatic
                          </Badge>
                        )}
                      </Group>
                    </div>
                  </div>
                )
              })}
            </Stack>
          </Paper>
        </div>

        <div className="flex flex-col gap-4">
          <Paper p="lg">
            <Title order={4} mb="sm">
              Customer
            </Title>
            <DataList>
              <Field label="Account">
                <Link to={`/customers/${cu?.id}`} className="text-spruce-700 hover:underline">
                  {co?.name}
                </Link>
              </Field>
              <Field label="Manager">
                <Group gap={6}>
                  <OwnerAvatar id={cu?.accountManagerId ?? null} size={18} />
                  <Text size="sm">{cu?.accountManagerId === 'u1' ? 'Gembit S.' : cu?.accountManagerId === 'u3' ? 'Dion Pratama' : cu?.accountManagerId === 'u4' ? 'Lena Fischer' : 'Maya Rahmani'}</Text>
                </Group>
              </Field>
              <Field label="Terms">{d.terms}</Field>
              <Field label="Credit">
                <Text size="sm" c={cu && cu.outstanding > cu.creditLimit * 0.8 ? 'amber' : undefined}>
                  {money(cu?.outstanding ?? 0)} of {money(cu?.creditLimit ?? 0)} used
                </Text>
              </Field>
              <Field label={kind === 'Product' ? 'Delivery' : kind === 'Project' ? 'Project end' : 'Work'}>{d.deliveredAt ? `${kind === 'Product' ? 'Delivered' : kind === 'Service' && d.recurring ? 'Started' : 'Completed'} ${longDate(d.deliveredAt)}` : `${kind === 'Product' ? 'Planned' : 'Due'} ${longDate(d.deliveryDate)}`}</Field>
            </DataList>
          </Paper>

          {d.recurring && (
            <Paper p="lg">
              <Group gap="xs" mb="sm">
                <IconRepeat size={16} className="text-muted" />
                <Title order={4}>Billing schedule</Title>
              </Group>
              <DataList>
                <Field label="Charge">
                  {money(d.recurring.amount)} every {d.recurring.every}
                </Field>
                <Field label="Progress">
                  {d.recurring.invoiced} of {d.recurring.of} invoiced
                </Field>
                <Field label="Next invoice">{longDate(d.recurring.nextInvoice)}</Field>
                <Field label="Term ends">{longDate(d.recurring.renewsAt)}</Field>
              </DataList>
              <Progress value={(d.recurring.invoiced / d.recurring.of) * 100} size={6} mt="sm" color="spruce" />
              <Text size="xs" c="dimmed" mt="sm">
                Invoices are raised automatically on the schedule. 60 days before the term ends, a renewal inquiry opens on the pipeline for the account manager.
              </Text>
            </Paper>
          )}

          <Paper p="lg">
            <Title order={4} mb="sm">
              Invoice
            </Title>
            {inv ? (
              <DataList>
                <Field label="Number">
                  <Text size="sm" className="tabular">
                    {inv.number}
                  </Text>
                </Field>
                <Field label="Issued">{longDate(inv.issuedAt)}</Field>
                <Field label="Due">
                  <Text size="sm" c={inv.status === 'Overdue' ? 'red' : undefined}>
                    {longDate(inv.dueAt)}
                    {inv.status === 'Overdue' ? ' · overdue' : ''}
                  </Text>
                </Field>
                <Field label="Status">
                  <Badge color={inv.status === 'Paid' ? 'spruce' : inv.status === 'Overdue' ? 'red' : 'amber'} variant="light">
                    {inv.status}
                  </Badge>
                </Field>
              </DataList>
            ) : (
              <Text size="sm" c="dimmed">
                {o.status === 'Paid' ? 'Paid on confirmation (prepaid terms).' : 'Not invoiced yet. Create the invoice after delivery, or now for prepaid customers.'}
              </Text>
            )}
          </Paper>

          <Paper p="lg" className="border-amber-200 bg-amber-50/40">
            <Title order={4} mb={4}>
              What this does elsewhere
            </Title>
            <Text size="sm" c="dimmed">
              Confirming moved the opportunity to Order confirmed and made {co?.name} a customer. {kind === 'Project' ? 'Each phase bills on sign-off, hours log against the budget, and change orders go out as quotes. ' : kind === 'Service' ? 'Milestones become tasks for the engineer, and hours log against the lines sold. ' : ''}Payment closes the loop: the customer record shows outstanding and overdue from these invoices, and "paid" appears in the company timeline as a system event, not an activity someone has to log.
            </Text>
          </Paper>
        </div>
      </div>

      <RecordPayment opened={payOpen} onClose={() => setPayOpen(false)} due={due} invoice={inv?.number} />
    </>
  )
}

function RecordPayment({ opened, onClose, due, invoice }: { opened: boolean; onClose: () => void; due: number; invoice?: string }) {
  const [amount, setAmount] = useState<number>(due)
  const [method, setMethod] = useState('transfer')
  return (
    <Modal opened={opened} onClose={onClose} title="Record payment" size="sm">
      <Stack gap="sm">
        <Text size="sm" c="dimmed">
          {invoice ? `Against ${invoice}. ` : ''}Balance due {money(due)}. Payments synced from accounting appear here automatically; record one by hand only when it arrived another way.
        </Text>
        <NumberInput label="Amount received" value={amount} onChange={(v) => setAmount(Number(v) || 0)} prefix="$ " thousandSeparator min={0} max={due} />
        <div>
          <Text size="sm" fw={500} mb={4}>
            Method
          </Text>
          <SegmentedControl fullWidth size="xs" value={method} onChange={setMethod} data={[{ value: 'transfer', label: 'Bank transfer' }, { value: 'card', label: 'Card' }, { value: 'cash', label: 'Cash' }, { value: 'other', label: 'Other' }]} />
        </div>
        <TextInput label="Received on" defaultValue="9 Nov 2026" />
        <TextInput label="Reference" placeholder="Bank reference or receipt number" />
        <Textarea label="Note" placeholder="Optional" autosize minRows={1} />
        <Group justify="space-between" mt="xs">
          <Button variant="subtle" color="gray" onClick={onClose}>
            Cancel
          </Button>
          <Tooltip label={amount < due ? 'Partial payment. The invoice stays open for the rest.' : 'Closes the invoice and marks the order Paid.'} w={240} multiline>
            <Button
              leftSection={<IconCash size={16} />}
              onClick={() => {
                onClose()
                notifications.show({ title: amount >= due ? 'Order paid' : 'Partial payment recorded', message: `${money(amount)} received by ${method}. ${amount >= due ? 'Invoice closed, customer timeline updated.' : `${money(due - amount)} still due.`}`, color: 'spruce' })
              }}
            >
              {amount >= due ? 'Record and close' : 'Record partial'}
            </Button>
          </Tooltip>
        </Group>
      </Stack>
    </Modal>
  )
}
