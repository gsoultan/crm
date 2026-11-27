import { Badge, Button, Group, Paper, Progress, Table, Text, Tooltip } from '@mantine/core'
import { IconPlus } from '@tabler/icons-react'
import { Link, useNavigate } from 'react-router'
import { companyById, customerById, money, orders } from '../data/mock'
import { orderDetail } from '../data/mock2'
import { OwnerAvatar, PageHeader, Stat, shortDate } from '../components/ui'

/** Every order that is a scoped engagement, seen as a portfolio: progress, budget burn, billing, health. */
export default function Projects() {
  const navigate = useNavigate()
  const rows = orders.map((o) => ({ o, d: orderDetail(o) })).filter((r) => r.d.project)
  const active = rows.filter((r) => r.o.status !== 'Paid')
  const value = rows.reduce((s, r) => s + r.o.amount, 0)
  const billed = rows.reduce((s, r) => s + r.d.project!.phases.filter((p) => p.invoiced).reduce((a, p) => a + p.billing, 0), 0)
  const hoursSold = rows.reduce((s, r) => s + r.d.project!.budgetHours, 0)
  const hoursLogged = rows.reduce((s, r) => s + r.d.project!.loggedHours, 0)

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Orders that are scoped engagements. Sold on the same pipeline; delivered in phases, billed on milestones, hours tracked against the budget."
        actions={
          <Button leftSection={<IconPlus size={16} />} component={Link} to="/pipeline">
            Confirm from an opportunity
          </Button>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active projects" value={String(active.length)} hint={`${money(value)} contracted`} />
        <Stat label="Billed so far" value={money(billed)} hint={`${Math.round((billed / value) * 100)}% of contract value`} />
        <Stat label="Hours" value={`${hoursLogged} / ${hoursSold}`} hint={`${Math.round((hoursLogged / hoursSold) * 100)}% of budget used`} tone="warn" />
        <Stat label="Needs attention" value={String(rows.filter((r) => r.d.project!.health !== 'On track').length)} hint="Burn ahead of progress, or a late phase" tone="bad" />
      </div>

      <Paper>
        <Table.ScrollContainer minWidth={1000}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Project</Table.Th>
                <Table.Th>Customer</Table.Th>
                <Table.Th w={200}>Phases</Table.Th>
                <Table.Th w={160}>Hours</Table.Th>
                <Table.Th ta="right">Billed / value</Table.Th>
                <Table.Th>Next milestone</Table.Th>
                <Table.Th>Health</Table.Th>
                <Table.Th>Manager</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map(({ o, d }) => {
                const p = d.project!
                const done = p.phases.filter((x) => x.status === 'Done').length
                const next = p.phases.find((x) => x.status !== 'Done')
                const billedHere = p.phases.filter((x) => x.invoiced).reduce((a, x) => a + x.billing, 0)
                const burn = p.loggedHours / p.budgetHours
                return (
                  <Table.Tr key={o.id} className="cursor-pointer" onClick={() => navigate(`/orders/${o.id}`)}>
                    <Table.Td>
                      <Text size="sm" fw={500}>
                        {o.items.replace(' (project)', '')}
                      </Text>
                      <Text size="xs" c="dimmed" className="tabular">
                        {o.number} · {shortDate(p.phases[0].start)} – {shortDate(p.phases[p.phases.length - 1].end)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{companyById(customerById(o.customerId)?.companyId ?? null)?.name}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={3} wrap="nowrap">
                        {p.phases.map((ph) => (
                          <Tooltip key={ph.name} label={`${ph.name} · ${ph.status}`}>
                            <span className={`h-2 flex-1 rounded-sm ${ph.status === 'Done' ? 'bg-spruce-600' : ph.status === 'In progress' ? 'bg-amber-signal' : 'bg-line'}`} />
                          </Tooltip>
                        ))}
                      </Group>
                      <Text size="xs" c="dimmed" mt={4}>
                        {done} of {p.phases.length} done
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Progress value={burn * 100} size={6} color={burn > 0.9 ? 'red' : burn > done / p.phases.length + 0.1 ? 'amber' : 'spruce'} />
                      <Text size="xs" c="dimmed" mt={4} className="tabular">
                        {p.loggedHours} of {p.budgetHours}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text size="sm" fw={500} className="tabular">
                        {money(billedHere)}
                      </Text>
                      <Text size="xs" c="dimmed" className="tabular">
                        of {money(o.amount)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      {next ? (
                        <>
                          <Text size="sm">{next.name}</Text>
                          <Text size="xs" c="dimmed">
                            ends {shortDate(next.end)} · bills {money(next.billing)}
                          </Text>
                        </>
                      ) : (
                        <Text size="sm" c="dimmed">
                          All phases done
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td>
                      <Badge color={p.health === 'On track' ? 'spruce' : p.health === 'At risk' ? 'amber' : 'red'} variant="light">
                        {p.health}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <OwnerAvatar id={p.managerId} size={22} />
                    </Table.Td>
                  </Table.Tr>
                )
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>

      <Paper p="lg" mt="md" className="bg-paper/60">
        <Text size="sm" c="dimmed">
          How a project is sold: the opportunity goes Inquiry → Quote sent (the proposal and SOW) → Negotiating → Order confirmed, like any other sale. Settings → Pipeline can add an optional Scoping stage between Inquiry and Quote sent for teams that need a discovery visit before they can price. Once confirmed, the order carries the phases, and Projects is the view across all of them.
        </Text>
      </Paper>
    </>
  )
}
