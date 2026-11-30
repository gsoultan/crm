import { useState } from 'react'
import { Badge, Button, Group, Paper, Progress, SegmentedControl, Select, Stack, Switch, Table, Tabs, Text, TextInput, Textarea, Title, Tooltip, type MantineColor } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconArrowLeft, IconPlus, IconSend, IconClock, IconTestPipe, IconMail } from '@tabler/icons-react'
import { emailCampaigns, emailTemplates, type EmailCampaign } from '../data/mock2'
import { segments } from '../data/mock'
import { OwnerAvatar, PageHeader, Stat, dateTime } from '../components/ui'

const statusColor: Record<EmailCampaign['status'], MantineColor> = { Draft: 'gray', Scheduled: 'blue', Sending: 'amber', Sent: 'spruce' }
const rate = (a: number, b: number) => (b ? `${Math.round((a / b) * 1000) / 10}%` : '—')

export default function Emails() {
  const [editing, setEditing] = useState<EmailCampaign | null>(null)
  const [tab, setTab] = useState<string | null>('all')
  if (editing) return <EmailEditor campaign={editing} onBack={() => setEditing(null)} />
  const sent = emailCampaigns.filter((c) => c.status === 'Sent')
  const delivered = sent.reduce((s, c) => s + c.delivered, 0)
  const opened = sent.reduce((s, c) => s + c.opened, 0)
  const clicked = sent.reduce((s, c) => s + c.clicked, 0)
  const rows = emailCampaigns.filter((c) => tab === 'all' || c.status.toLowerCase() === tab)

  return (
    <>
      <PageHeader
        title="Email campaigns"
        subtitle="One email to a segment. Replies land in the sender's inbox and on the contact timeline, so sales sees them."
        actions={
          <Button leftSection={<IconPlus size={16} />} onClick={() => setEditing({ ...emailCampaigns[4], id: 'new', name: '', subjectA: '', subjectB: undefined, segment: '', status: 'Draft', recipients: 0 })}>
            New campaign
          </Button>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Sent, 30 days" value={delivered.toLocaleString()} hint={`${sent.length} campaigns`} />
        <Stat label="Open rate" value={rate(opened, delivered)} hint="Industry median 38%" tone="good" />
        <Stat label="Click rate" value={rate(clicked, delivered)} hint="Of delivered" tone="good" />
        <Stat label="Replies" value={String(sent.reduce((s, c) => s + c.replied, 0))} hint="Logged on contact timelines" tone="good" />
      </div>

      <Paper>
        <Tabs value={tab} onChange={setTab}>
          <Tabs.List px="sm" pt={4}>
            <Tabs.Tab value="all">All · {emailCampaigns.length}</Tabs.Tab>
            <Tabs.Tab value="scheduled">Scheduled · {emailCampaigns.filter((c) => c.status === 'Scheduled').length}</Tabs.Tab>
            <Tabs.Tab value="sent">Sent · {sent.length}</Tabs.Tab>
            <Tabs.Tab value="draft">Drafts · {emailCampaigns.filter((c) => c.status === 'Draft').length}</Tabs.Tab>
          </Tabs.List>
        </Tabs>
        <Table.ScrollContainer minWidth={980}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Campaign</Table.Th>
                <Table.Th>Audience</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Send</Table.Th>
                <Table.Th ta="right">Recipients</Table.Th>
                <Table.Th w={160}>Opened · clicked</Table.Th>
                <Table.Th ta="right">Replies</Table.Th>
                <Table.Th ta="right">Unsub</Table.Th>
                <Table.Th>Owner</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((c) => (
                <Table.Tr key={c.id} className="cursor-pointer" onClick={() => setEditing(c)}>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {c.name}
                    </Text>
                    <Text size="xs" c="dimmed" lineClamp={1}>
                      {c.subjectA || 'No subject yet'}
                      {c.subjectB ? ' · A/B' : ''}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {c.segment || '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={statusColor[c.status]} variant="light">
                      {c.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" className="whitespace-nowrap">
                      {c.sendAt ? dateTime(c.sendAt) : '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {c.recipients.toLocaleString()}
                  </Table.Td>
                  <Table.Td>
                    {c.status === 'Sent' ? (
                      <Tooltip label={`${rate(c.opened, c.delivered)} opened · ${rate(c.clicked, c.delivered)} clicked · ${c.bounced} bounced`}>
                        <div>
                          <Progress.Root size={8}>
                            <Progress.Section value={(c.clicked / c.delivered) * 100} color="spruce" />
                            <Progress.Section value={((c.opened - c.clicked) / c.delivered) * 100} color="spruce.3" />
                          </Progress.Root>
                          <Text size="xs" c="dimmed" mt={2} className="tabular">
                            {rate(c.opened, c.delivered)} · {rate(c.clicked, c.delivered)}
                          </Text>
                        </div>
                      </Tooltip>
                    ) : (
                      <Text size="xs" c="dimmed">
                        —
                      </Text>
                    )}
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {c.status === 'Sent' ? c.replied : '—'}
                  </Table.Td>
                  <Table.Td ta="right" className="tabular">
                    {c.status === 'Sent' ? c.unsubscribed : '—'}
                  </Table.Td>
                  <Table.Td>
                    <OwnerAvatar id={c.ownerId} size={22} />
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

function EmailEditor({ campaign, onBack }: { campaign: EmailCampaign; onBack: () => void }) {
  const [name, setName] = useState(campaign.name)
  const [subjectA, setSubjectA] = useState(campaign.subjectA)
  const [ab, setAb] = useState(!!campaign.subjectB)
  const [subjectB, setSubjectB] = useState(campaign.subjectB ?? '')
  const [segment, setSegment] = useState<string | null>(campaign.segment || null)
  const [when, setWhen] = useState(campaign.status === 'Scheduled' ? 'later' : 'now')
  const count = segments.find((s) => s.name === segment)?.count ?? campaign.recipients
  const sent = campaign.status === 'Sent'

  return (
    <>
      <Button variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />} onClick={onBack} mb="sm" px={4}>
        All campaigns
      </Button>
      <PageHeader
        title={campaign.id === 'new' ? 'New email campaign' : campaign.name}
        subtitle={sent ? `Sent ${dateTime(campaign.sendAt)} to ${campaign.recipients.toLocaleString()} · ${rate(campaign.opened, campaign.delivered)} opened · ${rate(campaign.clicked, campaign.delivered)} clicked · ${campaign.replied} replies` : 'Who gets it, what it says, when it goes.'}
        actions={
          sent ? (
            <Button variant="default">Duplicate</Button>
          ) : (
            <>
              <Button variant="default" leftSection={<IconTestPipe size={16} />} onClick={() => notifications.show({ message: 'Test sent to gembit@spruce.example', color: 'spruce' })}>
                Send test
              </Button>
              <Button
                leftSection={when === 'now' ? <IconSend size={16} /> : <IconClock size={16} />}
                disabled={!segment || !subjectA}
                onClick={() => {
                  onBack()
                  notifications.show({ title: when === 'now' ? 'Sending' : 'Scheduled', message: `${name || 'Untitled'} to ${count.toLocaleString()} contacts${ab ? ' · A/B subject, winner after 2 hours' : ''}`, color: 'spruce' })
                }}
              >
                {when === 'now' ? 'Send now' : 'Schedule'}
              </Button>
            </>
          )
        }
      />

      {sent ? (
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Delivered" value={campaign.delivered.toLocaleString()} hint={`${campaign.bounced} bounced`} />
          <Stat label="Opened" value={rate(campaign.opened, campaign.delivered)} hint={`${campaign.opened.toLocaleString()} contacts`} tone="good" />
          <Stat label="Clicked" value={rate(campaign.clicked, campaign.delivered)} hint={`${campaign.clicked} contacts`} tone="good" />
          <Stat label="Replied" value={String(campaign.replied)} hint="On the contact timelines" tone="good" />
          <Stat label="Unsubscribed" value={String(campaign.unsubscribed)} hint={rate(campaign.unsubscribed, campaign.delivered)} tone={campaign.unsubscribed > 10 ? 'warn' : undefined} />
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Stack gap="md">
          <Paper p="lg">
            <Title order={3} mb="sm">
              Message
            </Title>
            <Stack gap="sm">
              <TextInput label="Campaign name" value={name} onChange={(e) => setName(e.currentTarget.value)} placeholder="Internal name" disabled={sent} />
              <Group grow>
                <Select label="Template" data={emailTemplates} defaultValue={campaign.template} disabled={sent} />
                <Select label="From" data={['Maya Rahmani <maya@spruce.example>', 'The owner of each contact', 'Spruce <hello@spruce.example>']} defaultValue="The owner of each contact" disabled={sent} description="Replies go to this inbox and the contact timeline" />
              </Group>
              <TextInput label={ab ? 'Subject A' : 'Subject'} value={subjectA} onChange={(e) => setSubjectA(e.currentTarget.value)} placeholder="Short and specific" disabled={sent} />
              {ab && <TextInput label="Subject B" value={subjectB} onChange={(e) => setSubjectB(e.currentTarget.value)} placeholder="A different angle" disabled={sent} description="Half the list gets each. After 2 hours the better opener goes to the rest." />}
              {!sent && <Switch size="xs" label="Test two subject lines" checked={ab} onChange={(e) => setAb(e.currentTarget.checked)} />}
              <Textarea
                label="Body"
                autosize
                minRows={8}
                disabled={sent}
                defaultValue={`Hi {{first_name}},\n\nThree things your team asked for are live this month:\n\n• Driver app for field staff\n• Quotes in half the clicks\n• Reorder in one tap from the customer page\n\n{{owner_name}} can walk you through them. Reply to this email and we will set it up.\n\n{{owner_signature}}`}
              />
              <Text size="xs" c="dimmed">
                Merge fields: first_name, company, owner_name, owner_signature, last_order_date, unsubscribe_link (added automatically).
              </Text>
            </Stack>
          </Paper>
        </Stack>

        <Stack gap="md">
          <Paper p="lg">
            <Title order={4} mb="sm">
              Audience
            </Title>
            <Select data={segments.map((s) => s.name)} value={segment} onChange={setSegment} placeholder="Pick a segment" searchable disabled={sent} />
            <Group justify="space-between" mt="sm">
              <Text size="sm" c="dimmed">
                Will receive
              </Text>
              <Text size="sm" fw={600} className="tabular">
                {count.toLocaleString()}
              </Text>
            </Group>
            <Group justify="space-between" mt={4}>
              <Text size="xs" c="dimmed">
                Excluded automatically
              </Text>
              <Text size="xs" c="dimmed" className="tabular">
                Do not email · bounced · no consent
              </Text>
            </Group>
          </Paper>
          <Paper p="lg">
            <Title order={4} mb="sm">
              Timing
            </Title>
            <SegmentedControl fullWidth size="xs" value={when} onChange={setWhen} data={[{ value: 'now', label: 'Send now' }, { value: 'later', label: 'Schedule' }]} disabled={sent} />
            {when === 'later' && (
              <Group grow mt="sm">
                <TextInput label="Date" defaultValue="12 Nov 2026" disabled={sent} />
                <TextInput label="Time" defaultValue="09:00" disabled={sent} />
              </Group>
            )}
            <Switch size="xs" mt="sm" label="Send in each contact's local time zone" defaultChecked disabled={sent} />
          </Paper>
          <Paper p="lg" className="bg-paper/60">
            <Group gap="xs" mb={4}>
              <IconMail size={16} className="text-muted" />
              <Title order={4}>Back to sales</Title>
            </Group>
            <Text size="sm" c="dimmed">
              Opens and clicks raise the contact's engagement score. A reply becomes an email activity on the contact and, if there is one, the open opportunity, and shows up in the owner's Today list.
            </Text>
          </Paper>
        </Stack>
      </div>
    </>
  )
}
