import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createAdminClient } from '@/lib/server-db'
import { generateAppeal } from '@/lib/claude'

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = createAdminClient()
  const { data: sub } = await db
    .from('subscriptions')
    .select('status')
    .eq('user_id', user.id)
    .single()
  if (!sub || !['active', 'trialing'].includes(sub.status)) {
    return NextResponse.json({ error: 'No active subscription' }, { status: 403 })
  }

  const { alertId, sellerNotes } = await request.json()
  const { data: alert } = await db
    .from('alerts')
    .select('*, shops(shop_name, user_id)')
    .eq('id', alertId)
    .single()

  if (!alert || (alert.shops as { user_id: string }).user_id !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const appealText = await generateAppeal({
    shopName: (alert.shops as { shop_name: string }).shop_name,
    listingTitle: alert.listing_title,
    alertType: alert.alert_type,
    sellerNotes,
  })

  const { data: saved } = await db
    .from('appeals')
    .insert({ shop_id: alert.shop_id, alert_id: alertId, appeal_text: appealText })
    .select()
    .single()

  return NextResponse.json({ appeal: saved })
}
