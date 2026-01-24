"use client";

import { motion } from "framer-motion";
import Header from "@/components/header";

export default function ReturnExchangePage() {
    return (
        <>
            <Header />
            <main className="pt-32 pb-20 min-h-screen bg-white text-neutral-900">
                <div className="container-custom max-w-3xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="text-center mb-16">
                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 uppercase">Return & Exchange Policy</h1>
                            <div className="h-1 w-20 bg-black mx-auto"></div>
                        </div>

                        <div className="space-y-8 text-neutral-600 leading-relaxed font-light">
                            {/* Rule Item */}
                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">01.</span>
                                <p>
                                    We offer 3 days hassle–free returns & exchange from the date of delivery and a further 5-7 days for the returned product(s) to reach us. We also offer reverse pick-up services. First reverse shipment is free, and will be charged Rs.100/- for the next reverse shipment.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">02.</span>
                                <p>
                                    Issued with defective, incorrect, or damaged products must be reported us within 24 hrs of delivery.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">03.</span>
                                <p>
                                    To initiate a return & exchange request will be avaialble after the order has delivered successfully.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">04.</span>
                                <p>
                                    Pick-up will be attempted twice only, the first one is free and for the second one you have to pay Rs.100/- for the transportation charges. After payment done, please share the screenshot to our mail.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">05.</span>
                                <p>
                                    A reverse shipment charged Rs.100/- for excessive returns, which will be deducted from the Storecredit/Refund.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">06.</span>
                                <p>
                                    If the courier company is unable to pick up the return shipment, the customer will have to send the shipment back to the Company/Warehouse address. The reverse pick up is subject to the availability of the service by the logistics by your area pin code.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">07.</span>
                                <p>
                                    In case your pin code is non-serviceable for a reverse pick up, you will have to courier the product(s) to the following address from your own amount and risk.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">08.</span>
                                <p>
                                    We kindly request that all items be packed securely to prevent any loss or damage during transit. Ensure that the Order ID and registered mobile number are clearly displayed on the packaging. Additionally, we ask that all items be in unused condition, with all original tags attached and the packaging remaining intact.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">09.</span>
                                <p>
                                    After we receive and inspect your return, we will notify you via email regarding the approval or rejection of your return. If approved, store credit equivalent to your order amount will be issued and shared with you via email within 5 to 7 business days. Please note, we do not offer refunds to the original payment method.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">10.</span>
                                <p>
                                    An alternative option available is a store credit coupon voucher. Store credit will be issued within 1 to 3 working days following the completion of the return pickup. You will receive the details of the store credit via your registered email address or contact number.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">11.</span>
                                <p>
                                    Reward points or store credits are non refundable; and are only redeemed in our website.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">12.</span>
                                <p>
                                    Shipping charges are Non-refundable.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">13.</span>
                                <p>
                                    Cancellation of the order will only be possible if and till the order has not been dispatched from our warehouse.
                                </p>
                            </div>

                            <div className="flex gap-6 items-start">
                                <span className="font-bold text-neutral-900 text-lg">14.</span>
                                <p>
                                    Any Items purchased with discount prices, coupons or in a BOGO sale or Dussehra sale or in particular to any sale from our side i.e. (Buy 1 Get 1 Free or Buy 2 Get 1 Free or Buy 3 Pay for 2 .. etc) or any such promotions wherein free products are included, such orders will not be eligible for any returns and exchanges. Additionally, orders placed using coupon codes WEARTONES and HBDTFV will also not be eligible for returns and exchanges.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </main>
        </>
    );
}
