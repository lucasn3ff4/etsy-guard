import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type Props = {
  shopName: string
  activeListings: number
  alertsToday: number
  lastSynced: string | null
}

export function ShopHealthCard({ shopName, activeListings, alertsToday, lastSynced }: Props) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-medium">{shopName}</CardTitle>
        <Badge
          className={
            alertsToday > 0
              ? 'bg-red-100 text-red-700 border-red-200'
              : 'bg-green-100 text-green-700 border-green-200'
          }
        >
          {alertsToday > 0 ? `${alertsToday} Alert${alertsToday > 1 ? 's' : ''}` : 'Healthy'}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-2xl font-bold">{activeListings}</p>
            <p className="text-xs text-gray-500">Active listings</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-orange-500">{alertsToday}</p>
            <p className="text-xs text-gray-500">Alerts today</p>
          </div>
        </div>
        {lastSynced && (
          <p className="text-xs text-gray-400 mt-3">
            Last checked: {new Date(lastSynced).toLocaleString()}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
