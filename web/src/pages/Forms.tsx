import { useState } from 'react'
import { ActionIcon, Badge, Button, Code, Group, Paper, Select, Stack, Switch, Table, Tabs, Text, TextInput, Textarea, Title, Tooltip, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconArrowLeft, IconCode, IconExternalLink, IconGripVertical, IconPlus, IconTrash, IconEye, IconForms } from '@tabler/icons-react'
import { forms, submissions, type FormField, type WebForm } from '../data/mock2'
import { PageHeader, Stat, dateTime, longDate } from '../components/ui'

const statusColor: Record<WebForm['status'], MantineColor> = { Live: 'spruce', Draft: 'gray', Paused: 'amber' }
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : '—')

export default function Forms() {
  const [editing, setEditing] = useState<WebForm | null>(null)
  if (editing) return <FormEditor form={editing} onBack={() => setEditing(null)} />
  const live = forms.filter((f) => f.status === 'Live')
  const views = live.reduce((s, f) => s + f.views30d, 0)
  const subs = live.reduce((s, f) => s + f.submissions30d, 0)

  return (
    <>
      <PageHeader
        title="Forms"
        subtitle="Where leads come in from the website. Each submission creates or updates a contact, keeps the UTM source, and can start a journey."
        actions={
          <Button leftSection={<IconPlus size={16} />} onClick={() => setEditing({ ...forms[3], id: 'new', name: '', status: 'Draft', url: '', fields: forms[3].fields.slice(0, 2), views30d: 0, submissions30d: 0 })}>
            New form
          </Button>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat label="Submissions, 30 days" value={subs.toLocaleString()} hint={`${live.length} live forms`} tone="good" />
        <Stat label="Conversion" value={pct(subs, views)} hint={`${views.toLocaleString()} views`} />
        <Stat label="Became leads" value="312" hint="139 already known contacts, updated instead" />
      </div>

      <Paper mb="md">
        <Table.ScrollContainer minWidth={860}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Form</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>Where</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Views 30d</Table.Th>
                <Table.Th ta="right">Submissions</Table.Th>
                <Table.Th ta="right">Conversion</Table.Th>
                <Table.Th>Creates</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {forms.map((f) => (
                <Table.Tr key={f.id} className="cursor-pointer" onClick={() => setEditing(f)}>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {f.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {f.fields.length} fields · updated {longDate(f.updatedAt)}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{f.kind}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" className="tabular">
                      {f.url || '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={statusColor[f.status]} variant="light">
                      {f.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {f.views30d.toLocaleString()}
                  </Table.Td>
                  <Table.Td ta="right">
                    <Text size="sm" fw={500} className="tabular">
                      {f.submissions30d}
                    </Text>
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {pct(f.submissions30d, f.views30d)}
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {f.onSubmit.create} · {f.onSubmit.owner}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>

      <Paper>
        <Group justify="space-between" px="md" pt="md" pb="xs">
          <Title order={3}>Recent submissions</Title>
          <Text size="xs" c="dimmed">
            What each one became
          </Text>
        </Group>
        <Table.ScrollContainer minWidth={860}>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>When</Table.Th>
                <Table.Th>Form</Table.Th>
                <Table.Th>Who</Table.Th>
                <Table.Th>Source</Table.Th>
                <Table.Th>Result</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {submissions.map((s) => (
                <Table.Tr key={s.id}>
                  <Table.Td>
                    <Text size="sm" c="dimmed" className="whitespace-nowrap">
                      {dateTime(s.at)}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{forms.find((f) => f.id === s.formId)?.name}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {s.name || s.email}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {s.company ? `${s.company} · ` : ''}
                      {s.email}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" className="tabular">
                      {s.source}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge variant="light" color={s.became.startsWith('Lead') ? 'spruce' : s.became.startsWith('Existing') ? 'indigo' : 'gray'}>
                      {s.became}
                    </Badge>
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

const fieldTypes = ['text', 'email', 'phone', 'select', 'textarea', 'checkbox', 'hidden']
const targets = ['contact.email', 'contact.name', 'contact.phone', 'contact.consent', 'company.name', 'company.size', 'company.industry', 'lead.notes', 'lead.source', 'partner.kind', 'custom field…']

function FormEditor({ form, onBack }: { form: WebForm; onBack: () => void }) {
  const [tab, setTab] = useState<string | null>('fields')
  const [name, setName] = useState(form.name)
  const [fields, setFields] = useState<FormField[]>(form.fields)
  const [onSubmit, setOnSubmit] = useState(form.onSubmit)
  const update = (i: number, patch: Partial<FormField>) => setFields((fs) => fs.map((f, j) => (j === i ? { ...f, ...patch } : f)))

  return (
    <>
      <Button variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />} onClick={onBack} mb="sm" px={4}>
        All forms
      </Button>
      <PageHeader
        title={form.id === 'new' ? 'New form' : form.name}
        subtitle={form.id === 'new' ? 'Pick the fields, say what happens when someone submits, then embed it.' : `${form.kind} · ${form.url} · ${form.submissions30d} submissions in 30 days`}
        actions={
          <>
            <Button variant="default" leftSection={<IconEye size={16} />}>
              Preview
            </Button>
            <Button variant="default" leftSection={<IconCode size={16} />} onClick={() => setTab('embed')}>
              Embed code
            </Button>
            <Button
              onClick={() => {
                onBack()
                notifications.show({ title: 'Form saved', message: `${name || 'Untitled form'} · ${fields.length} fields`, color: 'spruce' })
              }}
            >
              {form.status === 'Live' ? 'Save changes' : 'Save and publish'}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <Paper p="lg">
          <Tabs value={tab} onChange={setTab}>
            <Tabs.List mb="md">
              <Tabs.Tab value="fields">Fields</Tabs.Tab>
              <Tabs.Tab value="after">After submit</Tabs.Tab>
              <Tabs.Tab value="embed">Embed</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="fields">
              <Stack gap="sm">
                <Group grow>
                  <TextInput label="Form name" value={name} onChange={(e) => setName(e.currentTarget.value)} placeholder="Request a quote" />
                  <Select label="Type" data={['Embedded', 'Landing page', 'Popup']} defaultValue={form.kind} />
                </Group>
                <Text size="sm" fw={600} mt="xs">
                  Fields
                </Text>
                <Text size="xs" c="dimmed" mt={-8}>
                  Each field maps to a CRM field, so a submission lands as a proper record and not a blob of text.
                </Text>
                {fields.map((f, i) => (
                  <div key={f.id} className="flex items-center gap-2 rounded-md border border-line bg-paper/60 px-2 py-1.5">
                    <IconGripVertical size={14} className="shrink-0 text-muted" />
                    <TextInput size="xs" value={f.label} onChange={(e) => update(i, { label: e.currentTarget.value })} className="flex-1" />
                    <Select size="xs" w={110} data={fieldTypes} value={f.type} onChange={(v) => update(i, { type: (v as FormField['type']) ?? f.type })} />
                    <Text size="xs" c="dimmed">
                      →
                    </Text>
                    <Select size="xs" w={170} data={targets} value={f.maps} onChange={(v) => update(i, { maps: v ?? f.maps })} />
                    <Tooltip label="Required">
                      <Switch size="xs" checked={f.required} onChange={(e) => update(i, { required: e.currentTarget.checked })} />
                    </Tooltip>
                    <ActionIcon variant="subtle" color="gray" aria-label="Remove field" onClick={() => setFields((fs) => fs.filter((_, j) => j !== i))}>
                      <IconTrash size={14} />
                    </ActionIcon>
                  </div>
                ))}
                <Group>
                  <Button variant="subtle" size="xs" leftSection={<IconPlus size={14} />} onClick={() => setFields((fs) => [...fs, { id: `ff${Date.now()}`, label: 'New field', type: 'text', required: false, maps: 'lead.notes' }])}>
                    Add field
                  </Button>
                  <Button variant="subtle" size="xs" color="gray" onClick={() => setFields((fs) => [...fs, { id: `ff${Date.now()}`, label: 'utm_source, utm_medium, utm_campaign', type: 'hidden', required: false, maps: 'lead.source' }])}>
                    Add UTM capture
                  </Button>
                </Group>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="after">
              <Stack gap="sm">
                <Group grow>
                  <Select label="Create a" data={['Lead', 'Contact']} value={onSubmit.create} onChange={(v) => setOnSubmit({ ...onSubmit, create: (v as 'Lead' | 'Contact') ?? onSubmit.create })} description={onSubmit.create === 'Lead' ? 'Goes to the Leads inbox for qualification' : 'Straight into Contacts, no sales follow-up'} />
                  <Select label="Assign to" data={['Round robin · Sales', 'Territory rule', 'Marketing', 'Gembit S.', 'Maya Rahmani', 'Dion Pratama', 'Lena Fischer']} value={onSubmit.owner} onChange={(v) => setOnSubmit({ ...onSubmit, owner: v ?? onSubmit.owner })} />
                </Group>
                <Group grow>
                  <Select label="Add to segment" data={['Website leads', 'Newsletter', 'Webinar · Logistics Dec', 'None']} value={onSubmit.segment ?? 'None'} onChange={(v) => setOnSubmit({ ...onSubmit, segment: v === 'None' ? undefined : v ?? undefined })} />
                  <TextInput label="Tag" value={onSubmit.tag ?? ''} onChange={(e) => setOnSubmit({ ...onSubmit, tag: e.currentTarget.value })} placeholder="pricing-page" />
                </Group>
                <Switch label="Match on email: update the existing contact instead of creating a duplicate" defaultChecked />
                <Switch label="Double opt-in: send a confirmation email before marketing consent is recorded" checked={onSubmit.doubleOptIn} onChange={(e) => setOnSubmit({ ...onSubmit, doubleOptIn: e.currentTarget.checked })} />
                <Switch label="Notify the owner the moment it lands" checked={onSubmit.notify} onChange={(e) => setOnSubmit({ ...onSubmit, notify: e.currentTarget.checked })} />
                <Select label="Start a journey" data={['New website lead follow-up', 'Webinar no-show nurture', 'None']} defaultValue={onSubmit.create === 'Lead' ? 'New website lead follow-up' : 'None'} />
                <Textarea label="Thank-you message" value={onSubmit.thankYou} onChange={(e) => setOnSubmit({ ...onSubmit, thankYou: e.currentTarget.value })} autosize minRows={2} />
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="embed">
              <Stack gap="sm">
                <Text size="sm">Paste this where the form should appear. Styling follows your site; UTM parameters on the page URL are captured automatically.</Text>
                <Code block>{`<script src="https://forms.spruce.example/embed.js" data-form="${form.id === 'new' ? 'new-form' : form.id}" async></script>\n<div id="spruce-form-${form.id === 'new' ? 'new-form' : form.id}"></div>`}</Code>
                <Group>
                  <Button variant="default" size="xs" onClick={() => notifications.show({ message: 'Copied', color: 'spruce' })}>
                    Copy
                  </Button>
                  <Button variant="subtle" size="xs" rightSection={<IconExternalLink size={12} />}>
                    Hosted page link
                  </Button>
                </Group>
                <Text size="xs" c="dimmed">
                  For WordPress, Webflow and Framer there is a plugin. For anything else, a POST to the form endpoint works too.
                </Text>
              </Stack>
            </Tabs.Panel>
          </Tabs>
        </Paper>

        <div className="flex flex-col gap-4">
          <Paper p="lg">
            <Group gap="xs" mb="sm">
              <IconForms size={16} className="text-muted" />
              <Title order={4}>Preview</Title>
            </Group>
            <div className="rounded-lg border border-line bg-white p-4 shadow-sm">
              <Text fw={600} mb={2}>
                {name || 'Form title'}
              </Text>
              <Text size="xs" c="dimmed" mb="sm">
                Tell us what you need and we will come back with a quote.
              </Text>
              <Stack gap={8}>
                {fields
                  .filter((f) => f.type !== 'hidden')
                  .map((f) =>
                    f.type === 'checkbox' ? (
                      <Switch key={f.id} size="xs" label={f.label} />
                    ) : f.type === 'textarea' ? (
                      <Textarea key={f.id} size="xs" label={f.label} withAsterisk={f.required} minRows={2} />
                    ) : f.type === 'select' ? (
                      <Select key={f.id} size="xs" label={f.label} withAsterisk={f.required} data={['1–10', '11–50', '51–200', '200+']} />
                    ) : (
                      <TextInput key={f.id} size="xs" label={f.label} withAsterisk={f.required} />
                    ),
                  )}
                <Button size="xs" fullWidth mt={4}>
                  Send
                </Button>
              </Stack>
            </div>
          </Paper>
          <Paper p="lg" className="bg-paper/60">
            <Title order={4} mb={4}>
              What a submission becomes
            </Title>
            <Text size="sm" c="dimmed">
              {onSubmit.create === 'Lead' ? 'A lead in the inbox, assigned by ' + onSubmit.owner.toLowerCase() : 'A contact owned by ' + onSubmit.owner}
              {onSubmit.segment ? `, in segment "${onSubmit.segment}"` : ''}
              {onSubmit.tag ? `, tagged ${onSubmit.tag}` : ''}. Source and campaign come from the UTM fields, so campaign ROI can count it.
            </Text>
          </Paper>
        </div>
      </div>
    </>
  )
}
