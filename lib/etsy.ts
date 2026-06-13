import crypto from 'crypto'
import { createAdminClient } from '@/lib/server-db'

const BASE = 'https://api.etsy.com/v3'

export function generatePKCE() {
  const verifier = crypto.randomBytes(32).toString('base64url')
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url')
  return { verifier, challenge }
}

export function buildAuthUrl(state: string, challenge: string) {
  const params = new URLSearchParams({
    response_type: 'code',
    redirect_uri: process.env.ETSY_REDIRECT_URI!,
    scope: 'listings_r shops_r email_r',
    client_id: process.env.ETSY_API_KEY!,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })
  return `https://www.etsy.com/oauth/connect?${params}`
}

export async function exchangeCode(code: string, verifier: string) {
  const res = await fetch('https://api.etsy.com/v3/public/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env.ETSY_API_KEY!,
      redirect_uri: process.env.ETSY_REDIRECT_URI!,
      code,
      code_verifier: verifier,
    }),
  })
  if (!res.ok) throw new Error(`Token exchange failed: ${await res.text()}`)
  return res.json() as Promise<{
    access_token: string
    refresh_token: string
    expires_in: number
  }>
}

export async function getMyShop(accessToken: string) {
  const userRes = await fetch(`${BASE}/application/users/me`, {
    headers: {
      'x-api-key': process.env.ETSY_API_KEY!,
      Authorization: `Bearer ${accessToken}`,
    },
  })
  if (!userRes.ok) throw new Error(`Get user failed: ${await userRes.text()}`)
  const user = await userRes.json()

  const shopRes = await fetch(`${BASE}/application/users/${user.user_id}/shops`, {
    headers: {
      'x-api-key': process.env.ETSY_API_KEY!,
      Authorization: `Bearer ${accessToken}`,
    },
  })
  if (!shopRes.ok) throw new Error(`Get shop failed: ${await shopRes.text()}`)
  const data = await shopRes.json()
  return data.results?.[0] as { shop_id: number; shop_name: string } | undefined
}

export async function getAllListings(etsyShopId: string, accessToken: string) {
  const listings: Array<{ listing_id: number; title: string; state: string }> = []
  for (const state of ['active', 'inactive']) {
    let offset = 0
    while (true) {
      const res = await fetch(
        `${BASE}/application/shops/${etsyShopId}/listings?state=${state}&limit=100&offset=${offset}`,
        {
          headers: {
            'x-api-key': process.env.ETSY_API_KEY!,
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )
      if (!res.ok) break
      const data = await res.json()
      listings.push(...(data.results ?? []))
      if ((data.results?.length ?? 0) < 100) break
      offset += 100
    }
  }
  return listings
}

export async function getValidToken(shopDbId: string): Promise<string> {
  const db = createAdminClient()
  const { data: shop } = await db
    .from('shops')
    .select('etsy_access_token, etsy_refresh_token, token_expires_at')
    .eq('id', shopDbId)
    .single()
  if (!shop) throw new Error('Shop not found')

  if (new Date(shop.token_expires_at).getTime() - Date.now() > 60_000) {
    return shop.etsy_access_token
  }

  const res = await fetch('https://api.etsy.com/v3/public/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: process.env.ETSY_API_KEY!,
      refresh_token: shop.etsy_refresh_token,
    }),
  })
  if (!res.ok) throw new Error(`Token refresh failed: ${await res.text()}`)
  const tokens = await res.json()

  await db
    .from('shops')
    .update({
      etsy_access_token: tokens.access_token,
      etsy_refresh_token: tokens.refresh_token,
      token_expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
    })
    .eq('id', shopDbId)

  return tokens.access_token
}
