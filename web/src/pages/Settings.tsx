import { useState } from 'react'
import { ActionIcon, Badge, Button, Group, Paper, Progress, SegmentedControl, Select, Stack, Switch, Table, Tabs, Text, TextInput, Title, Tooltip, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconBuildingStore, IconColumns3, IconCreditCard, IconGripVertical, IconListDetails, IconPlug, IconPlus, IconUpload, IconUsers, IconRefresh, IconAlertTriangle, IconCheck, IconTrash } from '@tabler/icons-react'
import { useSearchParams } from 'react-router'
import { lostReasons, money, stages } from '../data/mock'
import { customFields, importHistory, integrations, permissions, plan, teams, users, type Role, type User } from '../data/mock2'
import { ContactAvatar, OwnerAvatar, PageHeader, dateTime, longDate } from '../components/ui'

const roleColor: Record<Role, MantineColor> = { Admin: 'grape', Manager: 'indigo', Rep: 'spruce', Marketer: 'teal', Finance: 'amber', 'Read only': 'gray' }
const userStatus: Record<User['status'], MantineColor> = { Active: 'spruce', Invited: 'blue', Deactivated: 'gray' }

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'workspace'
  return (
    <>
      <PageHeader title="Settings" subtitle="Your workspace. Admins see everything here; managers see pipeline and teams." />
      <Tabs value={tab} onChange={(v) => setParams({ tab: v ?? 'workspace' })} orientation="vertical" variant="pills" classNames={{ root: 'gap-6 items-start', list: 'w-[200px] shrink-0 sticky top-4', panel: 'min-w-0 flex-1' }}>
        <Tabs.List>
          <Tabs.Tab value="workspace" leftSection={<IconBuildingStore size={15} />}>
            Workspace
          </Tabs.Tab>
          <Tabs.Tab value="users" leftSection={<IconUsers size={15} />}>
            Users and roles
          </Tabs.Tab>
          <Tabs.Tab value="pipeline" leftSection={<IconColumns3 size={15} />}>
            Pipeline
          </Tabs.Tab>
          <Tabs.Tab value="fields" leftSection={<IconListDetails size={15} />}>
            Custom fields
          </Tabs.Tab>
          <Tabs.Tab value="integrations" leftSection={<IconPlug size={15} />}>
            Integrations
          </Tabs.Tab>
          <Tabs.Tab value="import" leftSection={<IconUpload size={15} />}>
            Import and export
          </Tabs.Tab>
          <Tabs.Tab value="billing" leftSection={<IconCreditCard size={15} />}>
            Plan and billing
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="workspace">
          <Workspace />
        </Tabs.Panel>
        <Tabs.Panel value="users">
          <UsersRoles />
        </Tabs.Panel>
        <Tabs.Panel value="pipeline">
          <PipelineSettings />
        </Tabs.Panel>
        <Tabs.Panel value="fields">
          <Fields />
        </Tabs.Panel>
        <Tabs.Panel value="integrations">
          <Integrations />
        </Tabs.Panel>
        <Tabs.Panel value="import">
          <ImportExport />
        </Tabs.Panel>
        <Tabs.Panel value="billing">
          <Billing />
        </Tabs.Panel>
      </Tabs>
    </>
  )
}

function Section({ title, hint, children, action }: { title: string; hint?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Paper p="lg">
      <Group justify="space-between" mb="md" align="flex-start">
        <div>
          <Title order={3}>{title}</Title>
          {hint && (
            <Text size="sm" c="dimmed" mt={2}>
              {hint}
            </Text>
          )}
        </div>
        {action}
      </Group>
      {children}
    </Paper>
  )
}

function Workspace() {
  const [sellTo, setSellTo] = useState('both')
  return (
    <Stack gap="md">
      <Section title="Company" hint="Shown on quotes, invoices and emails.">
        <Stack gap="sm">
          <Group grow>
            <TextInput label="Workspace name" defaultValue="Spruce Trading" />
            <TextInput label="Domain" defaultValue="spruce.example" />
          </Group>
          <Group grow>
            <Select label="Currency" data={['USD', 'EUR', 'IDR', 'SGD', 'AUD']} defaultValue="USD" />
            <Select label="Time zone" data={['Asia/Jakarta', 'Asia/Singapore', 'Europe/Lisbon', 'Australia/Melbourne']} defaultValue="Asia/Jakarta" />
            <Select label="Week starts" data={['Monday', 'Sunday']} defaultValue="Monday" />
          </Group>
        </Stack>
      </Section>
      <Section title="Who you sell to" hint="Changes which views exist. Both keeps Companies and Individuals side by side.">
        <SegmentedControl value={sellTo} onChange={setSellTo} data={[{ value: 'b2b', label: 'Businesses' }, { value: 'b2c', label: 'Individuals' }, { value: 'both', label: 'Both' }]} />
        <Text size="sm" c="dimmed" mt="sm">
          {sellTo === 'b2b' && 'Accounts are companies with contacts. Pipeline, quotes and orders attach to the company.'}
          {sellTo === 'b2c' && 'Accounts are people. Companies and Partners are hidden, orders attach to the person, and the pipeline is optional.'}
          {sellTo === 'both' && 'Companies and Individuals are both account types. An order belongs to one or the other; the Customers page shows them in separate tabs.'}
        </Text>
      </Section>
      <Section title="What you sell" hint="Tick all that apply. Items in the catalog carry their own kind; this only decides which views and wording show up.">
        <Stack gap={8}>
          <Switch label="Products: goods with stock, delivery and reorder rhythm" defaultChecked />
          <Switch label="Services: work by the hour, day or site, with milestones and hours logged on the order" defaultChecked />
          <Switch label="Retainers and subscriptions: recurring billing with a renewal that opens an inquiry" defaultChecked />
          <Switch label="Projects: scoped engagements with phases, milestone billing, budget hours and change orders (adds the Projects view)" defaultChecked />
        </Stack>
        <Text size="sm" c="dimmed" mt="sm">
          Wording follows: "Quote" becomes "Proposal" on project opportunities, "Delivered" becomes "Completed" on service orders. The pipeline stays the same for all of them.
        </Text>
      </Section>
      <Section title="Defaults">
        <Stack gap={8}>
          <Switch label="Every open opportunity must have a next step (shows amber when missing)" defaultChecked />
          <Switch label="Ask for a lost reason when an opportunity is marked lost" defaultChecked />
          <Switch label="Confirming an order makes the company a customer automatically" defaultChecked />
          <Switch label="Log sent emails and calendar meetings to timelines automatically" defaultChecked />
          <Switch label="Reps can see amounts on opportunities they do not own" />
        </Stack>
      </Section>
    </Stack>
  )
}

function UsersRoles() {
  const [role, setRole] = useState<Role>('Rep')
  return (
    <Stack gap="md">
      <Section
        title="Users"
        hint={`${users.filter((u) => u.status === 'Active').length} active · ${plan.seats - plan.seatsUsed} seat free on the ${plan.name} plan`}
        action={
          <Button size="xs" leftSection={<IconPlus size={14} />} onClick={() => notifications.show({ message: 'Invitation sent. They pick a password from the email.', color: 'spruce' })}>
            Invite user
          </Button>
        }
      >
        <Table.ScrollContainer minWidth={700}>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>User</Table.Th>
                <Table.Th>Role</Table.Th>
                <Table.Th>Team</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Last seen</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {users.map((u) => (
                <Table.Tr key={u.id}>
                  <Table.Td>
                    <Group gap={8} wrap="nowrap">
                      {u.id.startsWith('u') && Number(u.id.slice(1)) <= 4 ? <OwnerAvatar id={u.id} size={26} /> : <ContactAvatar name={u.name} size={26} color="gray" />}
                      <div>
                        <Text size="sm" fw={500}>
                          {u.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {u.email}
                        </Text>
                      </div>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Select size="xs" w={130} data={['Admin', 'Manager', 'Rep', 'Marketer', 'Finance', 'Read only']} defaultValue={u.role} />
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{u.team}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={userStatus[u.status]} variant="light">
                      {u.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" className="whitespace-nowrap">
                      {u.lastSeen ? dateTime(u.lastSeen) : '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Button size="compact-xs" variant="subtle" color="gray">
                      {u.status === 'Invited' ? 'Resend' : 'Deactivate'}
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Section>

      <Section title="Teams" hint="Visibility and quota follow the team." action={<Button size="xs" variant="default" leftSection={<IconPlus size={14} />}>New team</Button>}>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Team</Table.Th>
              <Table.Th>Manager</Table.Th>
              <Table.Th ta="right">Members</Table.Th>
              <Table.Th>Can see</Table.Th>
              <Table.Th ta="right">Quota, quarter</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {teams.map((t) => (
              <Table.Tr key={t.name}>
                <Table.Td>
                  <Text size="sm" fw={500}>
                    {t.name}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{t.manager}</Text>
                </Table.Td>
                <Table.Td ta="right" className="tabular">
                  {t.members}
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {t.visibility}
                  </Text>
                </Table.Td>
                <Table.Td ta="right" className="tabular">
                  {t.quota ? money(t.quota) : '—'}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Section>

      <Section title="What each role can do" hint="Pick a role to read its column. Ownership rules apply on top: Own means records where you are the owner.">
        <SegmentedControl size="xs" mb="md" value={role} onChange={(v) => setRole(v as Role)} data={['Admin', 'Manager', 'Rep', 'Marketer', 'Finance', 'Read only']} />
        <Table>
          <Table.Tbody>
            {permissions.map((p) => (
              <Table.Tr key={p.area}>
                <Table.Td w="45%">
                  <Text size="sm">{p.area}</Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={p.rights[role] === 'None' ? 'gray' : roleColor[role]} variant="light">
                    {p.rights[role]}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Section>
    </Stack>
  )
}

function PipelineSettings() {
  return (
    <Stack gap="md">
      <Section title="Stages" hint="One pipeline for every opportunity. Keep stages about selling; delivery and payment live on the order." action={<Button size="xs" variant="default" leftSection={<IconPlus size={14} />}>Add stage</Button>}>
        <Stack gap={6}>
          {stages.map((s) => (
            <div key={s.id} className="flex items-center gap-3 rounded-md border border-line px-3 py-2">
              <IconGripVertical size={14} className="text-muted" />
              <TextInput size="xs" variant="unstyled" defaultValue={s.name} fw={600} w={140} />
              <Text size="xs" c="dimmed" className="flex-1">
                {s.hint}
              </Text>
              {s.kind === 'open' ? (
                <Tooltip label="Win probability, used for the weighted forecast">
                  <TextInput size="xs" w={70} defaultValue={`${s.probability}%`} className="tabular" />
                </Tooltip>
              ) : (
                <Badge color={s.kind === 'won' ? 'spruce' : 'red'} variant="light">
                  {s.kind === 'won' ? 'Won' : 'Lost'}
                </Badge>
              )}
            </div>
          ))}
          <div className="flex items-center gap-3 rounded-md border border-dashed border-line px-3 py-2">
            <IconGripVertical size={14} className="text-muted opacity-0" />
            <Text size="sm" fw={600} w={140}>
              Lost
            </Text>
            <Text size="xs" c="dimmed" className="flex-1">
              Any stage can go here. A reason is required.
            </Text>
            <Badge color="red" variant="light">
              Lost
            </Badge>
          </div>
        </Stack>
      </Section>
      <Section title="Optional stages" hint="Off by default. Turn one on when the team genuinely needs it; every extra stage is another place for opportunities to sit.">
        <Stack gap={8}>
          <Switch label="Scoping, between Inquiry and Quote sent: for projects that need a discovery visit before pricing" />
          <Switch label="Presented, between Quote sent and Negotiating: demo or presentation done, waiting for a reaction" />
          <Switch label="PO pending, between Negotiating and Order confirmed: verbally agreed, paperwork in progress" />
        </Stack>
      </Section>
      <Section title="Lost reasons" action={<Button size="xs" variant="subtle" leftSection={<IconPlus size={14} />}>Add reason</Button>}>
        <Group gap={6}>
          {lostReasons.map((r) => (
            <Badge key={r} variant="outline" color="gray" styles={{ root: { borderColor: '#e3e8e6', color: '#18212b', fontWeight: 400 } }} rightSection={<IconTrash size={10} className="text-muted" />}>
              {r}
            </Badge>
          ))}
        </Group>
      </Section>
      <Section title="Rules">
        <Stack gap={8}>
          <Switch label="A quote must exist before moving to Quote sent" defaultChecked />
          <Switch label="Moving to Negotiating requires a logged call or meeting" defaultChecked />
          <Switch label="Order confirmed requires a PO number or an accepted quote" defaultChecked />
          <Switch label="Flag opportunities with no activity for 14 days" defaultChecked />
          <Switch label="Lead inbox auto-assigns by round robin inside the owner's team" defaultChecked />
        </Stack>
      </Section>
    </Stack>
  )
}

function Fields() {
  const [object, setObject] = useState('All')
  const rows = customFields.filter((f) => object === 'All' || f.object === object)
  return (
    <Section title="Custom fields" hint="Extra fields on any object. They show on the record, in filters, segments and reports." action={<Button size="xs" leftSection={<IconPlus size={14} />}>New field</Button>}>
      <SegmentedControl size="xs" mb="md" value={object} onChange={setObject} data={['All', 'Company', 'Contact', 'Opportunity', 'Customer']} />
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Field</Table.Th>
            <Table.Th>On</Table.Th>
            <Table.Th>Type</Table.Th>
            <Table.Th>Required</Table.Th>
            <Table.Th>Used in</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((f) => (
            <Table.Tr key={f.object + f.name}>
              <Table.Td>
                <Text size="sm" fw={500}>
                  {f.name}
                </Text>
              </Table.Td>
              <Table.Td>
                <Text size="sm">{f.object}</Text>
              </Table.Td>
              <Table.Td>
                <Text size="sm" c="dimmed">
                  {f.type}
                </Text>
              </Table.Td>
              <Table.Td>{f.required ? <IconCheck size={14} className="text-spruce-600" /> : <Text size="sm" c="dimmed">—</Text>}</Table.Td>
              <Table.Td>
                <Text size="sm" c="dimmed">
                  {f.usedIn}
                </Text>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Section>
  )
}

function Integrations() {
  return (
    <Stack gap="md">
      <Section title="Connected apps" hint="Email, calendar and accounting feed the timelines. Nothing to log twice.">
        <Stack gap={8}>
          {integrations.map((i) => (
            <div key={i.name} className={`flex items-center gap-3 rounded-md border px-3 py-2.5 ${i.status === 'Error' ? 'border-red-200 bg-red-50/40' : 'border-line'}`}>
              <span className={`grid size-8 shrink-0 place-items-center rounded-md ${i.status === 'Connected' ? 'bg-spruce-50 text-spruce-700' : i.status === 'Error' ? 'bg-red-50 text-red-600' : 'bg-paper text-muted'}`}>
                {i.status === 'Error' ? <IconAlertTriangle size={16} /> : <IconPlug size={16} />}
              </span>
              <div className="min-w-0 flex-1">
                <Group gap={6}>
                  <Text size="sm" fw={500}>
                    {i.name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {i.kind}
                  </Text>
                </Group>
                <Text size="xs" c={i.status === 'Error' ? 'red' : 'dimmed'}>
                  {i.detail}
                </Text>
              </div>
              {i.status === 'Connected' && (
                <Badge color="spruce" variant="light">
                  Connected
                </Badge>
              )}
              {i.status === 'Available' && (
                <Button size="xs" variant="default">
                  Connect
                </Button>
              )}
              {i.status === 'Error' && (
                <Button size="xs" variant="default" leftSection={<IconRefresh size={12} />} color="red">
                  Retry
                </Button>
              )}
            </div>
          ))}
        </Stack>
      </Section>
      <Section title="Webhooks" hint="We call your URL when something happens." action={<Button size="xs" variant="default" leftSection={<IconPlus size={14} />}>Add webhook</Button>}>
        <Table>
          <Table.Tbody>
            {[
              ['order.confirmed', 'https://erp.spruce.example/hooks/crm', 'Failing'],
              ['deal.stage_changed', 'https://hooks.slack.com/…/B07', 'OK'],
              ['form.submitted', 'https://hooks.zapier.com/…/x1', 'OK'],
            ].map(([ev, url, st]) => (
              <Table.Tr key={ev}>
                <Table.Td>
                  <Text size="sm" className="tabular">
                    {ev}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed" className="tabular">
                    {url}
                  </Text>
                </Table.Td>
                <Table.Td ta="right">
                  <Badge color={st === 'OK' ? 'spruce' : 'red'} variant="light">
                    {st}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Section>
    </Stack>
  )
}

function ImportExport() {
  return (
    <Stack gap="md">
      <Section title="Import" hint="CSV or Excel. Map columns to fields, choose how to handle duplicates, preview, then run.">
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" className="rounded-lg border border-dashed border-line p-6 text-center hover:border-spruce-500">
            <IconUpload size={22} className="mx-auto mb-2 text-muted" />
            <Text size="sm" fw={500}>
              Drop a file here
            </Text>
            <Text size="xs" c="dimmed">
              Contacts, companies, leads, products or orders
            </Text>
          </button>
          <Stack gap={6} justify="center">
            <Text size="sm" fw={500}>
              How duplicates are handled
            </Text>
            <Select size="xs" data={['Match on email, update existing', 'Match on email, skip existing', 'Match on company domain', 'Create everything']} defaultValue="Match on email, update existing" />
            <Switch size="xs" label="Assign imported records to their row's Owner column" defaultChecked />
            <Switch size="xs" label="Tag everything from this import" defaultChecked />
          </Stack>
        </div>
      </Section>
      <Section title="Past imports" action={<Button size="xs" variant="default">Export everything</Button>}>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>When</Table.Th>
              <Table.Th>File</Table.Th>
              <Table.Th>Into</Table.Th>
              <Table.Th ta="right">Rows</Table.Th>
              <Table.Th ta="right">Created</Table.Th>
              <Table.Th ta="right">Updated</Table.Th>
              <Table.Th ta="right">Skipped</Table.Th>
              <Table.Th>By</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {importHistory.map((h) => (
              <Table.Tr key={h.file}>
                <Table.Td>
                  <Text size="sm" c="dimmed" className="whitespace-nowrap">
                    {longDate(h.at)}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" fw={500} className="tabular">
                    {h.file}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{h.object}</Text>
                </Table.Td>
                <Table.Td ta="right" className="tabular">
                  {h.rows}
                </Table.Td>
                <Table.Td ta="right" className="tabular">
                  {h.created}
                </Table.Td>
                <Table.Td ta="right" className="tabular">
                  {h.updated}
                </Table.Td>
                <Table.Td ta="right">
                  <Text size="sm" className="tabular" c={h.skipped ? 'amber' : 'dimmed'}>
                    {h.skipped}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <OwnerAvatar id={h.by} size={20} />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Section>
    </Stack>
  )
}

function Billing() {
  return (
    <Stack gap="md">
      <Section title={`${plan.name} plan`} hint={`Renews ${longDate(plan.renewsAt)} · ${money(plan.pricePerSeat)} per seat per month, billed yearly`} action={<Button size="xs" variant="default">Change plan</Button>}>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Seats', used: plan.seatsUsed, limit: plan.seats, unit: '' },
            { label: 'Contacts', used: plan.contacts, limit: plan.contactsLimit, unit: '' },
            { label: 'Emails this month', used: plan.emailsMonth, limit: plan.emailsLimit, unit: '' },
          ].map((u) => (
            <div key={u.label}>
              <Group justify="space-between" mb={4}>
                <Text size="sm">{u.label}</Text>
                <Text size="sm" c="dimmed" className="tabular">
                  {u.used.toLocaleString()} / {u.limit.toLocaleString()}
                </Text>
              </Group>
              <Progress value={(u.used / u.limit) * 100} size={6} color={u.used / u.limit > 0.9 ? 'amber' : 'spruce'} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Invoices" action={<Button size="xs" variant="default">Update card</Button>}>
        <Table>
          <Table.Tbody>
            {[
              ['1 Feb 2026', 'Growth · 5 seats · yearly', '$2,940.00', 'Paid'],
              ['1 Feb 2025', 'Starter · 3 seats · yearly', '$1,044.00', 'Paid'],
            ].map(([d, what, amt, st]) => (
              <Table.Tr key={d}>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {d}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{what}</Text>
                </Table.Td>
                <Table.Td ta="right" className="tabular">
                  {amt}
                </Table.Td>
                <Table.Td ta="right">
                  <Badge color="spruce" variant="light">
                    {st}
                  </Badge>
                </Table.Td>
                <Table.Td ta="right">
                  <ActionIcon variant="subtle" color="gray" size="sm" aria-label="Download">
                    <IconUpload size={14} className="rotate-180" />
                  </ActionIcon>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Section>
    </Stack>
  )
}
