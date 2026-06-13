import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function ConnectPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-sm border w-full max-w-md text-center">
        <div className="text-5xl mb-4">🛡️</div>
        <h1 className="text-2xl font-bold mb-2">Connect Your Etsy Shop</h1>
        <p className="text-gray-500 text-sm mb-6">
          EtsyGuard monitors your listings every hour and alerts you the moment anything changes
          unexpectedly.
        </p>
        {searchParams.error && (
          <p className="text-red-500 text-sm mb-4">
            {searchParams.error === 'no_shop'
              ? 'No Etsy shop found on that account.'
              : 'OAuth failed — please try again.'}
          </p>
        )}
        <Link href="/api/etsy/connect">
          <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
            Connect with Etsy
          </Button>
        </Link>
      </div>
    </div>
  )
}
