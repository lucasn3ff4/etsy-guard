import { createServerSupabaseClient, createAdminClient } from '@/lib/server-db'
import { AlertFeed } from '@/components/dashboard/AlertFeed'
import { redirect } from 'next/navigation'

export default async function AlertsPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const db = createAdminClient()
  const { data: shop } = await db
    .from('shops')
    .select('id')
    .eq('user_id', user.id)
    .single()
  if (!shop) redirect('/connect')

  const { data: alerts } = await db
    .from('alerts')
    .select('*')
    .eq('shop_id', shop.id)
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">All Alerts</h1>
      <AlertFeed alerts={alerts ?? []} />
    </div>
  )
}
