import { createAdminClient } from '@/lib/server-db'
import { getAllListings, getValidToken } from '@/lib/etsy'
import crypto from 'crypto'

type Alert = {
  shop_id: string
  etsy_listing_id: string | null
  listing_title: string | null
  alert_type: string
  previous_state: string | null
  current_state: string | null
  message: string
}

export async function monitorShop(shopDbId: string, etsyShopId: string): Promise<Alert[]> {
  const db = createAdminClient()
  const accessToken = await getValidToken(shopDbId)
  const current = await getAllListings(etsyShopId, accessToken)
  const currentMap = new Map(current.map((l) => [String(l.listing_id), l]))

  const { data: latestSyncRow } = await db
    .from('listing_snapshots')
    .select('sync_id')
    .eq('shop_id', shopDbId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .single()

  const { data: previous } = latestSyncRow
    ? await db
        .from('listing_snapshots')
        .select('etsy_listing_id, title, state')
        .eq('shop_id', shopDbId)
        .eq('sync_id', latestSyncRow.sync_id)
    : { data: [] }

  const previousMap = new Map((previous ?? []).map((l) => [l.etsy_listing_id, l]))

  const alerts: Alert[] = []
  let deactivations = 0

  previousMap.forEach((prev, id) => {
    if (prev.state !== 'active') return
    const curr = currentMap.get(id)
    const newState = curr?.state ?? 'removed'

    if (newState !== 'active') {
      deactivations++
      alerts.push({
        shop_id: shopDbId,
        etsy_listing_id: id,
        listing_title: prev.title,
        alert_type: newState === 'removed' ? 'LISTING_REMOVED' : 'LISTING_DEACTIVATED',
        previous_state: 'active',
        current_state: newState,
        message: `"${prev.title ?? id}" was ${newState === 'removed' ? 'removed from' : 'deactivated in'} your shop. This may indicate a policy flag.`,
      })
    }
  })

  if (deactivations >= 3) {
    alerts.push({
      shop_id: shopDbId,
      etsy_listing_id: null,
      listing_title: null,
      alert_type: 'BULK_REMOVAL',
      previous_state: null,
      current_state: null,
      message: `${deactivations} listings were deactivated at once — this likely signals a policy action.`,
    })
  }

  const prevValues = Array.from(previousMap.values())
  const prevActiveCount = prevValues.filter((l) => l.state === 'active').length
  const currActiveCount = current.filter((l) => l.state === 'active').length
  if (prevActiveCount > 0 && currActiveCount === 0) {
    alerts.push({
      shop_id: shopDbId,
      etsy_listing_id: null,
      listing_title: null,
      alert_type: 'SHOP_SUSPENDED',
      previous_state: null,
      current_state: null,
      message: 'All active listings are now gone. Your shop may be suspended.',
    })
  }

  const syncId = crypto.randomUUID()
  if (current.length > 0) {
    await db.from('listing_snapshots').insert(
      current.map((l) => ({
        shop_id: shopDbId,
        sync_id: syncId,
        etsy_listing_id: String(l.listing_id),
        title: l.title,
        state: l.state,
      }))
    )
  }

  await db
    .from('shops')
    .update({
      active_listing_count: currActiveCount,
      last_synced_at: new Date().toISOString(),
    })
    .eq('id', shopDbId)

  if (alerts.length > 0) {
    await db.from('alerts').insert(alerts)
  }

  return alerts
}
