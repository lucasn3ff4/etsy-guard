import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="text-6xl mb-6">🛡️</div>
        <h1 className="text-5xl font-bold text-gray-900 mb-4">EtsyGuard</h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Real-time monitoring for your Etsy shop. Get alerts the moment a listing is deactivated
          or your shop shows suspension signals — before it&apos;s too late.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup"
            className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
            Protect My Shop — $12/mo
          </Link>
          <Link href="/login"
            className="border border-gray-300 hover:border-gray-400 text-gray-700 px-8 py-3 rounded-lg font-semibold transition-colors">
            Sign In
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-3 gap-8 text-left">
          {[
            { icon: '⚡', title: 'Hourly Monitoring', desc: 'We check your shop every hour for unexpected listing changes.' },
            { icon: '📧', title: 'Instant Alerts', desc: 'Get email alerts the moment a listing is deactivated or removed.' },
            { icon: '✍️', title: 'AI Appeal Letters', desc: 'Generate professional Etsy appeal letters in seconds with Claude AI.' },
          ].map(f => (
            <div key={f.title} className="bg-gray-50 rounded-xl p-6">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-600 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
