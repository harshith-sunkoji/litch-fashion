import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: NextRequest) {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const key_secret = process.env.RAZORPAY_KEY_SECRET || process.env.NEXT_PUBLIC_RAZORPAY_KEY_SECRET;

        if (!key_secret) {
            return NextResponse.json({ error: "Server misconfiguration: Missing Razorpay secret" }, { status: 500 });
        }

        const expectedSignature = crypto
            .createHmac("sha256", key_secret)
            .update(body.toString())
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            return NextResponse.json({ status: "success", message: "Payment verified" });
        } else {
            return NextResponse.json({ status: "failure", message: "Invalid signature" }, { status: 400 });
        }
    } catch (error) {
        console.error("Razorpay Verify Error:", error);
        return NextResponse.json({ error: "Error verifying payment" }, { status: 500 });
    }
}
