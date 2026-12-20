import Link from "next/link";
import { ContactDetails, GrievanceOfficer, LegalPage } from "../LegalPage";
import { business, policy } from "../../../data/business";

export function RefundPolicy() {
  const p = policy;
  return (
    <LegalPage
      path="/refund-policy"
      title="Cancellation & Refund Policy"
      updated={p.updated}
      intro={
        <p>
          How to cancel an order, what to do if something is wrong with it, and how refunds are paid. Our products are
          food, so we can&apos;t take back opened packs, but we will always put right a problem that is ours.
        </p>
      }
      summary={
        <ul>
          <li>You can cancel free of charge until your order is dispatched.</li>
          <li>
            Report damaged, wrong or missing items within <strong>{p.reportProblemHours} hours</strong> of delivery, and
            quality problems within <strong>{p.qualityClaimDays} days</strong>.
          </li>
          <li>
            Every return and refund request is <strong>reviewed individually by our team</strong>. We reply within{" "}
            {p.reviewBusinessDays} business days.
          </li>
          <li>
            Approved refunds are started within {p.refundStartBusinessDays} business days and usually reach your account
            within {p.refundCreditBusinessDays} business days.
          </li>
        </ul>
      }
      sections={[
        {
          id: "cancelling",
          title: "Cancelling an order",
          content: (
            <>
              <p>
                <strong>Before dispatch:</strong> you can cancel free of charge. Email us or call us with your order
                reference. If you have already paid, we refund the full amount.
              </p>
              <p>
                <strong>After dispatch:</strong> the order can no longer be cancelled. If there is a problem with it when
                it arrives, follow the steps under “Damaged, wrong or faulty products” below.
              </p>
              <p>
                <strong>Cancellations by us:</strong> we may cancel an order if the product is out of stock, if there was
                an error in its price or description, if we can&apos;t deliver to the address, or if the order appears to
                be fraudulent. We will tell you why, and refund in full anything you have paid.
              </p>
            </>
          ),
        },
        {
          id: "returns",
          title: "Returns",
          content: (
            <>
              <p>
                Spices are food products. To protect hygiene and food safety, we can&apos;t accept returns of opened packs,
                or returns because you changed your mind or ordered the wrong product. This does not affect your right to a
                replacement or refund when something is wrong with your order.
              </p>
            </>
          ),
        },
        {
          id: "problems",
          title: "Damaged, wrong or faulty products",
          content: (
            <>
              <p>We will replace the product or refund you if:</p>
              <ul>
                <li>the pack arrived damaged, torn, leaking or with its seal broken;</li>
                <li>you received the wrong product, the wrong quantity, or something was missing;</li>
                <li>
                  there is a genuine quality problem, such as moisture, mould, insects or an off smell, and the pack is
                  within its best-before date.
                </li>
              </ul>
              <p>
                Please report damaged, wrong or missing items within <strong>{p.reportProblemHours} hours</strong> of
                delivery, and quality problems within <strong>{p.qualityClaimDays} days</strong> of delivery. Reports made
                later are still reviewed, but we may not be able to accept them.
              </p>
            </>
          ),
        },
        {
          id: "how-to",
          title: "How to raise a request",
          content: (
            <>
              <ol>
                <li>
                  Email us at <a href={`mailto:${business.email}`}>{business.email}</a> with your order reference and a
                  short description of the problem.
                </li>
                <li>
                  Attach clear photos of the pack, its label (showing the batch number and best-before date) and the outer
                  box. A video of the parcel being opened helps too, if you have one.
                </li>
                <li>Keep the product and all its packaging until we have resolved your request.</li>
              </ol>
            </>
          ),
        },
        {
          id: "review",
          title: "How we review requests",
          content: (
            <>
              <p>
                Every return, replacement and refund request is <strong>checked individually by our team</strong>. We
                don&apos;t use automatic rules. We reply within <strong>{p.reviewBusinessDays} business days</strong>, and
                may ask for more photos or details, or arrange for the product to be collected.
              </p>
              <p>
                If we approve your request, we will either send a replacement or refund you, whichever you prefer where
                both are possible. If the problem was caused by us or the courier, we cover the cost of any collection
                and of sending a replacement. If we can&apos;t approve it, we will explain why.
              </p>
            </>
          ),
        },
        {
          id: "refunds",
          title: "How refunds are paid",
          content: (
            <>
              <ul>
                <li>
                  <strong>Online payments</strong> (card, UPI, net banking or wallet, processed by Razorpay) are refunded
                  to the same account or card you paid with. We start the refund within{" "}
                  {p.refundStartBusinessDays} business days of approving it. Banks usually take{" "}
                  {p.refundCreditBusinessDays} business days to show it in your account.
                </li>
                <li>
                  <strong>Cash on Delivery orders</strong> are refunded by bank transfer or UPI to an account you give us.
                  We send the refund within {p.refundStartBusinessDays} business days of approving it and receiving your
                  account details.
                </li>
                <li>Refunds are made in Indian Rupees, for the amount you paid for the affected items, and the shipping charge if the whole order is affected.</li>
              </ul>
              <p>
                If an approved refund hasn&apos;t reached you after {p.refundCreditBusinessDays} business days, contact us
                with your order reference and we will follow it up with the bank or Razorpay.
              </p>
            </>
          ),
        },
        {
          id: "bulk",
          title: "Bulk and export orders",
          content: (
            <p>
              Cancellations, quality claims and refunds for bulk and export orders follow the terms agreed in the quotation
              or sales contract for that order, including any agreed inspection and claim periods. Where the contract says
              nothing on a point, this policy applies. See also our <Link href="/shipping-policy">Shipping &amp; Delivery Policy</Link>.
            </p>
          ),
        },
        {
          id: "complaints",
          title: "Complaints",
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
