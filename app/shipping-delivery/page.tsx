"use client";

import { motion } from "framer-motion";
import Header from "@/components/header";

export default function ShippingDeliveryPage() {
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
                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 uppercase">Shipping & Delivery</h1>
                            <div className="h-1 w-20 bg-black mx-auto"></div>
                        </div>

                        <div className="space-y-12 text-neutral-600 leading-relaxed font-light">
                            <section className="text-center md:text-left">
                                <p className="text-lg text-neutral-800 font-normal">
                                    Litch Fashions ("we" and "us") is the operator of (https://www.litchfashions.com) ("Website"). By placing an order through this Website you will be agreeing to the terms below. These are provided to ensure both parties are aware of and agree upon this arrangement to mutually protect and set expectations on our service.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-4 uppercase tracking-wider">1. General</h2>
                                <p>
                                    Subject to stock availability. We try to maintain accurate stock counts on our website but from time-to-time there may be a stock discrepancy and we will not be able to fulfill all your items at time of purchase. In this instance, we will fulfill the available products to you, and contact you about whether you would prefer to await restocking of the backordered item or if you would prefer for us to process a refund.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-4 uppercase tracking-wider">2. Shipping Costs</h2>
                                <div className="bg-neutral-50 border border-neutral-100 p-6 rounded-sm">
                                    <p className="font-medium text-neutral-900">
                                        Shipping costs are right now charged at a flat price i.e., Rs. 100/-
                                    </p>
                                    <p className="text-sm mt-2 text-neutral-500">
                                        This price will be the final price for shipping cost to the customer.
                                    </p>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">3. Returns</h2>

                                <div className="pl-4 border-l-2 border-neutral-100 space-y-6">
                                    <div>
                                        <h3 className="text-lg font-medium text-neutral-900 mb-2">3.1 Return Due To Change Of Mind</h3>
                                        <p className="mb-4">
                                            Litch Fashion will happily accept returns due to change of mind as long as a request to return is received by us within 3 days of receipt of item and are returned to us in original packaging, unused and in resellable condition.
                                        </p>
                                        <p className="mb-4">
                                            Return shipping will be paid at our expense, with a smooth support from your side in performing the return process.
                                        </p>
                                        <p className="mb-4">
                                            Once returns are received and accepted, refunds will be processed to store credit/ a coupon code for a future purchase. We will notify you once this has been completed through email.
                                        </p>
                                        <p>
                                            (Litch Fashions) will refund the value of the goods returned but will NOT refund the value of any shipping paid.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">4. Delivery Terms</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.1 Transit Time Domestically</h3>
                                        <p>
                                            In general, domestic shipments are in transit for 2 - 10 days during normal sale. This time frame might differ at times, like pre-sale, festive sale, clearance sale etc.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.2 Transit time Internationally</h3>
                                        <p>
                                            Generally, orders shipped internationally are in transit for 4 - 22 days. This varies greatly depending on the courier you have selected. We are able to offer a more specific estimate when you are choosing your courier at checkout.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.3 Dispatch Time</h3>
                                        <p className="mb-2">Orders are usually dispatched within 2 business days of payment of order</p>
                                        <p>
                                            Our warehouse operates on Monday - Friday during standard business hours, except on national holidays at which time the warehouse will be closed. In these instances, we take steps to ensure shipment delays will be kept to a minimum.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.4 Change Of Delivery Address</h3>
                                        <p>
                                            For change of delivery address requests, we are able to change the address at any time before the order has been dispatched.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.5 P.O. Box Shipping</h3>
                                        <p>
                                            Litch Fashions will ship to P.O. box addresses using postal services only. We are unable to offer couriers services to these locations.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.6 Military Address Shipping</h3>
                                        <p>
                                            We are able to ship to military addresses using USPS. We are unable to offer this service using courier services.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.7 Items Out Of Stock</h3>
                                        <p>
                                            If an item is out of stock, we will cancel and refund the out-of-stock items and dispatch the rest of the order.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">4.8 Delivery Time Exceeded</h3>
                                        <p>
                                            If delivery time has exceeded the forecasted time, please contact us so that we can conduct an investigation
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-4 uppercase tracking-wider">5. Tracking Notifications</h2>
                                <p>
                                    Upon dispatch, customers will receive a tracking link from which they will be able to follow the progress of their shipment based on the latest updates made available by the shipping provider.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-4 uppercase tracking-wider">6. Parcels Damaged In Transit</h2>
                                <p>
                                    If you find a parcel is damaged in-transit, if possible, please reject the parcel from the courier and get in touch with our customer service. If the parcel has been delivered without you being present, please contact customer service with next steps.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">7. Duties & Taxes</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="bg-neutral-50 p-6 rounded-sm">
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">7.1 Sales Tax</h3>
                                        <p>
                                            Sales tax has already been applied to the price of the goods as displayed on the website
                                        </p>
                                    </div>

                                    <div className="bg-neutral-50 p-6 rounded-sm">
                                        <h3 className="font-medium text-neutral-900 mb-2 uppercase text-sm tracking-wide">7.2 Import Duties & Taxes</h3>
                                        <p>
                                            Import duties and taxes for international shipments will be pre-paid, without any additional fees to be paid by customer upon arrival in destination country
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-4 uppercase tracking-wider">8. Cancellations</h2>
                                <p>
                                    If you change your mind before you have received your order, we are able to accept cancellations at any time before the order has been dispatched.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-4 uppercase tracking-wider">9. Insurance</h2>
                                <p className="mb-4">
                                    Parcels are insured for loss and damage up to the value as stated by the courier.
                                </p>

                                <div className="pl-4 border-l-2 border-neutral-100 space-y-6">
                                    <div>
                                        <h3 className="text-lg font-medium text-neutral-900 mb-2">9.1 Process for parcel damaged in-transit</h3>
                                        <p>
                                            We will process a refund or replacement as soon as the courier has completed their investigation into the claim.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-medium text-neutral-900 mb-2">9.2 Process for parcel lost in-transit</h3>
                                        <p>
                                            We will process a refund or replacement as soon as the courier has conducted an investigation and deemed the parcel lost.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-4 uppercase tracking-wider">10. Customer service</h2>
                                <p>
                                    For all customer service enquiries, please email us at <a href="mailto:info.litchfashions@gmail.com" className="text-blue-600 hover:text-blue-800 underline">info.litchfashions@gmail.com</a>
                                </p>
                            </section>
                        </div>
                    </motion.div>
                </div>
            </main>
        </>
    );
}
