import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createAdminClient } from '@/lib/server-db'
import { exchangeCode, getMyShop, getAllListings } from '@/lib/etsy'
import { cookies } from 'next/headers'
import crypto from 'crypto'

export async function GET(request: NextRequest) {
  const cookieStore = await cookies()
  const verifier = cookieStore.get('etsy_verifier')?.value
  const storedState = cookieStore.get('etsy_state')?.value
  const { searchParams } = request.nextUrl
  const code = searchParams.get('code')
  const state = searchParams.get('state')

  if (!code || !verifier || state !== storedState) {
    return NextResponse.redirect(new URL('/connect?error=oauth_failed', request.url))
  }

  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', request.url))

  const tokens = await exchangeCode(code, verifier)
  const shop = await getMyShop(tokens.access_token)
  if (!shop) return NextResponse.redirect(new URL('/connect?error=no_shop', request.url))

  const db = createAdminClient()
  const { data: shopRecord } = await db
    .from('shops')
    .upsert(
      {
        user_id: user.id,
        etsy_shop_id: String(shop.shop_id),
        shop_name: shop.shop_name,
        etsy_access_token: tokens.access_token,
        etsy_refresh_token: tokens.refresh_token,
        token_expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
        last_synced_at: new Date().toISOString(),
      },
      { onConflict: 'etsy_shop_id' }
    )
    .select()
    .single()

  if (shopRecord) {
    const syncId = crypto.randomUUID()
    const listings = await getAllListings(String(shop.shop_id), tokens.access_token)
    const activeCount = listings.filter((l) => l.state === 'active').length
    if (listings.length > 0) {
      await db.from('listing_snapshots').insert(
        listings.map((l) => ({
          shop_id: shopRecord.id,
          sync_id: syncId,
          etsy_listing_id: String(l.listing_id),
          title: l.title,
          state: l.state,
        }))
      )
      await db
        .from('shops')
        .update({ active_listing_count: activeCount })
        .eq('id', shopRecord.id)
    }
  }

  cookieStore.delete('etsy_verifier')
  cookieStore.delete('etsy_state')
  return NextResponse.redirect(new URL('/dashboard', request.url))
}
