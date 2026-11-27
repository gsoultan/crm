import { useState } from 'react'
import { Badge, Button, Group, Paper, Select, Stack, Switch, Table, Text, TextInput, Title, Tooltip, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconArrowLeft, IconBolt, IconClock, IconGitBranch, IconMail, IconListCheck, IconPencil, IconLogout, IconPlus, IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react'
import { journeys, type Journey, type JourneyNode } from '../data/mock2'
import { PageHeader, Stat, longDate } from '../components/ui'

const statusColor: Record<Journey['status'], MantineColor> = { Active: 'spruce', Paused: 'amber', Draft: 'gray' }
const nodeIcon: Record<JourneyNode['kind'], typeof IconBolt> = { trigger: IconBolt, wait: IconClock, branch: IconGitBranch, email: IconMail, task: IconListCheck, field: IconPencil, exit: IconLogout }
const nodeTone: Record<JourneyNode['kind'], string> = {
  trigger: 'border-amber-300 bg-amber-50 text-amber-800',
  wait: 'border-line bg-white text-muted',
  branch: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  email: 'border-spruce-100 bg-spruce-50 text-spruce-900',
  task: 'border-spruce-100 bg-spruce-50 text-spruce-900',
  field: 'border-line bg-white text-ink',
  exit: 'border-line bg-paper text-muted',
}

export default function Journeys() {
  const [open, setOpen] = useState<Journey | null>(null)
  if (open) return <JourneyEditor journey={open} onBack={() => setOpen(null)} />
  const active = journeys.filter((j) => j.status === 'Active')

  return (
    <>
      <PageHeader
        title="Journeys"
        subtitle="Automation that runs while people sleep: a trigger, then waits, branches, emails, tasks and field updates. Sales keeps the human steps; journeys do the rest."
        actions={
          <Button leftSection={<IconPlus size={16} />} onClick={() => setOpen({ ...journeys[3], id: 'new', name: '', nodes: [journeys[3].nodes[0], journeys[3].nodes[2]] })}>
            New journey
          </Button>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat label="People in a journey now" value={String(active.reduce((s, j) => s + j.active, 0))} hint={`${active.length} active journeys`} />
        <Stat label="Completed, 30 days" value={String(active.reduce((s, j) => s + j.completed, 0))} />
        <Stat label="Reached the goal" value={`${Math.round((active.reduce((s, j) => s + j.goalHit, 0) / active.reduce((s, j) => s + j.completed, 0)) * 100)}%`} hint="Opportunity, inquiry or payment, depending on the journey" tone="good" />
      </div>

      <Paper>
        <Table.ScrollContainer minWidth={900}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Journey</Table.Th>
                <Table.Th>Starts when</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Entered</Table.Th>
                <Table.Th ta="right">In it now</Table.Th>
                <Table.Th>Goal</Table.Th>
                <Table.Th ta="right">Goal rate</Table.Th>
                <Table.Th>Updated</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {journeys.map((j) => (
                <Table.Tr key={j.id} className="cursor-pointer" onClick={() => setOpen(j)}>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {j.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {j.nodes.length} steps
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {j.nodes[0].title}
                      {j.nodes[0].detail ? ` · ${j.nodes[0].detail}` : ''}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={statusColor[j.status]} variant="light">
                      {j.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {j.entered}
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {j.active}
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {j.goal}
                    </Text>
                  </Table.Td>
                  <Table.Td ta="right">
                    <Text size="sm" className="tabular" c={j.completed && j.goalHit / j.completed > 0.4 ? 'spruce' : undefined}>
                      {j.completed ? `${Math.round((j.goalHit / j.completed) * 100)}%` : '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" className="whitespace-nowrap">
                      {longDate(j.updatedAt)}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>
    </>
  )
}

function Node({ node, selected, onClick, total }: { node: JourneyNode; selected: boolean; onClick: () => void; total: number }) {
  const Icon = nodeIcon[node.kind]
  return (
    <button type="button" onClick={onClick} className={`w-[300px] rounded-lg border px-3 py-2.5 text-left shadow-sm transition ${nodeTone[node.kind]} ${selected ? 'ring-2 ring-spruce-500 ring-offset-1' : 'hover:shadow'}`}>
      <Group justify="space-between" wrap="nowrap">
        <Group gap={8} wrap="nowrap">
          <Icon size={15} />
          <Text size="sm" fw={600}>
            {node.title}
          </Text>
        </Group>
        {total > 0 && (
          <Tooltip label={`${node.count} people reached this step`}>
            <Text size="xs" className="tabular opacity-70">
              {node.count}
            </Text>
          </Tooltip>
        )}
      </Group>
      {node.detail && (
        <Text size="xs" mt={2} className="opacity-80">
          {node.detail}
        </Text>
      )}
    </button>
  )
}

function Connector({ label }: { label?: string }) {
  return (
    <div className="flex h-7 flex-col items-center justify-center">
      <div className="h-full w-px bg-gray-300" />
      {label && (
        <span className="absolute translate-x-6 rounded bg-white px-1 text-[11px] text-muted">{label}</span>
      )}
    </div>
  )
}

function JourneyEditor({ journey, onBack }: { journey: Journey; onBack: () => void }) {
  const [selected, setSelected] = useState<JourneyNode>(journey.nodes[0])
  const branch = journey.nodes.find((n) => n.kind === 'branch')
  const before = branch ? journey.nodes.slice(0, journey.nodes.indexOf(branch) + 1) : journey.nodes
  const after = branch ? journey.nodes.slice(journey.nodes.indexOf(branch) + 1) : []
  const noPath = after.filter((n) => n.kind !== 'exit')
  const exit = after.find((n) => n.kind === 'exit')

  return (
    <>
      <Button variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />} onClick={onBack} mb="sm" px={4}>
        All journeys
      </Button>
      <PageHeader
        title={journey.id === 'new' ? 'New journey' : journey.name}
        subtitle={journey.id === 'new' ? 'Start with a trigger, add steps, pick a goal that ends the journey early when it is reached.' : `${journey.status} · ${journey.active} people in it now · goal: ${journey.goal} · ${journey.completed ? Math.round((journey.goalHit / journey.completed) * 100) : 0}% reach it`}
        actions={
          <>
            {journey.status === 'Active' ? (
              <Button variant="default" leftSection={<IconPlayerPause size={16} />} onClick={() => notifications.show({ message: 'Paused. People already in the journey hold at their current step.', color: 'amber' })}>
                Pause
              </Button>
            ) : (
              <Button variant="default" leftSection={<IconPlayerPlay size={16} />}>
                Activate
              </Button>
            )}
            <Button onClick={() => { onBack(); notifications.show({ message: 'Journey saved', color: 'spruce' }) }}>Save</Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Paper p="lg" className="overflow-x-auto">
          <div className="relative flex min-w-[640px] flex-col items-center">
            {before.map((n, i) => (
              <div key={n.id} className="flex flex-col items-center">
                {i > 0 && <Connector />}
                <Node node={n} selected={selected.id === n.id} onClick={() => setSelected(n)} total={journey.entered} />
              </div>
            ))}
            {branch && (
              <div className="mt-0 grid w-full grid-cols-2 gap-6 pt-2">
                <div className="flex flex-col items-center">
                  <Badge size="xs" color="indigo" variant="light" mb={6}>
                    No
                  </Badge>
                  {noPath.map((n, i) => (
                    <div key={n.id} className="flex flex-col items-center">
                      {i > 0 && <Connector />}
                      <Node node={n} selected={selected.id === n.id} onClick={() => setSelected(n)} total={journey.entered} />
                    </div>
                  ))}
                  <Button variant="subtle" size="compact-xs" mt="xs" leftSection={<IconPlus size={12} />} color="gray">
                    Add step
                  </Button>
                </div>
                <div className="flex flex-col items-center">
                  <Badge size="xs" color="spruce" variant="light" mb={6}>
                    Yes
                  </Badge>
                  <div className="w-[300px] rounded-lg border border-dashed border-spruce-100 bg-spruce-50/40 px-3 py-2.5 text-center">
                    <Text size="xs" c="spruce.8">
                      Goal reached. Leaves the journey.
                    </Text>
                  </div>
                </div>
              </div>
            )}
            {exit && (
              <>
                <Connector />
                <Node node={exit} selected={selected.id === exit.id} onClick={() => setSelected(exit)} total={journey.entered} />
              </>
            )}
            {!branch && (
              <Button variant="subtle" size="compact-xs" mt="sm" leftSection={<IconPlus size={12} />} color="gray">
                Add step
              </Button>
            )}
          </div>
        </Paper>

        <Stack gap="md">
          <Paper p="lg">
            <Group gap="xs" mb="sm">
              {(() => {
                const Icon = nodeIcon[selected.kind]
                return <Icon size={16} className="text-muted" />
              })()}
              <Title order={4}>{selected.title}</Title>
            </Group>
            <Stack gap="sm">
              {selected.kind === 'trigger' && (
                <>
                  <Select label="Starts when" data={['Form submitted', 'Tag added', 'Field changes', 'Lead score reaches', 'Date reached', 'Invoice overdue', 'Order confirmed', 'Stage changes']} defaultValue={selected.title} />
                  <TextInput label="Which" defaultValue={selected.detail} />
                  <Switch size="xs" label="A person can enter more than once" />
                </>
              )}
              {selected.kind === 'email' && (
                <>
                  <Select label="Template" data={['Thanks, here is the catalogue', 'Still interested? Pick a time', 'Your usual order, one click to reorder', 'Friendly reminder with invoice attached', 'Recording and slides']} defaultValue={selected.detail} />
                  <Select label="From" data={['The record owner', 'Marketing']} defaultValue="The record owner" />
                  <Switch size="xs" label="Skip if the person replied to any email in the last 7 days" defaultChecked />
                </>
              )}
              {selected.kind === 'wait' && (
                <>
                  <TextInput label="Wait for" defaultValue={selected.detail} />
                  <Switch size="xs" label="Only count working days" defaultChecked />
                </>
              )}
              {selected.kind === 'branch' && (
                <>
                  <Select label="Check" data={['Any open opportunity on the company', 'Inquiry created since entering', 'Invoice paid', 'Replied to an email', 'Meeting booked', 'Field equals…']} defaultValue={selected.detail || 'Inquiry created since entering'} />
                  <Text size="xs" c="dimmed">
                    Yes goes to the goal; No continues down the left side.
                  </Text>
                </>
              )}
              {selected.kind === 'task' && (
                <>
                  <TextInput label="Task" defaultValue={selected.detail.split(' · ')[0]} />
                  <Group grow>
                    <Select label="Assign to" data={['Record owner', 'Account manager', 'Round robin · Sales']} defaultValue="Record owner" />
                    <Select label="Priority" data={['High', 'Normal', 'Low']} defaultValue={selected.detail.includes('High') ? 'High' : 'Normal'} />
                  </Group>
                  <Text size="xs" c="dimmed">
                    Appears in the owner's Today list and as the next step on the record.
                  </Text>
                </>
              )}
              {selected.kind === 'field' && (
                <>
                  <Select label="Field" data={['Lead status', 'Customer health', 'Tag', 'Owner']} defaultValue={selected.detail.split(' → ')[0]} />
                  <TextInput label="Set to" defaultValue={selected.detail.split(' → ')[1] ?? ''} />
                </>
              )}
              {selected.kind === 'exit' && (
                <Text size="sm" c="dimmed">
                  The person leaves the journey here. They can enter again if the trigger allows it.
                </Text>
              )}
            </Stack>
          </Paper>
          <Paper p="lg">
            <Title order={4} mb="sm">
              Goal
            </Title>
            <Select data={['Opportunity created', 'Inquiry created', 'Invoice paid', 'Meeting booked', 'Replied']} defaultValue={journey.goal} />
            <Text size="xs" c="dimmed" mt="xs">
              When the goal happens, the person leaves the journey immediately, whatever step they are on. No one gets a "still interested?" email after they already bought.
            </Text>
          </Paper>
          <Paper p="lg" className="bg-paper/60">
            <Title order={4} mb={4}>
              Where it shows for sales
            </Title>
            <Text size="sm" c="dimmed">
              Emails a journey sends appear on the contact timeline marked automatic. Tasks it creates look like any other task. A rep can pull someone out of a journey from the contact page.
            </Text>
          </Paper>
        </Stack>
      </div>
    </>
  )
}
