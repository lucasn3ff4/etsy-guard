import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/server-db'
import { monitorShop } from '@/lib/monitor'
import { sendAlertEmail } from '@/lib/email'

export const maxDuration = 300

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')?.replace('Bearer ', '')
  if (auth !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = createAdminClient()
  const { data: activeUserIds } = await db
    .from('subscriptions')
    .select('user_id')
    .in('status', ['active', 'trialing'])

  if (!activeUserIds?.length) return NextResponse.json({ ok: true, results: [] })

  const { data: shops } = await db
    .from('shops')
    .select('id, etsy_shop_id, shop_name, user_id')
    .in(
      'user_id',
      activeUserIds.map((s) => s.user_id)
    )

  const results = []
  for (const shop of shops ?? []) {
    try {
      const alerts = await monitorShop(shop.id, shop.etsy_shop_id)
      if (alerts.length > 0) {
        const { data: userData } = await db.auth.admin.getUserById(shop.user_id)
        if (userData.user?.email) {
          await sendAlertEmail(userData.user.email, shop.shop_name, alerts)
        }
      }
      results.push({ shop: shop.shop_name, alerts: alerts.length })
    } catch (err) {
      results.push({ shop: shop.shop_name, alerts: 0, error: String(err) })
    }
  }

  return NextResponse.json({ ok: true, results, ran_at: new Date().toISOString() })
}
