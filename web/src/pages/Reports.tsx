import { useState } from 'react'
import { ActionIcon, Badge, Button, Drawer, Group, Menu, Paper, SegmentedControl, Select, Stack, Switch, Table, Text, TextInput, Tooltip } from '@mantine/core'
import { BarChart, DonutChart, LineChart } from '@mantine/charts'
import { notifications } from '@mantine/notifications'
import { IconChartBar, IconChartDonut, IconChartLine, IconDotsVertical, IconFilter, IconHash, IconPlus, IconShare, IconTable, IconCalendarEvent, IconLayoutGrid } from '@tabler/icons-react'
import { dashboards, reportLibrary, type Dashboard, type Widget } from '../data/mock2'
import { companyById, deals, money, moneyShort, stageById, stages } from '../data/mock'
import { OwnerAvatar, PageHeader } from '../components/ui'

const typeIcon: Record<Widget['type'], typeof IconHash> = { number: IconHash, bar: IconChartBar, line: IconChartLine, donut: IconChartDonut, table: IconTable, funnel: IconFilter }
const span: Record<Widget['w'], string> = { 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3' }

const sampleNumbers: Record<string, { value: string; hint: string; tone?: 'good' | 'warn' | 'bad' }> = {
  'Orders confirmed this month': { value: '$68,000', hint: '+22% vs October', tone: 'good' },
  'Open pipeline': { value: '$412k', hint: 'weighted $186k' },
  'Inquiries this week': { value: '6', hint: '2 from customers, 1 via partner' },
  'Leads this month': { value: '143', hint: '+18% vs October', tone: 'good' },
  'Revenue 12 months': { value: '$543k', hint: '+14% vs previous 12', tone: 'good' },
  'Overdue invoices': { value: '$18,500', hint: '1 invoice · Terra Agro', tone: 'bad' },
  'Reorders due in 30 days': { value: '3', hint: 'Northwind, Kinara, Solstice' },
  'My tasks due': { value: '4', hint: '1 overdue', tone: 'warn' },
}
const months = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
const lineData = months.map((m, i) => ({ month: m, Orders: [4, 3, 5, 6, 5, 7, 6, 8, 7, 9, 8, 10][i], Leads: [60, 70, 85, 90, 80, 110, 105, 120, 118, 140, 135, 143][i] }))
const barData = [{ name: 'Gembit', Won: 128000 }, { name: 'Dion', Won: 164000 }, { name: 'Lena', Won: 96000 }, { name: 'Maya', Won: 22000 }]
const donutData = [{ name: 'Price too high', value: 5, color: 'red.5' }, { name: 'Chose a competitor', value: 3, color: 'amber.5' }, { name: 'Timing', value: 4, color: 'indigo.5' }, { name: 'Went quiet', value: 6, color: 'gray.5' }]

function WidgetBody({ w }: { w: Widget }) {
  if (w.type === 'number') {
    const n = sampleNumbers[w.title] ?? { value: '—', hint: '' }
    const tone = n.tone === 'good' ? 'text-spruce-600' : n.tone === 'warn' ? 'text-amber-signal' : n.tone === 'bad' ? 'text-red-600' : 'text-muted'
    return (
      <div>
        <div className="tabular text-[28px] leading-none font-semibold">{n.value}</div>
        <div className={`mt-2 text-[12.5px] ${tone}`}>{n.hint}</div>
      </div>
    )
  }
  if (w.type === 'line') return <LineChart h={160} data={lineData} dataKey="month" series={[{ name: w.title.includes('Lead') ? 'Leads' : 'Orders', color: 'spruce.6' }]} curveType="monotone" withDots={false} tickLine="none" gridAxis="y" />
  if (w.type === 'bar') return <BarChart h={160} data={barData} dataKey="name" series={[{ name: 'Won', color: 'spruce.6' }]} valueFormatter={(v) => moneyShort(v)} tickLine="none" gridAxis="y" />
  if (w.type === 'donut') return <DonutChart h={160} data={donutData} withLabelsLine={false} withLabels={false} size={120} thickness={22} chartLabel="18 lost" />
  if (w.type === 'funnel') {
    const open = stages.filter((s) => s.kind === 'open')
    const max = Math.max(...open.map((s) => deals.filter((d) => d.stageId === s.id).reduce((a, d) => a + d.amount, 0)))
    return (
      <Stack gap={6}>
        {open.map((s) => {
          const ds = deals.filter((d) => d.stageId === s.id)
          const amt = ds.reduce((a, d) => a + d.amount, 0)
          return (
            <div key={s.id}>
              <Group justify="space-between" mb={2}>
                <Text size="xs">{s.name}</Text>
                <Text size="xs" c="dimmed" className="tabular">
                  {ds.length} · {money(amt)}
                </Text>
              </Group>
              <div className="h-5 rounded bg-spruce-100/60">
                <div className="h-full rounded bg-spruce-600" style={{ width: `${Math.max(4, (amt / max) * 100)}%` }} />
              </div>
            </div>
          )
        })}
      </Stack>
    )
  }
  const rows = deals.filter((d) => stageById(d.stageId).kind === 'open').slice(0, 5)
  return (
    <Table verticalSpacing={4} fz="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Opportunity</Table.Th>
          <Table.Th>Company</Table.Th>
          <Table.Th>Stage</Table.Th>
          <Table.Th ta="right">Amount</Table.Th>
          <Table.Th>Owner</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {rows.map((d) => (
          <Table.Tr key={d.id}>
            <Table.Td>{d.name}</Table.Td>
            <Table.Td c="dimmed">{companyById(d.companyId)?.name}</Table.Td>
            <Table.Td>{stageById(d.stageId).name}</Table.Td>
            <Table.Td ta="right" className="tabular">
              {money(d.amount)}
            </Table.Td>
            <Table.Td>
              <OwnerAvatar id={d.ownerId} size={18} />
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  )
}

export default function Reports() {
  const [current, setCurrent] = useState<Dashboard>(dashboards[0])
  const [widgets, setWidgets] = useState<Widget[]>(dashboards[0].widgets)
  const [range, setRange] = useState('quarter')
  const [adding, setAdding] = useState(false)
  const [library, setLibrary] = useState(false)
  const pick = (d: Dashboard) => {
    setCurrent(d)
    setWidgets(d.widgets)
  }

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="Dashboards built from blocks. Each block is one question against one object, with the filters you choose."
        actions={
          <>
            <Button variant="default" leftSection={<IconLayoutGrid size={16} />} onClick={() => setLibrary(true)}>
              Report library
            </Button>
            <Button variant="default" leftSection={<IconShare size={16} />} onClick={() => notifications.show({ message: 'Share link copied. Viewers see only records their role allows.', color: 'spruce' })}>
              Share
            </Button>
            <Button leftSection={<IconPlus size={16} />} onClick={() => setAdding(true)}>
              Add block
            </Button>
          </>
        }
      />

      <Group justify="space-between" mb="md" wrap="wrap">
        <Group gap="xs">
          {dashboards.map((d) => (
            <Button key={d.id} size="xs" variant={d.id === current.id ? 'filled' : 'default'} onClick={() => pick(d)} rightSection={!d.shared ? <Tooltip label="Only you"><span className="text-[10px] opacity-70">·</span></Tooltip> : undefined}>
              {d.name}
            </Button>
          ))}
          <Button size="xs" variant="subtle" color="gray" leftSection={<IconPlus size={12} />}>
            New dashboard
          </Button>
        </Group>
        <Group gap="xs">
          <IconCalendarEvent size={15} className="text-muted" />
          <SegmentedControl size="xs" value={range} onChange={setRange} data={[{ value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }, { value: 'quarter', label: 'This quarter' }, { value: 'year', label: 'This year' }]} />
          <Select size="xs" w={140} placeholder="Everyone" data={['Everyone', 'Sales · APAC', 'Sales · Indonesia', 'Me']} />
        </Group>
      </Group>

      <Text size="sm" c="dimmed" mb="sm">
        {current.description} · for {current.audience.toLowerCase()}
      </Text>

      <div className="grid gap-3 lg:grid-cols-3">
        {widgets.map((w) => {
          const Icon = typeIcon[w.type]
          return (
            <Paper key={w.id} p="md" className={`${span[w.w]} flex flex-col`}>
              <Group justify="space-between" mb="sm" wrap="nowrap">
                <Group gap={6} wrap="nowrap" className="min-w-0">
                  <Icon size={14} className="shrink-0 text-muted" />
                  <Text size="sm" fw={600} truncate>
                    {w.title}
                  </Text>
                </Group>
                <Menu position="bottom-end">
                  <Menu.Target>
                    <ActionIcon variant="subtle" color="gray" size="sm" aria-label="Block options">
                      <IconDotsVertical size={14} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Label>{w.source}</Menu.Label>
                    <Menu.Item>Edit question</Menu.Item>
                    <Menu.Item>Change chart type</Menu.Item>
                    <Menu.Item>Open as full report</Menu.Item>
                    <Menu.Item>Export CSV</Menu.Item>
                    <Menu.Item color="red" onClick={() => setWidgets((ws) => ws.filter((x) => x.id !== w.id))}>
                      Remove
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>
              <div className="flex-1">
                <WidgetBody w={w} />
              </div>
              <Text size="xs" c="dimmed" mt="sm">
                {w.source}
              </Text>
            </Paper>
          )
        })}
        <button type="button" onClick={() => setAdding(true)} className="grid min-h-[120px] place-items-center rounded-lg border border-dashed border-line text-sm text-muted hover:border-spruce-500 hover:text-spruce-700">
          + Add a block
        </button>
      </div>

      <Drawer opened={adding} onClose={() => setAdding(false)} position="right" size="md" title="Add a block" padding="lg">
        <AddBlock
          onDone={(w) => {
            setWidgets((ws) => [...ws, w])
            setAdding(false)
          }}
        />
      </Drawer>

      <Drawer opened={library} onClose={() => setLibrary(false)} position="right" size="md" title="Report library" padding="lg">
        <Text size="sm" c="dimmed" mb="md">
          Ready-made reports. Open one on its own, or add it to a dashboard as a block.
        </Text>
        <Stack gap="md">
          {reportLibrary.map((g) => (
            <div key={g.group}>
              <Text size="xs" fw={600} c="dimmed" mb={4}>
                {g.group}
              </Text>
              <Stack gap={2}>
                {g.items.map((it) => (
                  <Group key={it} justify="space-between" className="rounded px-2 py-1.5 hover:bg-paper">
                    <Text size="sm">{it}</Text>
                    <Button size="compact-xs" variant="subtle" onClick={() => { setWidgets((ws) => [...ws, { id: `w${Date.now()}`, title: it, type: 'bar', source: `${g.group} · ${it}`, w: 2 }]); setLibrary(false) }}>
                      Add
                    </Button>
                  </Group>
                ))}
              </Stack>
            </div>
          ))}
        </Stack>
      </Drawer>
    </>
  )
}

const objects = ['Opportunities', 'Orders', 'Invoices', 'Leads', 'Contacts', 'Companies', 'Customers', 'Activities', 'Campaigns', 'Email campaigns']
const measures = ['Count', 'Sum of amount', 'Average amount', 'Weighted amount', 'Conversion rate']
const groupBy = ['Nothing (one number)', 'Stage', 'Owner', 'Month', 'Week', 'Kind (new account / customer / partner)', 'Lost reason', 'Source campaign', 'Product']

function AddBlock({ onDone }: { onDone: (w: Widget) => void }) {
  const [object, setObject] = useState<string | null>('Opportunities')
  const [measure, setMeasure] = useState<string | null>('Sum of amount')
  const [group, setGroup] = useState<string | null>('Stage')
  const [type, setType] = useState<Widget['type']>('bar')
  const [title, setTitle] = useState('Pipeline by stage')
  const [w, setW] = useState<Widget['w']>(2)
  const auto = group === 'Nothing (one number)' ? 'number' : group === 'Month' || group === 'Week' ? 'line' : group === 'Lost reason' ? 'donut' : 'bar'

  return (
    <Stack gap="sm">
      <Text size="sm" c="dimmed">
        Ask one question. The block type follows from how you group it, and you can change it.
      </Text>
      <Select label="Of which" data={objects} value={object} onChange={setObject} />
      <Group grow>
        <Select label="Show" data={measures} value={measure} onChange={setMeasure} />
        <Select label="Grouped by" data={groupBy} value={group} onChange={(v) => { setGroup(v); setType((v === 'Nothing (one number)' ? 'number' : v === 'Month' || v === 'Week' ? 'line' : v === 'Lost reason' ? 'donut' : 'bar') as Widget['type']) }} />
      </Group>
      <div>
        <Text size="sm" fw={500} mb={4}>
          Filters
        </Text>
        <Group gap={6}>
          <Badge variant="outline" color="gray" styles={{ root: { borderColor: '#e3e8e6', color: '#5d6b72', fontWeight: 400 } }}>
            Stage is open
          </Badge>
          <Badge variant="outline" color="gray" styles={{ root: { borderColor: '#e3e8e6', color: '#5d6b72', fontWeight: 400 } }}>
            Date follows the dashboard range
          </Badge>
          <Button size="compact-xs" variant="subtle" leftSection={<IconPlus size={12} />}>
            Add filter
          </Button>
        </Group>
      </div>
      <div>
        <Text size="sm" fw={500} mb={4}>
          Show as
        </Text>
        <SegmentedControl fullWidth size="xs" value={type} onChange={(v) => setType(v as Widget['type'])} data={[{ value: 'number', label: 'Number' }, { value: 'bar', label: 'Bars' }, { value: 'line', label: 'Line' }, { value: 'donut', label: 'Donut' }, { value: 'funnel', label: 'Funnel' }, { value: 'table', label: 'Table' }]} />
        {type !== auto && (
          <Text size="xs" c="dimmed" mt={4}>
            Suggested for this grouping: {auto}.
          </Text>
        )}
      </div>
      <Group grow align="flex-end">
        <TextInput label="Title" value={title} onChange={(e) => setTitle(e.currentTarget.value)} />
        <SegmentedControl size="xs" value={String(w)} onChange={(v) => setW(Number(v) as Widget['w'])} data={[{ value: '1', label: 'Small' }, { value: '2', label: 'Wide' }, { value: '3', label: 'Full' }]} />
      </Group>
      <Switch size="xs" label="Compare with the previous period" defaultChecked={type === 'number'} />
      <Group justify="flex-end" mt="xs">
        <Button onClick={() => onDone({ id: `w${Date.now()}`, title, type, source: `${object} · ${measure?.toLowerCase()} · by ${group?.toLowerCase()}`, w })}>Add to dashboard</Button>
      </Group>
    </Stack>
  )
}
