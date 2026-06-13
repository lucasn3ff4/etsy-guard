'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

export default function AppealPage({ params }: { params: { alertId: string } }) {
  const [notes, setNotes] = useState('')
  const [appeal, setAppeal] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function generate() {
    setLoading(true)
    setError('')
    const res = await fetch('/api/appeals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alertId: params.alertId, sellerNotes: notes }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Failed to generate appeal.')
    } else {
      setAppeal(data.appeal?.appeal_text ?? '')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/alerts" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to Alerts
        </Link>
        <h1 className="text-2xl font-bold">Generate Appeal Letter</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Context (Optional)</CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            className="w-full border rounded-lg px-4 py-2 text-sm h-28 resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Describe the listing, why it complies with Etsy policies, how long you've been selling, your track record, etc."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          <Button
            onClick={generate}
            disabled={loading}
            className="mt-3 bg-orange-500 hover:bg-orange-600 text-white"
          >
            {loading ? 'Generating…' : 'Generate Appeal Letter'}
          </Button>
        </CardContent>
      </Card>

      {appeal && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Your Appeal Letter</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(appeal)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-sm font-sans text-gray-700 leading-relaxed">
              {appeal}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
