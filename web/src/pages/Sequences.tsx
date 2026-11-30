import { useState } from 'react'
import { Badge, Button, Chip, Group, Paper, Progress, Select, Stack, Switch, Table, Tabs, Text, TextInput, Title, Tooltip, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconArrowLeft, IconBrandLinkedin, IconListCheck, IconMail, IconPhone, IconPlus, IconUserPlus } from '@tabler/icons-react'
import { Link } from 'react-router'
import { contactById, dealById, fullName } from '../data/mock'
import { enrollments, sequences, type Sequence, type SequenceStep } from '../data/mock2'
import { ContactAvatar, OwnerAvatar, PageHeader, Stat, shortDate } from '../components/ui'

const stepIcon: Record<SequenceStep['kind'], typeof IconMail> = { email: IconMail, call: IconPhone, task: IconListCheck, linkedin: IconBrandLinkedin }

const stepBg: Record<SequenceStep['kind'], string> = { email: 'bg-spruce-50 text-spruce-700', call: 'bg-indigo-50 text-indigo-700', task: 'bg-amber-50 text-amber-700', linkedin: 'bg-blue-50 text-blue-700' }
const stateColor: Record<string, MantineColor> = { Active: 'spruce', Replied: 'indigo', Finished: 'gray', Bounced: 'red' }

export default function Sequences() {
  const [open, setOpen] = useState<Sequence | null>(null)
  if (open) return <SequenceDetail sequence={open} onBack={() => setOpen(null)} />
  const enrolled = sequences.reduce((s, q) => s + q.enrolled, 0)
  const replied = sequences.reduce((s, q) => s + q.replied, 0)
  const meetings = sequences.reduce((s, q) => s + q.meetings, 0)

  return (
    <>
      <PageHeader
        title="Sequences"
        subtitle="A rep's own follow-up cadence: emails that send themselves, calls and tasks that appear in Today. Stops the moment the person replies."
        actions={
          <Button leftSection={<IconPlus size={16} />} onClick={() => setOpen({ ...sequences[2], id: 'new', name: '', purpose: '', steps: sequences[2].steps.slice(0, 1), enrolled: 0, replied: 0, meetings: 0 })}>
            New sequence
          </Button>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat label="People in a sequence" value={String(enrolled)} hint="Across the team" />
        <Stat label="Reply rate" value={`${Math.round((replied / (enrolled + replied + 20)) * 100)}%`} hint={`${replied} replies this quarter`} tone="good" />
        <Stat label="Meetings booked" value={String(meetings)} hint="From sequence replies" tone="good" />
      </div>

      <Paper>
        <Table.ScrollContainer minWidth={860}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Sequence</Table.Th>
                <Table.Th>Steps</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Enrolled</Table.Th>
                <Table.Th ta="right">Replied</Table.Th>
                <Table.Th ta="right">Meetings</Table.Th>
                <Table.Th>Stops on</Table.Th>
                <Table.Th>Owner</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {sequences.map((q) => (
                <Table.Tr key={q.id} className="cursor-pointer" onClick={() => setOpen(q)}>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {q.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {q.purpose}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap={3} wrap="nowrap">
                      {q.steps.map((s, i) => {
                        const Icon = stepIcon[s.kind]
                        return (
                          <Tooltip key={i} label={`Day ${s.day} · ${s.title}`}>
                            <span className={`grid size-6 place-items-center rounded-full ${stepBg[s.kind]}`}>
                              <Icon size={12} />
                            </span>
                          </Tooltip>
                        )
                      })}
                      <Text size="xs" c="dimmed" ml={4}>
                        {q.steps[q.steps.length - 1].day} days
                      </Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={q.status === 'Active' ? 'spruce' : 'amber'} variant="light">
                      {q.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {q.enrolled}
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {q.replied}
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {q.meetings}
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed">
                      {q.stopOn.join(' · ')}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <OwnerAvatar id={q.ownerId} size={22} />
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

function SequenceDetail({ sequence, onBack }: { sequence: Sequence; onBack: () => void }) {
  const [tab, setTab] = useState<string | null>('steps')
  const [steps, setSteps] = useState<SequenceStep[]>(sequence.steps)
  const [stopOn, setStopOn] = useState<string[]>(sequence.stopOn)
  const people = enrollments.filter((e) => e.sequenceId === sequence.id)

  return (
    <>
      <Button variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />} onClick={onBack} mb="sm" px={4}>
        All sequences
      </Button>
      <PageHeader
        title={sequence.id === 'new' ? 'New sequence' : sequence.name}
        subtitle={sequence.id === 'new' ? 'Lay out the days. Emails send themselves; calls and tasks become tasks for the owner on that day.' : `${sequence.purpose} ${sequence.enrolled} people in it now · ${sequence.replied} replied · ${sequence.meetings} meetings`}
        actions={
          <>
            <Button variant="default" leftSection={<IconUserPlus size={16} />} onClick={() => notifications.show({ message: 'Pick contacts from any list, or an opportunity, and choose "Add to sequence".', color: 'spruce' })}>
              Enroll people
            </Button>
            <Button onClick={() => { onBack(); notifications.show({ message: 'Sequence saved', color: 'spruce' }) }}>Save</Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Paper p="lg">
          <Tabs value={tab} onChange={setTab}>
            <Tabs.List mb="md">
              <Tabs.Tab value="steps">Steps · {steps.length}</Tabs.Tab>
              <Tabs.Tab value="people">People · {people.length}</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="steps">
              <Stack gap={0}>
                {steps.map((s, i) => {
                  const Icon = stepIcon[s.kind]
                  const inSeq = people.filter((p) => p.step === i + 1 && p.state === 'Active').length
                  return (
                    <div key={i} className="flex gap-3 py-3 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-line">
                      <div className="w-[56px] shrink-0 text-right">
                        <Text size="xs" c="dimmed">
                          Day
                        </Text>
                        <Text fw={600} className="tabular">
                          {s.day}
                        </Text>
                      </div>
                      <span className={`mt-1 grid size-7 shrink-0 place-items-center rounded-full ${stepBg[s.kind]}`}>
                        <Icon size={14} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <Group justify="space-between" wrap="nowrap">
                          <TextInput size="xs" variant="unstyled" value={s.title} onChange={(e) => setSteps((ss) => ss.map((x, j) => (j === i ? { ...x, title: e.currentTarget.value } : x)))} fw={600} className="flex-1" />
                          <Group gap={6} wrap="nowrap">
                            {inSeq > 0 && (
                              <Badge size="xs" variant="light" color="spruce">
                                {inSeq} here now
                              </Badge>
                            )}
                            <Select size="xs" w={110} data={['email', 'call', 'task', 'linkedin']} value={s.kind} onChange={(v) => setSteps((ss) => ss.map((x, j) => (j === i ? { ...x, kind: (v as SequenceStep['kind']) ?? x.kind } : x)))} />
                          </Group>
                        </Group>
                        <Text size="xs" c="dimmed">
                          {s.kind === 'email' ? 'Sends automatically from the owner at 9:00 local time. ' : s.kind === 'call' ? 'Creates a call task for the owner that morning. ' : s.kind === 'task' ? 'Creates a task for the owner. ' : 'Creates a task with the profile link. '}
                          {s.detail}
                        </Text>
                      </div>
                    </div>
                  )
                })}
              </Stack>
              <Button variant="subtle" size="xs" mt="sm" leftSection={<IconPlus size={14} />} onClick={() => setSteps((ss) => [...ss, { day: (ss[ss.length - 1]?.day ?? 0) + 3, kind: 'email', title: 'New step', detail: '' }])}>
                Add step
              </Button>
            </Tabs.Panel>
            <Tabs.Panel value="people">
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Contact</Table.Th>
                    <Table.Th>Opportunity</Table.Th>
                    <Table.Th>Progress</Table.Th>
                    <Table.Th>Next</Table.Th>
                    <Table.Th>State</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {people.map((e) => {
                    const c = contactById(e.contactId)
                    const d = dealById(e.dealId)
                    return (
                      <Table.Tr key={e.id}>
                        <Table.Td>
                          <Group gap={8} wrap="nowrap">
                            <ContactAvatar name={c ? fullName(c) : '?'} size={24} />
                            <div>
                              <Link to={`/contacts/${c?.id}`} className="text-sm font-medium hover:underline">
                                {c ? fullName(c) : 'Unknown'}
                              </Link>
                              <Text size="xs" c="dimmed">
                                {c?.title}
                              </Text>
                            </div>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" c="dimmed">
                            {d?.name ?? '—'}
                          </Text>
                        </Table.Td>
                        <Table.Td w={160}>
                          <Progress value={(e.step / steps.length) * 100} size={6} color={e.state === 'Replied' ? 'indigo' : 'spruce'} />
                          <Text size="xs" c="dimmed" mt={2}>
                            Step {e.step} of {steps.length}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" c="dimmed">
                            {e.nextAt ? shortDate(e.nextAt) : '—'}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge color={stateColor[e.state]} variant="light">
                            {e.state}
                          </Badge>
                        </Table.Td>
                      </Table.Tr>
                    )
                  })}
                  {people.length === 0 && (
                    <Table.Tr>
                      <Table.Td colSpan={5}>
                        <Text size="sm" c="dimmed" ta="center" py="md">
                          Nobody enrolled yet.
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
            </Tabs.Panel>
          </Tabs>
        </Paper>

        <Stack gap="md">
          <Paper p="lg">
            <Title order={4} mb="sm">
              Stops automatically when
            </Title>
            <Chip.Group multiple value={stopOn} onChange={setStopOn}>
              <Group gap={6}>
                {['Reply', 'Meeting booked', 'Quote accepted', 'Stage change', 'Inquiry created', 'Bounce', 'Unsubscribe'].map((s) => (
                  <Chip key={s} value={s} size="xs" variant="light" color="spruce">
                    {s}
                  </Chip>
                ))}
              </Group>
            </Chip.Group>
            <Text size="xs" c="dimmed" mt="sm">
              Bounce and unsubscribe always stop a sequence, whatever is picked here.
            </Text>
          </Paper>
          <Paper p="lg">
            <Title order={4} mb="sm">
              Rules
            </Title>
            <Stack gap={8}>
              <Switch size="xs" label="Send only on working days" defaultChecked />
              <Switch size="xs" label="Pause if the company has an open opportunity owned by someone else" defaultChecked />
              <Switch size="xs" label="Let the owner edit each email before it sends" />
              <Switch size="xs" label="Count emails against the daily send limit (200 per rep)" defaultChecked />
            </Stack>
          </Paper>
          <Paper p="lg" className="bg-paper/60">
            <Title order={4} mb={4}>
              Sequence or journey?
            </Title>
            <Text size="sm" c="dimmed">
              A sequence is a rep's personal cadence with their name on the emails. A journey is marketing automation for many people at once. Enrolling someone in a sequence sets their next step on the opportunity.
            </Text>
          </Paper>
        </Stack>
      </div>
    </>
  )
}
