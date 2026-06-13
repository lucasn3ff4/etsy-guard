import { Resend } from 'resend'

const labels: Record<string, string> = {
  LISTING_DEACTIVATED: '⚠️ Listing Deactivated',
  LISTING_REMOVED: '🚨 Listing Removed',
  BULK_REMOVAL: '🚨 Bulk Removal',
  SHOP_SUSPENDED: '🆘 Shop May Be Suspended',
}

export async function sendAlertEmail(
  to: string,
  shopName: string,
  alerts: Array<{ alert_type: string; listing_title: string | null; message: string }>
) {
  const isCritical = alerts.some((a) =>
    ['SHOP_SUSPENDED', 'BULK_REMOVAL'].includes(a.alert_type)
  )
  const subject = `${isCritical ? '🚨 Urgent' : '⚠️ Alert'}: ${shopName} — EtsyGuard`

  const rows = alerts
    .map(
      (a) => `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #f0f0f0;">
        <strong style="color:${isCritical ? '#dc2626' : '#d97706'}">${labels[a.alert_type] ?? a.alert_type}</strong><br>
        <span style="color:#555;font-size:14px">${a.message}</span>
      </td>
    </tr>`
    )
    .join('')

  const resend = new Resend(process.env.RESEND_API_KEY!)
  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    subject,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h2 style="color:#ea580c;margin:0 0 4px">EtsyGuard Alert</h2>
        <p style="color:#333;margin:0 0 20px">${alerts.length} change${alerts.length > 1 ? 's' : ''} detected in <strong>${shopName}</strong></p>
        <table style="width:100%;border-collapse:collapse">${rows}</table>
        <p style="margin-top:24px">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/alerts"
             style="background:#ea580c;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
            View &amp; Generate Appeal →
          </a>
        </p>
      </div>`,
  })
}
