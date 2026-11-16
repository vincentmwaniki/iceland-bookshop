// Safaricom has one address for practice mode and another for real money
const BASE_URL =
  process.env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

// Step 1: ask Safaricom for a short-lived pass, using the key and secret
async function getAccessToken() {
  const credentials = Buffer.from(
    process.env.MPESA_CONSUMER_KEY + ":" + process.env.MPESA_CONSUMER_SECRET
  ).toString("base64");

  const response = await fetch(
    BASE_URL + "/oauth/v1/generate?grant_type=client_credentials",
    {
      headers: { Authorization: "Basic " + credentials },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Could not get an M-Pesa access token.");
  }

  const data = await response.json();
  return data.access_token;
}

// Safaricom wants the time as YYYYMMDDHHmmss, in Kenya time
function makeTimestamp() {
  const kenyaNow = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return kenyaNow.toISOString().replace(/[-:T]/g, "").slice(0, 14);
}

// Step 2: ask the customer's phone to pay (the "STK push")
export async function startStkPush({ phone, amount, orderId }) {
  const token = await getAccessToken();
  const timestamp = makeTimestamp();
  const shortcode = process.env.MPESA_SHORTCODE;

  const password = Buffer.from(
    shortcode + process.env.MPESA_PASSKEY + timestamp
  ).toString("base64");

  // Safaricom reports the result to this address. The secret code in it
  // stops strangers from sending fake "paid" messages.
  const callbackUrl =
    process.env.SITE_URL +
    "/api/mpesa/callback/" +
    process.env.MPESA_CALLBACK_SECRET;

  const response = await fetch(BASE_URL + "/mpesa/stkpush/v1/processrequest", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      // For a Paybill number. A Till number uses "CustomerBuyGoodsOnline".
      // We will change this line when the shop goes live.
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: phone,
      PartyB: shortcode,
      PhoneNumber: phone,
      CallBackURL: callbackUrl,
      AccountReference: "Order" + orderId,
      TransactionDesc: "Bookshop",
    }),
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok || data.ResponseCode !== "0") {
    throw new Error(
      data.errorMessage ||
        data.ResponseDescription ||
        "M-Pesa could not start the payment."
    );
  }

  return {
    checkoutRequestId: data.CheckoutRequestID,
    customerMessage: data.CustomerMessage,
  };
}