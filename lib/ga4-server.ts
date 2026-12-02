/* GA4 Measurement Protocol purchase, from the webhook, so buyers who never
   return to the tab still count. client_id comes from the order notes. */

const ENDPOINT = 'https://www.google-analytics.com/mp/collect';

export const ga4ServerReady = () => Boolean(process.env.NEXT_PUBLIC_GA4_ID && process.env.GA4_API_SECRET);

export async function sendGa4Purchase(params: {
  clientId: string;
  transactionId: string;
  value: number;
  currency: string;
  itemId: string;
  itemName: string;
}): Promise<{ ok: boolean; status: number }> {
  const measurementId = process.env.NEXT_PUBLIC_GA4_ID ?? '';
  const apiSecret = process.env.GA4_API_SECRET ?? '';
  if (!measurementId || !apiSecret) return { ok: false, status: 0 };

  const body = {
    client_id: params.clientId || `srv.${params.transactionId}`,
    non_personalized_ads: false,
    events: [
      {
        name: 'purchase',
        params: {
          transaction_id: params.transactionId,
          value: params.value,
          currency: params.currency,
          items: [{ item_id: params.itemId, item_name: params.itemName, price: params.value, quantity: 1 }],
        },
      },
    ],
  };

  try {
    const res = await fetch(`${ENDPOINT}?measurement_id=${measurementId}&api_secret=${apiSecret}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}
