import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "crypto";

// This client uses the secret key. It only ever runs on the server.
function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false } }
  );
}

// Compares two secret codes without leaking information through timing
function sameSecret(given, expected) {
  if (!given || !expected) return false;
  const a = Buffer.from(String(given));
  const b = Buffer.from(String(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

// Safaricom expects this reply, whatever happened
const ACCEPTED = { ResultCode: 0, ResultDesc: "Accepted" };

export async function POST(request, { params }) {
  const { secret } = await params;

  // A message without the right secret code is ignored
  if (!sameSecret(secret, process.env.MPESA_CALLBACK_SECRET)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch (error) {
    return Response.json(ACCEPTED);
  }

  const callback = body && body.Body && body.Body.stkCallback;
  if (!callback || !callback.CheckoutRequestID) {
    return Response.json(ACCEPTED);
  }

  const supabase = adminClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, total, status")
    .eq("mpesa_checkout_request_id", callback.CheckoutRequestID)
    .maybeSingle();

  // Unknown order, or one that is already finished: do nothing
  if (!order || order.status !== "pending") {
    return Response.json(ACCEPTED);
  }

  if (callback.ResultCode === 0) {
    const items =
      (callback.CallbackMetadata && callback.CallbackMetadata.Item) || [];

    const pick = (name) => {
      const found = items.find((item) => item.Name === name);
      return found ? found.Value : null;
    };

    const amount = Number(pick("Amount"));
    const receipt = pick("MpesaReceiptNumber");

    // Only mark the order paid if the money matches the order total
    if (amount !== order.total) {
      console.error(
        "M-Pesa amount mismatch for order",
        order.id,
        amount,
        order.total
      );
      return Response.json(ACCEPTED);
    }

    await supabase
      .from("orders")
      .update({
        status: "paid",
        mpesa_receipt: receipt ? String(receipt) : null,
      })
      .eq("id", order.id)
      .eq("status", "pending");
  } else {
    // 1032 means the customer cancelled the prompt on their phone
    const status = callback.ResultCode === 1032 ? "cancelled" : "failed";

    await supabase
      .from("orders")
            .update({
        status: status,
        mpesa_result: callback.ResultCode + ": " + (callback.ResultDesc || ""),
      })
      .eq("id", order.id)
      .eq("status", "pending");
  }

  return Response.json(ACCEPTED);
}