import { useState } from 'react'
import { Badge, Button, DataList, Drawer, Group, NumberInput, Paper, SegmentedControl, Select, Stack, Switch, Table, Tabs, Text, TextInput, Textarea, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconPlus, IconUpload, IconPackage, IconBook2 } from '@tabler/icons-react'
import { money, productById, products } from '../data/mock'
import { catalog, priceBooks, type CatalogItem } from '../data/mock2'
import { Field, PageHeader, Stat } from '../components/ui'

const catColor: Record<CatalogItem['category'], MantineColor> = { Licences: 'spruce', Services: 'indigo', Support: 'teal', 'Add-ons': 'grape', Hardware: 'orange' }

export default function Products() {
  const [tab, setTab] = useState<string | null>('catalog')
  const [selected, setSelected] = useState<CatalogItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [cat, setCat] = useState('all')
  const rows = catalog.filter((c) => cat === 'all' || (cat === 'Products' ? productById(c.productId).kind === 'Product' : cat === 'Services' ? productById(c.productId).kind === 'Service' : cat === 'Recurring' ? productById(c.productId).billing === 'Recurring' : c.category === cat))
  const revenue = catalog.reduce((s, c) => s + c.sold12m * c.tiers[0].price, 0)

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="What you sell: goods, work by the hour or day, retainers, project phases. One catalog, each item says how it is delivered and billed."
        actions={
          <>
            <Button variant="default" leftSection={<IconUpload size={16} />}>
              Import price list
            </Button>
            <Button leftSection={<IconPlus size={16} />} onClick={() => setAdding(true)}>
              New product
            </Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat label="Catalog items" value={String(catalog.filter((c) => c.active).length)} hint={`${catalog.filter((c) => productById(c.productId).kind === 'Product').length} products · ${catalog.filter((c) => productById(c.productId).kind === 'Service').length} services · ${priceBooks.length} price books`} />
        <Stat label="Revenue 12 months" value={money(revenue)} hint="At list price, before discounts" />
        <Stat label="Average discount given" value="7.4%" hint="Across quotes sent this year" tone="warn" />
      </div>

      <Paper>
        <Group justify="space-between" px="sm" pt={4} wrap="wrap">
          <Tabs value={tab} onChange={setTab}>
            <Tabs.List>
              <Tabs.Tab value="catalog" leftSection={<IconPackage size={14} />}>
                Catalog
              </Tabs.Tab>
              <Tabs.Tab value="books" leftSection={<IconBook2 size={14} />}>
                Price books
              </Tabs.Tab>
            </Tabs.List>
          </Tabs>
          {tab === 'catalog' && <SegmentedControl size="xs" value={cat} onChange={setCat} data={[{ value: 'all', label: 'All' }, 'Products', 'Services', 'Recurring']} />}
        </Group>

        {tab === 'catalog' ? (
          <Table.ScrollContainer minWidth={900}>
            <Table highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Item</Table.Th>
                  <Table.Th>Kind</Table.Th>
                  <Table.Th ta="right">List price</Table.Th>
                  <Table.Th>Volume pricing</Table.Th>
                  <Table.Th ta="right">Margin</Table.Th>
                  <Table.Th>Stock or lead time</Table.Th>
                  <Table.Th ta="right">Sold 12m</Table.Th>
                  <Table.Th>Status</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((c) => {
                  const p = productById(c.productId)
                  const margin = Math.round(((c.tiers[0].price - c.cost) / c.tiers[0].price) * 100)
                  return (
                    <Table.Tr key={c.productId} className="cursor-pointer" onClick={() => setSelected(c)}>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {p.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {p.sku}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Group gap={4} wrap="nowrap">
                          <Badge color={p.kind === 'Product' ? 'spruce' : 'indigo'} variant="light">
                            {p.kind}
                          </Badge>
                          {p.billing === 'Recurring' && (
                            <Badge color="gray" variant="outline" styles={{ root: { borderColor: '#e3e8e6', color: '#5d6b72', fontWeight: 400 } }}>
                              Recurring
                            </Badge>
                          )}
                        </Group>
                        <Text size="xs" c="dimmed" mt={2}>
                          {c.category}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right">
                        <Text size="sm" fw={500} className="tabular">
                          {money(c.tiers[0].price)}
                        </Text>
                        <Text size="xs" c="dimmed">
                          per {p.unit}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        {c.tiers.length > 1 ? (
                          <Group gap={4}>
                            {c.tiers.slice(1).map((t) => (
                              <Badge key={t.minQty} color="gray" variant="outline" styles={{ root: { borderColor: '#e3e8e6', fontWeight: 400, color: '#5d6b72' } }}>
                                {t.minQty}+ · {money(t.price)}
                              </Badge>
                            ))}
                          </Group>
                        ) : (
                          <Text size="xs" c="dimmed">
                            Flat
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td ta="right">
                        <Text size="sm" className="tabular" c={margin < 40 ? 'amber' : undefined}>
                          {margin}%
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        {c.stock != null ? (
                          <Text size="sm" c={c.stock < 20 ? 'amber' : undefined} className="tabular">
                            {c.stock} in stock
                          </Text>
                        ) : (
                          <Text size="sm" c="dimmed">
                            {p.kind === 'Service' ? (c.leadTimeDays === 1 ? 'Schedule any day' : `Book ${c.leadTimeDays} days ahead`) : c.leadTimeDays === 1 ? 'Same day' : `${c.leadTimeDays} days`}
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td ta="right" className="tabular">
                        {c.sold12m.toLocaleString()}
                      </Table.Td>
                      <Table.Td>
                        <Badge color={c.active ? 'spruce' : 'gray'} variant={c.active ? 'light' : 'outline'}>
                          {c.active ? 'Active' : 'Retired'}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  )
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        ) : (
          <Table.ScrollContainer minWidth={760}>
            <Table highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Price book</Table.Th>
                  <Table.Th>Currency</Table.Th>
                  <Table.Th ta="right">Versus standard</Table.Th>
                  <Table.Th>Applies to</Table.Th>
                  <Table.Th ta="right">Products</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {priceBooks.map((b) => (
                  <Table.Tr key={b.id} className="cursor-pointer">
                    <Table.Td>
                      <Group gap={6}>
                        <Text size="sm" fw={500}>
                          {b.name}
                        </Text>
                        {b.default && (
                          <Badge size="xs" color="gray" variant="light">
                            Default
                          </Badge>
                        )}
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{b.currency}</Text>
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text size="sm" className="tabular" c={b.adjust < 0 ? 'amber' : 'dimmed'}>
                        {b.adjust === 0 ? '—' : `${b.adjust}%`}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed">
                        {b.appliesTo}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="right" className="tabular">
                      {b.products} of {products.length}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
            <Text size="xs" c="dimmed" px="md" py="sm">
              A quote picks the price book from the company: partner resale for resellers, the regional book by country, otherwise Standard. Reps can override a line, and the discount shows against the book price.
            </Text>
          </Table.ScrollContainer>
        )}
      </Paper>

      <Drawer opened={!!selected} onClose={() => setSelected(null)} position="right" size="md" title={selected ? productById(selected.productId).name : ''} padding="lg">
        {selected && <ProductPanel item={selected} />}
      </Drawer>
      <Drawer opened={adding} onClose={() => setAdding(false)} position="right" size="md" title="New product" padding="lg">
        <NewProduct onDone={() => setAdding(false)} />
      </Drawer>
    </>
  )
}

function ProductPanel({ item }: { item: CatalogItem }) {
  const p = productById(item.productId)
  return (
    <Stack gap="md">
      <Group gap="xs">
        <Badge color={catColor[item.category]} variant="light">
          {item.category}
        </Badge>
        <Text size="sm" c="dimmed">
          {p.sku}
        </Text>
      </Group>
      <Text size="sm">{item.description}</Text>
      <DataList>
        <Field label="Kind">
          {p.kind} · {p.billing.toLowerCase()}
        </Field>
        <Field label="Priced per">{p.unit}</Field>
        <Field label="Cost">{money(item.cost)}</Field>
        {item.stock != null ? <Field label="Stock">{item.stock} units · reorder at 20</Field> : <Field label={p.kind === 'Service' ? 'Booking' : 'Lead time'}>{item.leadTimeDays === 1 ? 'Any day' : `${item.leadTimeDays} days ahead`}</Field>}
        {p.kind === 'Service' && <Field label="Delivered as">{p.billing === 'Recurring' ? 'Ongoing service with a billing schedule' : p.unit === 'hour' ? 'Hours logged against the order' : 'Milestone on the order, done by the assigned engineer'}</Field>}
        <Field label="Sold 12 months">{item.sold12m.toLocaleString()}</Field>
      </DataList>
      <div>
        <Text size="sm" fw={600} mb={6}>
          Pricing
        </Text>
        <Table withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>From quantity</Table.Th>
              <Table.Th ta="right">Price</Table.Th>
              <Table.Th ta="right">Margin</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {item.tiers.map((t) => (
              <Table.Tr key={t.minQty}>
                <Table.Td className="tabular">{t.minQty}+</Table.Td>
                <Table.Td ta="right" className="tabular">
                  {money(t.price)}
                </Table.Td>
                <Table.Td ta="right" className="tabular">
                  {Math.round(((t.price - item.cost) / t.price) * 100)}%
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
        <Button variant="subtle" size="compact-xs" mt={6} leftSection={<IconPlus size={12} />}>
          Add tier
        </Button>
      </div>
      <div>
        <Text size="sm" fw={600} mb={6}>
          In price books
        </Text>
        <Stack gap={4}>
          {priceBooks.map((b) => (
            <Group key={b.id} justify="space-between">
              <Text size="sm">{b.name}</Text>
              <Text size="sm" className="tabular" c="dimmed">
                {money(Math.round(item.tiers[0].price * (1 + b.adjust / 100)))} {b.currency}
              </Text>
            </Group>
          ))}
        </Stack>
      </div>
      <Switch label="Active. Can be added to quotes and inquiries" defaultChecked={item.active} />
      <Group justify="flex-end">
        <Button variant="default">Retire</Button>
        <Button onClick={() => notifications.show({ message: 'Product saved', color: 'spruce' })}>Save</Button>
      </Group>
    </Stack>
  )
}

function NewProduct({ onDone }: { onDone: () => void }) {
  return (
    <Stack gap="sm">
      <TextInput label="Name" placeholder="Platform seat, annual" data-autofocus />
      <div>
        <Text size="sm" fw={500} mb={4}>
          Kind
        </Text>
        <SegmentedControl fullWidth size="xs" data={[{ value: 'product', label: 'Product (goods)' }, { value: 'service', label: 'Service (work)' }]} defaultValue="product" />
        <Text size="xs" c="dimmed" mt={4}>
          Products are delivered and can hold stock. Services are scheduled, done by people, and can log hours.
        </Text>
      </div>
      <Group grow>
        <TextInput label="SKU" placeholder="CRM-SEAT" />
        <Select label="Category" data={['Licences', 'Services', 'Support', 'Add-ons', 'Hardware']} defaultValue="Licences" />
        <Select label="Billing" data={['One-off', 'Recurring']} defaultValue="One-off" />
      </Group>
      <Textarea label="Description" placeholder="What the buyer gets. Shows on the quote." autosize minRows={2} />
      <Group grow>
        <NumberInput label="List price" prefix="$ " thousandSeparator placeholder="540" />
        <Select label="Per" data={['unit', 'seat', 'hour', 'day', 'site', 'month', 'year', 'project']} defaultValue="unit" />
        <NumberInput label="Cost" prefix="$ " thousandSeparator placeholder="180" />
      </Group>
      <Group grow>
        <NumberInput label="Lead time, days" defaultValue={1} min={0} />
        <Select label="Tax" data={['Standard rate', 'Reduced', 'Exempt']} defaultValue="Standard rate" />
      </Group>
      <Switch label="Add to all price books at their adjustment" defaultChecked />
      <Group justify="flex-end" mt="xs">
        <Button variant="subtle" color="gray" onClick={onDone}>
          Cancel
        </Button>
        <Button
          onClick={() => {
            onDone()
            notifications.show({ message: 'Product created and added to 4 price books', color: 'spruce' })
          }}
        >
          Create product
        </Button>
      </Group>
    </Stack>
  )
}
