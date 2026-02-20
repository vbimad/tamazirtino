import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") || "Tamazirtino <bookings@tamazirtino.com>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TourBookingEmail {
  type: "tour_booking";
  customerName: string;
  customerEmail: string;
  tourName: string;
  bookingDate: string;
  timeSlot: string;
  adults: number;
  children: number;
  totalPrice: number;
  currency: string;
  bookingId: string;
  paymentStatus: string;
  specialRequests?: string;
  couponCode?: string;
  discountAmount?: number;
}

interface TransportBookingEmail {
  type: "transport_booking";
  customerName: string;
  customerEmail: string;
  bookingReference: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
  passengers: number;
  totalPrice: number;
  currency: string;
  flightNumber?: string;
  specialRequests?: string;
}

interface CustomEmail {
  type: "custom";
  customerName: string;
  customerEmail: string;
  subject: string;
  message: string;
}

type EmailData = TourBookingEmail | TransportBookingEmail | CustomEmail;

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const data: EmailData = await req.json();

    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    if (!data.customerEmail) {
      throw new Error("customerEmail is required");
    }

    let subject: string;
    let html: string;

    switch (data.type) {
      case "tour_booking": {
        const ref = data.bookingId.slice(0, 8).toUpperCase();
        subject = `Booking Confirmed #${ref} — Tamazirtino`;
        html = generateTourBookingHTML(data);
        break;
      }
      case "transport_booking": {
        subject = `Transfer Confirmed #${data.bookingReference} — Tamazirtino`;
        html = generateTransportBookingHTML(data);
        break;
      }
      case "custom": {
        subject = data.subject;
        html = generateCustomHTML(data.customerName, data.message);
        break;
      }
      default:
        throw new Error("Unknown email type");
    }

    console.log(`Sending ${data.type} email to ${data.customerEmail}`);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [data.customerEmail],
        subject,
        html,
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      console.error("Resend API error:", result);
      throw new Error(result.message || "Failed to send email");
    }

    console.log("Email sent:", result.id);

    return new Response(
      JSON.stringify({ success: true, emailId: result.id }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Email function error:", error);

    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function esc(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------------------
// Tour Booking Email
// ---------------------------------------------------------------------------

function generateTourBookingHTML(d: TourBookingEmail): string {
  const ref = d.bookingId.slice(0, 8).toUpperCase();
  const guests =
    d.children > 0
      ? `${d.adults} Adult${d.adults > 1 ? "s" : ""}, ${d.children} Child${d.children > 1 ? "ren" : ""}`
      : `${d.adults} Adult${d.adults > 1 ? "s" : ""}`;

  const discountRow =
    d.discountAmount && d.discountAmount > 0
      ? `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Discount${d.couponCode ? ` (${esc(d.couponCode)})` : ""}</td>
          <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#22c55e;font-weight:600;text-align:right">-${d.discountAmount.toFixed(2)} ${esc(d.currency)}</td>
        </tr>`
      : "";

  const specialRow = d.specialRequests
    ? `<tr>
        <td style="padding:10px 0;font-family:Arial,sans-serif;font-size:14px;color:#666">Special Requests</td>
        <td style="padding:10px 0;font-family:Arial,sans-serif;font-size:14px;color:#333;text-align:right">${esc(d.specialRequests)}</td>
      </tr>`
    : "";

  return baseLayout(
    `#${ref} — Booking Confirmed`,
    `
    <!-- Success -->
    <tr><td style="padding:0 40px 24px;text-align:center" class="mp">
      <table cellpadding="0" cellspacing="0" border="0" align="center"><tr>
        <td style="width:64px;height:64px;background:#e8f9e8;border-radius:50%;text-align:center;vertical-align:middle">
          <span style="font-size:32px;color:#22c55e">&#10003;</span>
        </td>
      </tr></table>
      <h2 style="margin:20px 0 8px;font-family:Arial,sans-serif;font-size:22px;font-weight:700;color:#333">
        Hello ${esc(d.customerName)}, your booking is confirmed!
      </h2>
      <p style="margin:0;font-family:Arial,sans-serif;font-size:15px;color:#666;line-height:1.5">
        Thank you for choosing Tamazirtino. Here are your booking details.
      </p>
    </td></tr>

    <!-- Details -->
    <tr><td style="padding:0 40px 24px" class="mp">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fafafa;border-radius:8px;border:1px solid #eee">
        <tr><td style="padding:20px 24px">
          <h3 style="margin:0 0 4px;font-family:Arial,sans-serif;font-size:18px;color:#333">${esc(d.tourName)}</h3>
          <p style="margin:0 0 16px;font-family:'Courier New',monospace;font-size:13px;color:#FF5533;font-weight:600">Booking #${ref}</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Date</td>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600;text-align:right">${esc(d.bookingDate)}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Time</td>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600;text-align:right">${esc(d.timeSlot)}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Guests</td>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600;text-align:right">${guests}</td>
            </tr>
            ${discountRow}
            ${specialRow}
          </table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Payment -->
    <tr><td style="padding:0 40px 24px" class="mp">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fafafa;border-radius:8px;border:1px solid #eee">
        <tr><td style="padding:20px 24px">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="font-family:Arial,sans-serif;font-size:14px;color:#666">Total Amount</td>
              <td style="font-family:Arial,sans-serif;font-size:20px;color:#FF5533;font-weight:700;text-align:right">${d.totalPrice.toFixed(2)} ${esc(d.currency)}</td>
            </tr>
            <tr>
              <td style="padding-top:8px;font-family:Arial,sans-serif;font-size:14px;color:#666">Payment Status</td>
              <td style="padding-top:8px;font-family:Arial,sans-serif;font-size:14px;color:#22c55e;font-weight:600;text-align:right">${esc(d.paymentStatus)} &#10003;</td>
            </tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
    `
  );
}

// ---------------------------------------------------------------------------
// Transport Booking Email
// ---------------------------------------------------------------------------

function generateTransportBookingHTML(d: TransportBookingEmail): string {
  const flightRow = d.flightNumber
    ? `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Flight Number</td>
        <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600;text-align:right">${esc(d.flightNumber)}</td>
      </tr>`
    : "";

  const specialRow = d.specialRequests
    ? `<tr>
        <td style="padding:10px 0;font-family:Arial,sans-serif;font-size:14px;color:#666">Special Requests</td>
        <td style="padding:10px 0;font-family:Arial,sans-serif;font-size:14px;color:#333;text-align:right">${esc(d.specialRequests)}</td>
      </tr>`
    : "";

  const currencySymbol = d.currency === "GBP" ? "&pound;" : "&euro;";

  return baseLayout(
    `#${esc(d.bookingReference)} — Transfer Confirmed`,
    `
    <!-- Success -->
    <tr><td style="padding:0 40px 24px;text-align:center" class="mp">
      <table cellpadding="0" cellspacing="0" border="0" align="center"><tr>
        <td style="width:64px;height:64px;background:#e8f9e8;border-radius:50%;text-align:center;vertical-align:middle">
          <span style="font-size:28px;color:#22c55e">&#128663;</span>
        </td>
      </tr></table>
      <h2 style="margin:20px 0 8px;font-family:Arial,sans-serif;font-size:22px;font-weight:700;color:#333">
        Hello ${esc(d.customerName)}, your transfer is confirmed!
      </h2>
      <p style="margin:0;font-family:Arial,sans-serif;font-size:15px;color:#666;line-height:1.5">
        Your airport transfer has been booked. Our driver will be waiting for you.
      </p>
    </td></tr>

    <!-- Route -->
    <tr><td style="padding:0 40px 24px" class="mp">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fafafa;border-radius:8px;border:1px solid #eee">
        <tr><td style="padding:20px 24px">
          <p style="margin:0 0 4px;font-family:'Courier New',monospace;font-size:13px;color:#FF5533;font-weight:600">Ref #${esc(d.bookingReference)}</p>

          <!-- Route visual -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0">
            <tr>
              <td style="width:12px;vertical-align:top;padding-top:4px"><div style="width:10px;height:10px;background:#FF5533;border-radius:50%"></div></td>
              <td style="padding:0 0 12px 12px;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600">${esc(d.pickupLocation)}</td>
            </tr>
            <tr>
              <td style="width:12px;vertical-align:top;padding-top:4px"><div style="width:10px;height:10px;background:#22c55e;border-radius:50%"></div></td>
              <td style="padding:0 0 0 12px;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600">${esc(d.dropoffLocation)}</td>
            </tr>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Date</td>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600;text-align:right">${esc(d.pickupDate)}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Time</td>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600;text-align:right">${esc(d.pickupTime)}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#666">Passengers</td>
              <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:Arial,sans-serif;font-size:14px;color:#333;font-weight:600;text-align:right">${d.passengers}</td>
            </tr>
            ${flightRow}
            ${specialRow}
          </table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Payment -->
    <tr><td style="padding:0 40px 24px" class="mp">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FF5533;border-radius:8px">
        <tr><td style="padding:20px 24px">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="font-family:Arial,sans-serif;font-size:14px;color:rgba(255,255,255,0.8)">Total — Pay on arrival</td>
              <td style="font-family:Arial,sans-serif;font-size:24px;color:#fff;font-weight:700;text-align:right">${currencySymbol}${d.totalPrice}</td>
            </tr>
          </table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Note -->
    <tr><td style="padding:0 40px 24px" class="mp">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fffbeb;border-radius:8px;border:1px solid #fde68a">
        <tr><td style="padding:16px 20px;font-family:Arial,sans-serif;font-size:14px;color:#92400e;line-height:1.5">
          <strong>Important:</strong> Our driver will be holding a sign with your name at the arrival hall. Please have your booking reference ready.
        </td></tr>
      </table>
    </td></tr>
    `
  );
}

// ---------------------------------------------------------------------------
// Custom Email
// ---------------------------------------------------------------------------

function generateCustomHTML(name: string, message: string): string {
  const formatted = message.replace(/\n/g, "<br>");
  return baseLayout(
    "Message from Tamazirtino",
    `
    <tr><td style="padding:0 40px 24px" class="mp">
      <h2 style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:22px;color:#333">Hello ${esc(name)}!</h2>
      <div style="font-family:Arial,sans-serif;font-size:15px;color:#555;line-height:1.7">${formatted}</div>
    </td></tr>
    `
  );
}

// ---------------------------------------------------------------------------
// Base Layout
// ---------------------------------------------------------------------------

function baseLayout(preheader: string, content: string): string {
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Tamazirtino</title>
  <style>
    @media only screen and (max-width:620px){
      .ec{width:100%!important;max-width:100%!important}
      .mp{padding-left:20px!important;padding-right:20px!important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#f4f4f7;-webkit-text-size-adjust:100%">
  <div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#f4f4f7">${esc(preheader)}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f7">
    <tr><td align="center" style="padding:24px 16px">

      <table class="ec" role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06)">

        <!-- Brand bar -->
        <tr><td style="background:#FF5533;height:6px;font-size:0;line-height:0">&nbsp;</td></tr>

        <!-- Header -->
        <tr><td style="padding:32px 40px 20px;text-align:center" class="mp">
          <h1 style="margin:0;font-family:Arial,sans-serif;font-size:28px;font-weight:800;color:#FF5533;letter-spacing:-0.5px">Tamazirtino</h1>
          <p style="margin:4px 0 0;font-family:Arial,sans-serif;font-size:13px;color:#999;text-transform:uppercase;letter-spacing:2px">Discover Morocco</p>
        </td></tr>

        ${content}

        <!-- CTA -->
        <tr><td style="padding:0 40px 32px;text-align:center" class="mp">
          <table cellpadding="0" cellspacing="0" border="0" align="center"><tr>
            <td style="background:#FF5533;border-radius:8px">
              <a href="https://tamazirtino.com" target="_blank" style="display:inline-block;padding:14px 36px;font-family:Arial,sans-serif;font-size:15px;font-weight:700;color:#fff;text-decoration:none;border-radius:8px">Visit Tamazirtino</a>
            </td>
          </tr></table>
        </td></tr>

        <!-- Divider -->
        <tr><td style="padding:0 40px" class="mp">
          <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="border-top:1px solid #eee;height:1px;font-size:0;line-height:0">&nbsp;</td>
          </tr></table>
        </td></tr>

        <!-- Footer -->
        <tr><td style="padding:24px 40px 32px;text-align:center" class="mp">
          <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:13px;color:#999">
            Questions? <a href="mailto:contact@tamazirtino.com" style="color:#FF5533;text-decoration:none">contact@tamazirtino.com</a>
          </p>
          <p style="margin:0;font-family:Arial,sans-serif;font-size:12px;color:#ccc">&copy; ${year} Tamazirtino. All rights reserved.</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
