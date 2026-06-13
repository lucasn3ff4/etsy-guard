import { createServerSupabaseClient, createAdminClient } from '@/lib/server-db'
import { ShopHealthCard } from '@/components/dashboard/ShopHealthCard'
import { AlertFeed } from '@/components/dashboard/AlertFeed'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const db = createAdminClient()

  const { data: sub } = await db
    .from('subscriptions')
    .select('status')
    .eq('user_id', user.id)
    .single()
  if (!sub || !['active', 'trialing'].includes(sub.status))
    redirect('/api/stripe/checkout?plan=basic')

  const { data: shop } = await db.from('shops').select('*').eq('user_id', user.id).single()
  if (!shop) redirect('/connect')

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const { data: alerts } = await db
    .from('alerts')
    .select('*')
    .eq('shop_id', shop.id)
    .gte('created_at', today.toISOString())
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Your shop is monitored every hour.</p>
      </div>
      <ShopHealthCard
        shopName={shop.shop_name}
        activeListings={shop.active_listing_count ?? 0}
        alertsToday={alerts?.length ?? 0}
        lastSynced={shop.last_synced_at}
      />
      <div>
        <h2 className="text-lg font-semibold mb-3">Today&apos;s Alerts</h2>
        <AlertFeed alerts={alerts ?? []} />
      </div>
    </div>
  )
}
