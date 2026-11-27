import { useState } from 'react'
import { Badge, Button, DataList, Drawer, Group, Paper, SegmentedControl, Stack, Table, Text, TextInput, Title, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconBrandWhatsapp, IconMail, IconPlus, IconSearch, IconShoppingBag } from '@tabler/icons-react'
import { Link, useNavigate } from 'react-router'
import { money } from '../data/mock'
import { individualOrders, individuals, type Individual } from '../data/mock2'
import { ContactAvatar, Field, OwnerAvatar, PageHeader, Stat, longDate, shortDate } from '../components/ui'

const channelColor: Record<Individual['channel'], MantineColor> = { Website: 'spruce', Store: 'indigo', WhatsApp: 'teal', Marketplace: 'orange' }
const consentColor: Record<Individual['consent'], MantineColor> = { 'Opted in': 'spruce', 'Not asked': 'gray', 'Opted out': 'red' }

/** B2C side of Customers: a person is the account. No company, no pipeline unless someone wants one. */
export default function Individuals() {
  const [q, setQ] = useState('')
  const [view, setView] = useState('all')
  const [open, setOpen] = useState<Individual | null>(null)
  const navigate = useNavigate()
  const rows = individuals
    .filter((i) => !q || i.name.toLowerCase().includes(q.toLowerCase()) || i.email.includes(q.toLowerCase()))
    .filter((i) => (view === 'all' ? true : view === 'repeat' ? i.orders > 1 : view === 'quiet' ? i.segment.includes('quiet') : i.orders === 1))
  const spent = individuals.reduce((s, i) => s + i.spent, 0)

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="People who buy from you directly. One record per person, with their orders, consent and the channel they came through."
        actions={
          <>
            <Button variant="default" component={Link} to="/customers">
              Businesses
            </Button>
            <Button leftSection={<IconPlus size={16} />} onClick={() => notifications.show({ message: 'New individual: name, email or phone, and the channel. An order can be added straight after.', color: 'spruce' })}>
              New customer
            </Button>
          </>
        }
      />

      <Group gap="xs" mb="md">
        <SegmentedControl size="xs" value="individuals" data={[{ value: 'businesses', label: 'Businesses · 6' }, { value: 'individuals', label: `Individuals · ${individuals.length}` }]} onChange={(v) => v === 'businesses' && navigate('/customers')} />
        <Text size="xs" c="dimmed">
          Same Customers page, two kinds of account.
        </Text>
      </Group>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Individuals" value={String(individuals.length)} hint={`${individuals.filter((i) => i.orders > 1).length} bought more than once`} />
        <Stat label="Revenue 12 months" value={money(spent)} hint={`Average ${money(Math.round(spent / individuals.length))} per person`} tone="good" />
        <Stat label="Repeat rate" value={`${Math.round((individuals.filter((i) => i.orders > 1).length / individuals.length) * 100)}%`} hint="Second order within 90 days" tone="good" />
        <Stat label="Can be emailed" value={String(individuals.filter((i) => i.consent === 'Opted in').length)} hint={`${individuals.filter((i) => i.consent === 'Not asked').length} not asked yet`} tone="warn" />
      </div>

      <Paper>
        <Group justify="space-between" px="md" pt="sm" pb="xs" wrap="wrap">
          <SegmentedControl size="xs" value={view} onChange={setView} data={[{ value: 'all', label: 'All' }, { value: 'repeat', label: 'Repeat' }, { value: 'first', label: 'First order' }, { value: 'quiet', label: 'Gone quiet' }]} />
          <TextInput size="xs" w={240} placeholder="Name or email" leftSection={<IconSearch size={14} />} value={q} onChange={(e) => setQ(e.currentTarget.value)} />
        </Group>
        <Table.ScrollContainer minWidth={900}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Customer</Table.Th>
                <Table.Th>Channel</Table.Th>
                <Table.Th>Segment</Table.Th>
                <Table.Th ta="right">Orders</Table.Th>
                <Table.Th ta="right">Spent</Table.Th>
                <Table.Th>Last order</Table.Th>
                <Table.Th>Email consent</Table.Th>
                <Table.Th>Owner</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((i) => (
                <Table.Tr key={i.id} className="cursor-pointer" onClick={() => setOpen(i)}>
                  <Table.Td>
                    <Group gap={8} wrap="nowrap">
                      <ContactAvatar name={i.name} size={28} color="indigo" />
                      <div>
                        <Text size="sm" fw={500}>
                          {i.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {i.city} · since {shortDate(i.since)}
                        </Text>
                      </div>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={channelColor[i.channel]} variant="light">
                      {i.channel}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {i.segment}
                    </Text>
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {i.orders}
                  </Table.Td>
                  <Table.Td ta="right">
                    <Text size="sm" fw={500} className="tabular">
                      {money(i.spent)}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c={i.segment.includes('quiet') ? 'amber' : 'dimmed'} className="whitespace-nowrap">
                      {shortDate(i.lastOrderAt)}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={consentColor[i.consent]} variant={i.consent === 'Not asked' ? 'outline' : 'light'} styles={i.consent === 'Not asked' ? { root: { borderColor: '#e3e8e6', color: '#5d6b72' } } : undefined}>
                      {i.consent}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <OwnerAvatar id={i.ownerId} size={22} />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>

      <Drawer opened={!!open} onClose={() => setOpen(null)} position="right" size="md" title={open?.name} padding="lg">
        {open && <IndividualPanel i={open} />}
      </Drawer>
    </>
  )
}

function IndividualPanel({ i }: { i: Individual }) {
  const orders = individualOrders.filter((o) => o.individualId === i.id)
  return (
    <Stack gap="md">
      <Group gap="xs">
        <Badge color={channelColor[i.channel]} variant="light">
          {i.channel}
        </Badge>
        <Badge color={consentColor[i.consent]} variant="light">
          {i.consent}
        </Badge>
        <Text size="xs" c="dimmed">
          {i.segment}
        </Text>
      </Group>
      <Group gap="xs">
        <Button size="xs" variant="default" leftSection={<IconBrandWhatsapp size={14} />}>
          WhatsApp
        </Button>
        <Button size="xs" variant="default" leftSection={<IconMail size={14} />} disabled={i.consent === 'Opted out'}>
          Email
        </Button>
        <Button size="xs" leftSection={<IconShoppingBag size={14} />}>
          New order
        </Button>
      </Group>
      <DataList>
        <Field label="Email">{i.email}</Field>
        <Field label="Phone">{i.phone}</Field>
        <Field label="City">{i.city}</Field>
        <Field label="Customer since">{longDate(i.since)}</Field>
        <Field label="Lifetime">
          {money(i.spent)} over {i.orders} {i.orders === 1 ? 'order' : 'orders'}
        </Field>
      </DataList>
      <div>
        <Title order={4} mb="xs">
          Orders
        </Title>
        {orders.length ? (
          <Table>
            <Table.Tbody>
              {orders.map((o) => (
                <Table.Tr key={o.id}>
                  <Table.Td>
                    <Text size="sm" fw={500} className="tabular">
                      {o.number}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {o.items}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" className="whitespace-nowrap">
                      {shortDate(o.at)}
                    </Text>
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {money(o.amount)}
                  </Table.Td>
                  <Table.Td ta="right">
                    <Badge color={o.status === 'Paid' ? 'spruce' : 'gray'} variant="light">
                      {o.status}
                    </Badge>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        ) : (
          <Text size="sm" c="dimmed">
            {i.orders} {i.orders === 1 ? 'order' : 'orders'} totalling {money(i.spent)}, last on {longDate(i.lastOrderAt)}. Line detail syncs from the store.
          </Text>
        )}
      </div>
      <Paper p="md" className="bg-paper/60">
        <Text size="sm" c="dimmed">
          No pipeline for individuals by default: an order is the sale. If a person asks for something bigger (a bulk order, a business account), "Convert to business" creates the company and moves the orders across.
        </Text>
      </Paper>
    </Stack>
  )
}
