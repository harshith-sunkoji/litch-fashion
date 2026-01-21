import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { orderId, userEmail, orderDetails } = await request.json();

    // Load credentials: Try standard names first, fallback to user's legacy names
    let emailUser = process.env.NEXT_PUBLIC_FIREBASE_EMAIL_USER?.trim();
    let emailPass = process.env.NEXT_PUBLIC_FIREBASE_EMAIL_PASS?.trim();

    // Fallback: If standard config is missing, try user's legacy names
    if (!emailUser || !emailPass) {
      const oldUser = process.env.NEXT_PUBLIC_FIREBASE_EMAIL_USER?.trim();
      const oldPass = process.env.NEXT_PUBLIC_FIREBASE_EMAIL_PASS?.trim();

      if (oldUser && oldPass) {
        console.warn("Using fallback NEXT_PUBLIC_ variables. Connection should work, but please rename to EMAIL_USER/EMAIL_PASS when possible.");
        emailUser = oldUser;
        emailPass = oldPass;
      }
    }

    // DEBUG: Check connection config
    if (!emailUser || !emailPass) {
      console.error("Missing environment variables");
      return NextResponse.json(
        {
          error: 'Server misconfigured: Credentials missing.',
          details: 'Please ensure .env.local has EMAIL_USER and EMAIL_PASS (or NEXT_PUBLIC_FIREBASE_EMAIL_... as fallback).'
        },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });

    // Generate HTML Table for items
    const itemsHtml = orderDetails.items.map((item: any) => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 10px;">
          <img src="${item.image}" alt="${item.name}" width="50" style="border-radius: 4px; display: block;">
        </td>
        <td style="padding: 10px; font-family: sans-serif; font-size: 14px;">
          <div style="font-weight: 600; color: #333;">${item.name}</div>
          <div style="color: #777; font-size: 12px;">Size: ${item.selectedSize || item.size}</div>
          <div style="color: #777; font-size: 12px;">Qty: ${item.quantity}</div>
        </td>
        <td style="padding: 10px; text-align: right; font-family: sans-serif; font-size: 14px; font-weight: 500;">
          ₹${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
        </td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Confirmation</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f9f9f9; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e0e0e0;">
          
          <!-- Header -->
          <div style="padding: 30px; text-align: center; border-bottom: 1px solid #eee;">
            <h1 style="margin: 0; font-size: 24px; letter-spacing: 2px; text-transform: uppercase; color: #000;">Litch Fashion</h1>
          </div>

          <!-- Body -->
          <div style="padding: 30px;">
            <h2 style="margin-top: 0; font-size: 20px; color: #333;">Thank you for your order!</h2>
            <p style="color: #666; font-size: 15px; line-height: 1.5;">Hi there, we've received your order and are getting it ready to be shipped. We will notify you when it's on its way.</p>

            <div style="margin: 30px 0; background-color: #fafafa; padding: 15px; border-radius: 4px; border: 1px solid #eee;">
              <p style="margin: 0; font-size: 14px; color: #555;"><strong>Order ID:</strong> #${orderId.slice(-10)}</p>
              <p style="margin: 5px 0 0; font-size: 14px; color: #555;"><strong>Ordered on:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
            </div>

            <!-- Items Table -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 20px;">
              <thead>
                <tr style="text-align: left; color: #999; font-size: 12px; text-transform: uppercase;">
                  <th style="padding: 10px;">Item</th>
                  <th style="padding: 10px;">Details</th>
                  <th style="padding: 10px; text-align: right;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <!-- Totals -->
            <div style="border-top: 2px solid #000; padding-top: 15px; margin-top: 10px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding: 5px; font-size: 14px; color: #666;">Subtotal</td>
                  <td style="padding: 5px; text-align: right; font-size: 14px; color: #333;">₹${orderDetails.subtotal?.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 5px; font-size: 14px; color: #666;">Shipping</td>
                  <td style="padding: 5px; text-align: right; font-size: 14px; color: #333;">₹${orderDetails.shippingFee?.toFixed(2)}</td>
                </tr>
                 ${orderDetails.walletDeduction > 0 ? `
                <tr>
                  <td style="padding: 5px; font-size: 14px; color: #2ecc71;">Wallet Used</td>
                  <td style="padding: 5px; text-align: right; font-size: 14px; color: #2ecc71;">- ₹${orderDetails.walletDeduction.toFixed(2)}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 10px 5px; font-size: 16px; font-weight: bold; color: #000;">Total Paid</td>
                  <td style="padding: 10px 5px; text-align: right; font-size: 16px; font-weight: bold; color: #000;">₹${orderDetails.finalAmount?.toFixed(2)}</td>
                </tr>
              </table>
            </div>

            <!-- Address -->
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
               <h3 style="font-size: 14px; text-transform: uppercase; color: #999; margin: 0 0 10px;">Shipping Address</h3>
               <p style="font-size: 14px; color: #333; line-height: 1.5; margin: 0;">
                 ${orderDetails.address.name}<br>
                 ${orderDetails.address.houseNumber}, ${orderDetails.address.addressLine}<br>
                 ${orderDetails.address.locality}<br>
                 ${orderDetails.address.city}, ${orderDetails.address.state} - ${orderDetails.address.pincode}<br>
                 Mobile: ${orderDetails.address.mobile}
               </p>
            </div>

          </div>

          <!-- Footer -->
          <div style="background-color: #000; color: #fff; padding: 20px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">&copy; ${new Date().getFullYear()} Litch Fashion. All rights reserved.</p>
            <p style="margin: 5px 0 0; color: #888;">This is an automated message, please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: emailUser,
      to: userEmail,
      subject: `Order Confirmation #${orderId}`,
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ message: 'Email sent successfully' }, { status: 200 });
  } catch (error: any) {
    console.error('Failed to send email:', error);

    // safe error extraction
    const errorMessage =
      error instanceof Error ? error.message : typeof error === 'string' ? error : 'Unknown error';

    // Nodemailer often puts the response in error.response or error.command
    const errorDetails = (error as any).response || (error as any).command || 'No details';

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails
      },
      { status: 500 }
    );
  }
}
