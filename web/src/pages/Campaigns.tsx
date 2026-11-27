import { useState } from 'react'
import { Badge, Button, Drawer, Group, NumberInput, Paper, Progress, SegmentedControl, Select, Stack, Table, Text, TextInput, Textarea, Title, Tooltip, type MantineColor } from '@mantine/core'
import { BarChart } from '@mantine/charts'
import { notifications } from '@mantine/notifications'
import { IconPlus, IconInfoCircle } from '@tabler/icons-react'
import { campaigns, type AttributionModel, type Campaign } from '../data/mock2'
import { money, moneyShort } from '../data/mock'
import { OwnerAvatar, PageHeader, Stat, shortDate } from '../components/ui'

const channelColor: Record<Campaign['channel'], MantineColor> = { 'Paid search': 'blue', 'Paid social': 'indigo', Email: 'teal', Event: 'grape', Partner: 'orange', Content: 'spruce' }
const statusColor: Record<Campaign['status'], MantineColor> = { Active: 'spruce', Planned: 'gray', Ended: 'gray' }

const modelHelp: Record<AttributionModel, string> = {
  first: 'The whole order goes to the campaign that brought the lead in.',
  last: 'The whole order goes to the last campaign touched before the inquiry.',
  linear: 'The order is split evenly across every campaign the buyer touched.',
}

export default function Campaigns() {
  const [model, setModel] = useState<AttributionModel>('linear')
  const [status, setStatus] = useState('active')
  const [adding, setAdding] = useState(false)
  const rows = campaigns.filter((c) => status === 'all' || c.status.toLowerCase() === status)
  const active = campaigns.filter((c) => c.status !== 'Planned')
  const spent = active.reduce((s, c) => s + c.spent, 0)
  const won = active.reduce((s, c) => s + c.won[model], 0)
  const leads = active.reduce((s, c) => s + c.leads, 0)
  const chart = active.filter((c) => c.spent > 0).map((c) => ({ name: c.name.length > 22 ? c.name.slice(0, 21) + '…' : c.name, Spent: c.spent, Won: c.won[model] }))

  return (
    <>
      <PageHeader
        title="Campaigns"
        subtitle="Every marketing effort with a budget, and what it brought back. Leads carry their campaign in, so won orders can be traced to spend."
        actions={
          <Button leftSection={<IconPlus size={16} />} onClick={() => setAdding(true)}>
            New campaign
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Spent this year" value={money(spent)} hint={`${active.length} campaigns with spend`} />
        <Stat label="Won revenue attributed" value={money(won)} hint={`${(won / spent).toFixed(1)}× return · ${model === 'first' ? 'first touch' : model === 'last' ? 'last touch' : 'linear'}`} tone="good" />
        <Stat label="Cost per lead" value={money(Math.round(spent / leads))} hint={`${leads} leads`} />
        <Stat label="Cost per opportunity" value={money(Math.round(spent / active.reduce((s, c) => s + c.opportunities, 0)))} hint={`${active.reduce((s, c) => s + c.opportunities, 0)} opportunities`} />
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <Paper p="lg">
          <Group justify="space-between" mb="sm">
            <Title order={3}>Spent against won</Title>
            <Group gap="xs">
              <Text size="xs" c="dimmed">
                Attribution
              </Text>
              <SegmentedControl size="xs" value={model} onChange={(v) => setModel(v as AttributionModel)} data={[{ value: 'first', label: 'First touch' }, { value: 'last', label: 'Last touch' }, { value: 'linear', label: 'Linear' }]} />
              <Tooltip label={modelHelp[model]} w={240} multiline>
                <IconInfoCircle size={15} className="text-muted" />
              </Tooltip>
            </Group>
          </Group>
          <BarChart h={220} data={chart} dataKey="name" series={[{ name: 'Spent', color: 'gray.4' }, { name: 'Won', color: 'spruce.6' }]} valueFormatter={(v) => moneyShort(v)} tickLine="none" gridAxis="y" />
        </Paper>
        <Paper p="lg" className="bg-paper/60">
          <Title order={4} mb={4}>
            How attribution works here
          </Title>
          <Text size="sm" c="dimmed" mb="sm">
            A lead records the campaign it came from (UTM on the form, the event it registered for, the partner who referred it). When the opportunity is confirmed as an order, the order value is credited back using the model you pick. Switch models to see how much the answer depends on it.
          </Text>
          <Text size="xs" c="dimmed">
            {modelHelp[model]}
          </Text>
        </Paper>
      </div>

      <Paper>
        <Group justify="space-between" px="md" pt="sm" pb="xs">
          <SegmentedControl size="xs" value={status} onChange={setStatus} data={[{ value: 'active', label: 'Active' }, { value: 'planned', label: 'Planned' }, { value: 'ended', label: 'Ended' }, { value: 'all', label: 'All' }]} />
          <Text size="xs" c="dimmed">
            Won revenue uses {model === 'first' ? 'first touch' : model === 'last' ? 'last touch' : 'linear'} attribution
          </Text>
        </Group>
        <Table.ScrollContainer minWidth={1040}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Campaign</Table.Th>
                <Table.Th>Channel</Table.Th>
                <Table.Th>Dates</Table.Th>
                <Table.Th w={160}>Budget used</Table.Th>
                <Table.Th ta="right">Leads</Table.Th>
                <Table.Th ta="right">Opps</Table.Th>
                <Table.Th ta="right">Open pipeline</Table.Th>
                <Table.Th ta="right">Won</Table.Th>
                <Table.Th ta="right">Return</Table.Th>
                <Table.Th>Owner</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((c) => {
                const used = c.budget ? Math.round((c.spent / c.budget) * 100) : 0
                const ret = c.spent ? c.won[model] / c.spent : 0
                return (
                  <Table.Tr key={c.id} className="cursor-pointer">
                    <Table.Td>
                      <Group gap={6}>
                        <Text size="sm" fw={500}>
                          {c.name}
                        </Text>
                        {c.status !== 'Active' && (
                          <Badge size="xs" color={statusColor[c.status]} variant="light">
                            {c.status}
                          </Badge>
                        )}
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={channelColor[c.channel]} variant="light">
                        {c.channel}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed" className="whitespace-nowrap">
                        {shortDate(c.start)} – {shortDate(c.end)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      {c.budget ? (
                        <div>
                          <Progress value={Math.min(100, used)} size={6} color={used > 100 ? 'red' : used > 85 ? 'amber' : 'spruce'} />
                          <Text size="xs" c={used > 100 ? 'red' : 'dimmed'} mt={2} className="tabular">
                            {money(c.spent)} of {money(c.budget)}
                          </Text>
                        </div>
                      ) : (
                        <Text size="xs" c="dimmed">
                          No budget
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td ta="right" className="tabular">
                      {c.leads || '—'}
                    </Table.Td>
                    <Table.Td ta="right" className="tabular">
                      {c.opportunities || '—'}
                    </Table.Td>
                    <Table.Td ta="right" className="tabular">
                      {c.pipeline ? money(c.pipeline) : '—'}
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text size="sm" fw={500} className="tabular">
                        {c.won[model] ? money(c.won[model]) : '—'}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text size="sm" className="tabular" c={ret >= 3 ? 'spruce' : ret > 0 && ret < 1 ? 'red' : 'dimmed'}>
                        {c.spent ? `${ret.toFixed(1)}×` : '—'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <OwnerAvatar id={c.ownerId} size={22} />
                    </Table.Td>
                  </Table.Tr>
                )
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>

      <Drawer opened={adding} onClose={() => setAdding(false)} position="right" size="md" title="New campaign" padding="lg">
        <Stack gap="sm">
          <TextInput label="Name" placeholder="Q1 healthcare push" data-autofocus />
          <Group grow>
            <Select label="Channel" data={['Paid search', 'Paid social', 'Email', 'Event', 'Partner', 'Content']} defaultValue="Paid social" />
            <Select label="Owner" data={['Maya Rahmani', 'Gembit S.', 'Dion Pratama', 'Lena Fischer']} defaultValue="Maya Rahmani" />
          </Group>
          <Group grow>
            <TextInput label="Start" defaultValue="1 Jan 2027" />
            <TextInput label="End" defaultValue="31 Mar 2027" />
          </Group>
          <Group grow>
            <NumberInput label="Budget" prefix="$ " thousandSeparator placeholder="20,000" />
            <TextInput label="UTM campaign" placeholder="q1-healthcare" description="Form submissions with this value count towards the campaign" />
          </Group>
          <Textarea label="Goal" placeholder="40 leads, 6 opportunities, 2 orders" autosize minRows={2} />
          <Group justify="flex-end" mt="xs">
            <Button variant="subtle" color="gray" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setAdding(false)
                notifications.show({ message: 'Campaign created. Add spend as invoices come in, or connect the ad account to sync it.', color: 'spruce' })
              }}
            >
              Create campaign
            </Button>
          </Group>
        </Stack>
      </Drawer>
    </>
  )
}
