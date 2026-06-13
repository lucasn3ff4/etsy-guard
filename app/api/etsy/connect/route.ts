import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/server-db'
import { generatePKCE, buildAuthUrl } from '@/lib/etsy'
import { cookies } from 'next/headers'
import crypto from 'crypto'

export async function GET(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', request.url))

  const { verifier, challenge } = generatePKCE()
  const state = crypto.randomBytes(16).toString('hex')
  const cookieStore = await cookies()
  cookieStore.set('etsy_verifier', verifier, { httpOnly: true, maxAge: 600 })
  cookieStore.set('etsy_state', state, { httpOnly: true, maxAge: 600 })

  return NextResponse.redirect(buildAuthUrl(state, challenge))
}
