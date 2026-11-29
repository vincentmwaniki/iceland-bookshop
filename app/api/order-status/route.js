import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

// Tells the cart whether a payment is still pending, paid, failed or cancelled.
// It looks the order up by Safaricom's reference, which cannot be guessed,
// and it only returns the status and the M-Pesa receipt.
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const ref = searchParams.get("ref");

  if (!ref || ref.length > 100) {
    return Response.json({ error: "Missing reference." }, { status: 400 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false } }
  );

  const { data } = await supabase
    .from("orders")
    .select("status, mpesa_receipt")
    .eq("mpesa_checkout_request_id", ref)
    .maybeSingle();

  if (!data) {
    return Response.json({ error: "Order not found." }, { status: 404 });
  }

  return Response.json({ status: data.status, receipt: data.mpesa_receipt });
}