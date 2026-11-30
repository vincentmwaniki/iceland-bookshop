import { createClient } from "@supabase/supabase-js";
import { startStkPush } from "../../lib/mpesa";
// This client uses the secret key. It only ever runs on the server.
function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false } }
  );
}

// Turns 0712345678, +254712345678 or 254712345678 into 254712345678
function normalizePhone(input) {
  let phone = String(input || "").replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "254" + phone.slice(1);
  else if (phone.startsWith("7") || phone.startsWith("1")) phone = "254" + phone;
  return /^254[71]\d{8}$/.test(phone) ? phone : null;
}

function fail(message, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch (error) {
    return fail("Invalid request.");
  }

  const name = String(body.name || "").trim();
  const phone = normalizePhone(body.phone);
  const cart = Array.isArray(body.items) ? body.items : [];

  if (!name || name.length > 100) {
    return fail("Please type your name.");
  }
  if (!phone) {
    return fail("Please type a valid Safaricom number, like 0712345678.");
  }
  if (cart.length === 0 || cart.length > 50) {
    return fail("Your cart is empty.");
  }

  // Add up the quantity of each product, checking every number
  const wanted = new Map();
  for (const item of cart) {
    const id = Number(item.id);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(id) || !Number.isInteger(quantity) || quantity < 1) {
      return fail("Something is wrong with your cart. Please empty it and try again.");
    }
    wanted.set(id, (wanted.get(id) || 0) + quantity);
  }
  for (const quantity of wanted.values()) {
    if (quantity > 50) {
      return fail("You can order at most 50 of one product.");
    }
  }

  const supabase = adminClient();
  
  // Limits against misuse: too many orders from one phone or connection
  const clientIp =
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    null;
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  const { count: phoneCount } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("phone", phone)
    .gte("created_at", since);

  if ((phoneCount || 0) >= 4) {
    return fail(
      "Too many attempts for this number. Please wait 10 minutes and try again.",
      429
    );
  }

  if (clientIp) {
    const { count: ipCount } = await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("client_ip", clientIp)
      .gte("created_at", since);

    if ((ipCount || 0) >= 20) {
      return fail(
        "Too many orders from this connection. Please wait 10 minutes and try again.",
        429
      );
    }
  }

  // Read the real prices from the database. We never trust prices from the browser.
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name, price, in_stock")
    .in("id", [...wanted.keys()]);

  if (productsError) {
    return fail("Could not check the products. Please try again.", 500);
  }
  if (products.length !== wanted.size) {
    return fail(
      "Some products in your cart are no longer sold. Please empty your cart and add them again.",
      409
    );
  }

  const soldOut = products.find((p) => !p.in_stock);
  if (soldOut) {
    return fail('"' + soldOut.name + '" is out of stock. Please remove it from your cart.', 409);
  }

  const lines = products.map((p) => ({
    product_id: p.id,
    name: p.name,
    price: p.price,
    quantity: wanted.get(p.id),
  }));
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  const { data: order, error: orderError } = await supabase
    .from("orders")
        .insert({
      customer_name: name,
      phone: phone,
      total: total,
      client_ip: clientIp,
    })
    .select()
    .single();

  if (orderError || !order) {
    return fail("Could not save your order. Please try again.", 500);
  }

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(lines.map((line) => ({ ...line, order_id: order.id })));

  if (itemsError) {
    // Remove the half-saved order, so no empty orders are left behind
    await supabase.from("orders").delete().eq("id", order.id);
    return fail("Could not save your order. Please try again.", 500);
  }

   // Ask the customer's phone to pay
  let payment;
  try {
    payment = await startStkPush({
      phone: phone,
      amount: total,
      orderId: order.id,
    });
  } catch (error) {
    console.error("M-Pesa could not start the payment:", error.message);
    await supabase
      .from("orders")
      .update({ status: "failed" })
      .eq("id", order.id);
    return fail(
      "We could not start the M-Pesa payment. Please try again in a moment.",
      502
    );
  }

  // Save Safaricom's reference, so the callback can find this order later
  await supabase
    .from("orders")
    .update({ mpesa_checkout_request_id: payment.checkoutRequestId })
    .eq("id", order.id);

  return Response.json({
    orderId: order.id,
    total: total,
    checkoutRequestId: payment.checkoutRequestId,
    message: payment.customerMessage,
  });
}