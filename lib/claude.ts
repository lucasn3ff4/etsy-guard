import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

export async function generateAppeal(input: {
  shopName: string
  listingTitle: string | null
  alertType: string
  sellerNotes?: string
}): Promise<string> {
  const context =
    {
      SHOP_SUSPENDED:
        'My entire Etsy shop appears to have been suspended — all listings are now inactive.',
      BULK_REMOVAL:
        'Multiple listings were removed from my shop simultaneously, suggesting a policy review.',
      LISTING_REMOVED: `My listing "${input.listingTitle ?? 'a product'}" was removed from my shop.`,
      LISTING_DEACTIVATED: `My listing "${input.listingTitle ?? 'a product'}" was deactivated, possibly due to a policy flag.`,
    }[input.alertType] ?? `An issue was detected with my Etsy shop "${input.shopName}".`

  const { content } = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `Write a professional, respectful Etsy appeal letter to their Trust & Safety team.

Situation: ${context}
Shop: ${input.shopName}
${input.sellerNotes ? `Additional context from seller: ${input.sellerNotes}` : ''}

Requirements:
- 3–5 paragraphs, professional tone
- Introduce the seller and their good standing
- Describe the issue and express genuine confusion
- Assert compliance with Etsy policies
- Request a review and offer to provide documentation
- Use [SELLER NAME] as a placeholder
- Do not be aggressive or demanding
- End with sincere thanks

Return only the letter text, no preamble or labels.`,
      },
    ],
  })

  return content[0].type === 'text' ? content[0].text : ''
}
