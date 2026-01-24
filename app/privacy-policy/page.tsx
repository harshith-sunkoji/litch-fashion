"use client";

import { motion } from "framer-motion";
import Header from "@/components/header";

export default function PrivacyPolicyPage() {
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
                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 uppercase">Privacy Policy</h1>
                            <div className="h-1 w-20 bg-black mx-auto mb-6"></div>
                            <p className="text-neutral-500 text-sm tracking-wide uppercase">Effective Date: January 25, 2026</p>
                        </div>

                        <div className="space-y-12 text-neutral-600 leading-relaxed font-light">
                            <section>
                                <p className="text-lg text-neutral-800 font-normal">
                                    At Litch Fashions, we respect your privacy and are committed to protecting the personal data we hold about you. This Privacy Policy explains how Litch Fashions (“we,” “us,” or “our”) collects, uses, discloses, and safeguards your information when you visit our website, purchase our apparel, or engage with our brand.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">1. Data Collection: What We Collect</h2>
                                <p className="mb-6">We collect information that identifies, relates to, or describes you ("Personal Information").</p>

                                <div className="pl-4 border-l-2 border-neutral-100 space-y-6">
                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2">A. Information You Provide Voluntarily</h3>
                                        <ul className="list-disc pl-5 space-y-2 marker:text-neutral-400">
                                            <li><strong className="text-neutral-900 font-medium">Account Credentials:</strong> When you create a Litch Fashions account, we collect your username and password.</li>
                                            <li><strong className="text-neutral-900 font-medium">Contact & Shipping Details:</strong> Name, email address, physical shipping address, and phone number.</li>
                                            <li><strong className="text-neutral-900 font-medium">Payment Data:</strong> We use third-party payment processors (e.g., Stripe, PayPal). While we do not store full credit card numbers, we receive transaction confirmations and partial details.</li>
                                            <li><strong className="text-neutral-900 font-medium">User Content:</strong> Reviews, photos, or comments you post on our product pages or send to us via social media.</li>
                                        </ul>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-neutral-900 mb-2">B. Information Collected Automatically</h3>
                                        <ul className="list-disc pl-5 space-y-2 marker:text-neutral-400">
                                            <li><strong className="text-neutral-900 font-medium">Log Data:</strong> IP addresses, browser types, operating systems, and the pages you view before and after navigating to our site.</li>
                                            <li><strong className="text-neutral-900 font-medium">Cookies and Tracking:</strong> We use cookies, beacons, and pixels to track your preferences and shopping cart contents.</li>
                                            <li><strong className="text-neutral-900 font-medium">Geolocation Data:</strong> Approximate location based on your IP address to provide localized currency and shipping estimates.</li>
                                        </ul>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">2. Legal Basis for Processing</h2>
                                <p className="mb-4">We process your data under the following legal frameworks:</p>
                                <ul className="list-disc pl-5 space-y-3 marker:text-neutral-400">
                                    <li><strong className="text-neutral-900 font-medium">Contractual Necessity:</strong> To fulfill your order and deliver your Litch Fashions apparel.</li>
                                    <li><strong className="text-neutral-900 font-medium">Consent:</strong> When you sign up for our newsletter or marketing SMS.</li>
                                    <li><strong className="text-neutral-900 font-medium">Legitimate Interest:</strong> To improve our website, prevent fraud, and secure our systems.</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">3. How We Utilize Your Data</h2>
                                <p className="mb-4">Litch Fashions uses your information for the following specific purposes:</p>
                                <ul className="list-disc pl-5 space-y-3 marker:text-neutral-400">
                                    <li><strong className="text-neutral-900 font-medium">Order Fulfillment:</strong> Processing payments, shipping, and handling returns or exchanges.</li>
                                    <li><strong className="text-neutral-900 font-medium">Customer Support:</strong> Troubleshooting issues and responding to "Contact Us" inquiries.</li>
                                    <li><strong className="text-neutral-900 font-medium">Personalized Marketing:</strong> Showing you products we think you’ll love based on your browsing history.</li>
                                    <li><strong className="text-neutral-900 font-medium">Security:</strong> Monitoring for suspicious activity and protecting our intellectual property.</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">4. Data Sharing and Third-Party Disclosure</h2>
                                <p className="mb-4">We do not sell your personal data. However, we share information with trusted partners:</p>
                                <ul className="list-disc pl-5 space-y-3 marker:text-neutral-400">
                                    <li><strong className="text-neutral-900 font-medium">Logistics Partners:</strong> Shipping carriers (e.g., Delivery, Shiprocket..) to deliver your orders.</li>
                                    <li><strong className="text-neutral-900 font-medium">Marketing & Advertising:</strong> Services like Meta Ads or Google Ads to show you relevant Litch Fashions promotions.</li>
                                    <li><strong className="text-neutral-900 font-medium">Professional Advisors:</strong> Accountants, legal counsel, or auditors when necessary for business operations.</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">5. International Data Transfers</h2>
                                <p>
                                    Litch Fashions is a global brand. Your information may be transferred to, and maintained on, computers located outside of your state or country where data protection laws may differ. By using our services, you consent to these transfers.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">6. Your Rights and Choices</h2>
                                <p className="mb-4">Depending on your jurisdiction, you have the following rights:</p>
                                <ul className="list-disc pl-5 space-y-3 marker:text-neutral-400">
                                    <li><strong className="text-neutral-900 font-medium">Access & Portability:</strong> Request a copy of the data we have on you.</li>
                                    <li><strong className="text-neutral-900 font-medium">Erasure (The "Right to be Forgotten"):</strong> Request that we delete your personal information.</li>
                                    <li><strong className="text-neutral-900 font-medium">Correction:</strong> Ask us to fix inaccurate or incomplete information.</li>
                                    <li><strong className="text-neutral-900 font-medium">Opt-Out:</strong> You can unsubscribe from marketing at any time via the link at the bottom of our emails.</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">7. Data Security</h2>
                                <p>
                                    We implement industry-standard security measures, including SSL (Secure Socket Layer) encryption, to protect your data during transmission. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">8. Children’s Privacy</h2>
                                <p>
                                    Litch Fashions does not knowingly collect data from children under the age of 16. If we become aware that a minor has provided us with personal information, we will delete it immediately.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">9. Changes to This Policy</h2>
                                <p>
                                    Litch Fashions reserves the right to update this policy at any time. We will notify you of any significant changes by posting the new policy on this page and updating the "Effective Date" at the top.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-neutral-900 mb-6 uppercase tracking-wider">10. Contact Information</h2>
                                <p className="mb-6">
                                    For any questions regarding this Privacy Policy or to exercise your data rights, please contact our Data Protection Officer:
                                </p>
                                <div className="bg-neutral-50 p-8 rounded border border-neutral-100 text-center sm:text-left">
                                    <p className="font-bold text-neutral-900 uppercase tracking-wide text-sm mb-2">Litch Fashions Attn: Privacy Department</p>
                                    <p className="text-neutral-600">Email: <a href="mailto:info.litchfashions@gmail.com" className="text-black font-medium underline decoration-1 underline-offset-4 hover:no-underline transition-all">info.litchfashions@gmail.com</a></p>
                                </div>
                            </section>
                        </div>
                    </motion.div>
                </div>
            </main>
        </>
    );
}
