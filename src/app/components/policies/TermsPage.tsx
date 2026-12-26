import Link from "next/link";
import { ContactDetails, GrievanceOfficer, LegalPage } from "../LegalPage";
import { addressText, business, policy } from "../../../data/business";
import { MAX_QTY } from "../../../data/checkout";

export function TermsPage() {
  return (
    <LegalPage
      path="/terms"
      title="Terms & Conditions"
      updated={policy.updated}
      intro={
        <p>
          The terms for using this website and buying from our shop. Please read them before you place an order: by
          placing one, you agree to them.
        </p>
      }
      sections={[
        {
          id: "about",
          title: "About us and these terms",
          content: (
            <>
              <p>
                This website is run by <strong>{business.legalName}</strong> (“{business.brand}”, “we”, “us”), {addressText}.
                FSSAI Licence No. {business.fssai}.
              </p>
              <p>
                These terms apply to your use of this website and to every retail order placed through it. They work
                together with our <Link href="/shipping-policy">Shipping &amp; Delivery Policy</Link>,{" "}
                <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link> and{" "}
                <Link href="/privacy-policy">Privacy Policy</Link>.
              </p>
            </>
          ),
        },
        {
          id: "products",
          title: "Our products",
          content: (
            <>
              <p>
                Our spices are natural agricultural products. Their size, colour and aroma can vary slightly from batch to
                batch, and photos on this website are for illustration. The label on each pack gives its ingredients,
                nutrition information, storage instructions, batch number and best-before date. Please read it, and store
                the product as it says.
              </p>
              <p>
                We take care to describe products accurately. If you have an allergy or a specific dietary need, check the
                label or contact us before ordering.
              </p>
            </>
          ),
        },
        {
          id: "prices",
          title: "Prices and payment",
          content: (
            <>
              <ul>
                <li>All prices are in Indian Rupees (INR).</li>
                <li>The product price, the shipping charge and the total are shown at checkout before you pay.</li>
                <li>
                  You pay online when you order, through our payment partner Razorpay, by card, UPI, net banking or wallet.
                  Your order is placed once the payment goes through. Online payments are subject to Razorpay&apos;s terms.
                  We don&apos;t offer Cash on Delivery.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "orders",
          title: "Placing an order",
          content: (
            <>
              <p>
                To order, you sign in with your email address: we email you a one-time code, and there is no password.
                Keep access to your email secure, as anyone who can read it can sign in to your account. You can follow
                your orders and change your saved details under My account.
              </p>
              <p>
                When you place an order, you are offering to buy the products in it. We check the order and confirm it
                with you by email or phone. The contract between us begins when we confirm it.
              </p>
              <p>
                We may decline or cancel an order, for example if the product is out of stock, if there was a mistake in
                its price or description, if we can&apos;t deliver to the address, or if the order appears fraudulent. If
                that happens, we tell you and refund in full anything you have paid.
              </p>
              <p>
                Retail orders are limited to {MAX_QTY} of each product. For larger quantities, send us a{" "}
                <Link href="/contact">bulk enquiry</Link>.
              </p>
            </>
          ),
        },
        {
          id: "delivery-refunds",
          title: "Delivery, cancellations and refunds",
          content: (
            <p>
              Delivery is covered by our <Link href="/shipping-policy">Shipping &amp; Delivery Policy</Link>, and
              cancellations, returns and refunds by our <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link>.
              Both form part of these terms.
            </p>
          ),
        },
        {
          id: "bulk",
          title: "Bulk and export orders",
          content: (
            <p>
              A bulk enquiry sent through this website is a request for a quotation, not an order. Bulk and export orders
              are governed by the quotation, proforma invoice or sales contract we agree with you, including its prices,
              shipping terms (Incoterms), payment terms and quality terms. Where that agreement says nothing on a point,
              these terms apply.
            </p>
          ),
        },
        {
          id: "your-use",
          title: "Using this website",
          content: (
            <>
              <p>When you use this website, you agree to:</p>
              <ul>
                <li>give true and complete information in forms and orders;</li>
                <li>use the website only for lawful purposes;</li>
                <li>
                  not try to disrupt or gain unauthorised access to the website, or copy its content in bulk by automated
                  means.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "ip",
          title: "Intellectual property",
          content: (
            <p>
              The {business.brand} name and logo, our pack designs, and the text, photos and other content on this website
              belong to {business.legalName} or are used with permission. You may not copy or use them for commercial
              purposes without our written consent.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Our liability",
          content: (
            <>
              <p>
                To the extent the law allows, our total liability for any order is limited to the amount you paid for that
                order, and we are not liable for indirect or consequential losses. We are not responsible for delays or
                failures caused by events outside our reasonable control.
              </p>
              <p>
                Nothing in these terms limits your rights as a consumer under the Consumer Protection Act, 2019, or any
                liability that cannot be limited by law.
              </p>
            </>
          ),
        },
        {
          id: "law",
          title: "Governing law and disputes",
          content: (
            <p>
              These terms are governed by the laws of India. If you have a problem, please contact us first: most issues
              can be resolved quickly. Subject to your rights to approach a consumer commission, the courts at{" "}
              {business.jurisdiction} have jurisdiction over any dispute.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to these terms",
          content: (
            <p>
              We may update these terms from time to time. The version on this website when you place an order applies to
              that order. The date at the top shows when they last changed.
            </p>
          ),
        },
        {
          id: "grievance",
          title: "Grievance Officer",
          content: <GrievanceOfficer />,
        },
        {
          id: "contact",
          title: "Contact us",
          content: <ContactDetails />,
        },
      ]}
    />
  );
}
