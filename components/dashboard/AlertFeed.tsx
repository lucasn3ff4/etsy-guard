import Link from 'next/link'

type Alert = {
  id: string
  alert_type: string
  listing_title: string | null
  message: string
  is_read: boolean
  created_at: string
}

const colors: Record<string, string> = {
  LISTING_DEACTIVATED: 'bg-yellow-50 border-yellow-200',
  LISTING_REMOVED: 'bg-red-50 border-red-200',
  BULK_REMOVAL: 'bg-red-50 border-red-200',
  SHOP_SUSPENDED: 'bg-red-50 border-red-200',
}

const badges: Record<string, string> = {
  LISTING_DEACTIVATED: 'bg-yellow-100 text-yellow-800',
  LISTING_REMOVED: 'bg-red-100 text-red-800',
  BULK_REMOVAL: 'bg-red-100 text-red-800',
  SHOP_SUSPENDED: 'bg-red-100 text-red-800',
}

export function AlertFeed({ alerts }: { alerts: Alert[] }) {
  if (!alerts.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-4xl mb-2">✅</p>
        <p>No alerts — your shop looks healthy.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {alerts.map((a) => (
        <div
          key={a.id}
          className={`p-4 rounded-lg border ${colors[a.alert_type] ?? 'bg-white border-gray-200'}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <span
                className={`inline-block px-2 py-0.5 rounded text-xs font-medium mb-1 ${badges[a.alert_type] ?? 'bg-gray-100 text-gray-700'}`}
              >
                {a.alert_type.replace(/_/g, ' ')}
              </span>
              <p className="text-sm text-gray-700">{a.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(a.created_at).toLocaleString()}
              </p>
            </div>
            <Link
              href={`/appeals/${a.id}`}
              className="text-xs text-orange-600 hover:underline whitespace-nowrap shrink-0"
            >
              Generate Appeal →
            </Link>
          </div>
        </div>
      ))}
    </div>
  )
}
