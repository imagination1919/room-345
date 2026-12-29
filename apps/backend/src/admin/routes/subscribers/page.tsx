import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Envelope } from "@medusajs/icons"
import { Button, Container, Heading, Table, Text, toast } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Subscriber = {
  id: string
  email: string
  created_at: string
}

const downloadCsv = (subscribers: Subscriber[]) => {
  // Prefix formula characters so a spreadsheet never runs a submitted address.
  const cell = (value: string) =>
    `"${value.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`
  const rows = subscribers.map(
    (s) => `${cell(s.email)},${cell(s.created_at)}`
  )
  const url = URL.createObjectURL(
    new Blob([["email,signed_up_at", ...rows].join("\n")], {
      type: "text/csv",
    })
  )
  const link = document.createElement("a")
  link.href = url
  link.download = "email-subscribers.csv"
  link.click()
  URL.revokeObjectURL(url)
}

const SubscribersPage = () => {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch("/admin/subscribers", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setSubscribers(data.subscribers ?? []))
      .catch(() => toast.error("Could not load subscribers"))
      .finally(() => setIsLoading(false))
  }, [])

  const handleRemove = async (id: string) => {
    const res = await fetch(`/admin/subscribers/${id}`, {
      method: "DELETE",
      credentials: "include",
    })
    if (!res.ok) {
      toast.error("Could not remove this address")
      return
    }
    setSubscribers((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <Container className="p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">Email subscribers</Heading>
          <Text className="text-ui-fg-subtle">
            Signups from the storefront homepage.
          </Text>
        </div>
        <Button
          size="small"
          variant="secondary"
          disabled={!subscribers.length}
          onClick={() => downloadCsv(subscribers)}
        >
          Export CSV
        </Button>
      </div>
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Email</Table.HeaderCell>
            <Table.HeaderCell>Signed up</Table.HeaderCell>
            <Table.HeaderCell>Actions</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {subscribers.map((s) => (
            <Table.Row key={s.id}>
              <Table.Cell>{s.email}</Table.Cell>
              <Table.Cell>{new Date(s.created_at).toLocaleString()}</Table.Cell>
              <Table.Cell>
                <Button
                  size="small"
                  variant="secondary"
                  onClick={() => handleRemove(s.id)}
                >
                  Remove
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      {!isLoading && subscribers.length === 0 && (
        <div className="px-6 py-8">
          <Text className="text-ui-fg-subtle">No signups yet.</Text>
        </div>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Email Subscribers",
  icon: Envelope,
})

export default SubscribersPage
