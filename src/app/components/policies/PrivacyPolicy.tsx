import { ContactDetails, GrievanceOfficer, LegalPage } from "../LegalPage";
import { business, policy } from "../../../data/business";
import { CODE_MINUTES, SESSION_DAYS } from "../../../data/account";

export function PrivacyPolicy() {
  return (
    <LegalPage
      path="/privacy-policy"
      title="Privacy Policy"
      updated={policy.updated}
      intro={
        <p>
          What personal data {business.legalName} collects through this website, why, who it is shared with, and the
          choices you have. We collect only what we need to answer enquiries and deliver orders, and we never sell it.
        </p>
      }
      sections={[
        {
          id: "who-we-are",
          title: "Who we are",
          content: (
            <p>
              This website is run by <strong>{business.legalName}</strong> (“{business.brand}”, “we”, “us”), a spice
              exporter based in {business.address.city}, {business.address.state}, India. We decide how your personal data
              is used and are responsible for it under the Digital Personal Data Protection Act, 2023 and the Information
              Technology Act, 2000. Our contact details are at the end of this policy.
            </p>
          ),
        },
        {
          id: "what-we-collect",
          title: "What we collect",
          content: (
            <ul>
              <li>
                <strong>When you send an enquiry</strong> (the Contact form or a bulk enquiry): your name, company, email
                address, phone number, country, the products and quantities you are interested in, and your message.
              </li>
              <li>
                <strong>When you sign in:</strong> your email address, to which we send a one-time sign-in code, and your
                IP address, which we use to limit repeated sign-in attempts. There is no password.
              </li>
              <li>
                <strong>When you place an order:</strong> your name, email address, phone number, delivery address,
                company name and GSTIN if you give them, delivery instructions, and the details of your order.
              </li>
              <li>
                <strong>When you pay online:</strong> payments are handled by our payment partner, Razorpay. You enter
                your card, UPI or bank details on Razorpay&apos;s secure checkout, not on our website. We receive only
                the payment status, the transaction reference and the payment method. We never see or store your full
                card number, CVV, UPI PIN or banking password.
              </li>
              <li>
                <strong>When you subscribe to our newsletter:</strong> your email address.
              </li>
              <li>
                <strong>When you browse:</strong> like any website, our hosting provider automatically records technical
                details such as your IP address, browser type and the pages you request. These are used to keep the site
                secure and working.
              </li>
            </ul>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          content: (
            <p>
              This website does not use advertising or analytics cookies, and does not track you across other websites.
              When you sign in, we set two cookies on that device, for up to {SESSION_DAYS} days: one keeps you signed in,
              and the other only tells our pages that you are, so they know whether to show the sign-in window. They are
              needed for your account and the checkout to work, hold no tracking information, and are removed when you
              sign out. When you pay online, Razorpay may set cookies that its checkout needs to work and to prevent
              fraud. The videos on our website are hosted on YouTube: nothing is loaded from YouTube until you press
              play on one, and once you do, YouTube (Google) may set cookies or store data on your device under its own privacy
              policy. If we start using analytics, we will update this policy first.
            </p>
          ),
        },
        {
          id: "how-we-use",
          title: "How we use your data",
          content: (
            <>
              <ul>
                <li>to reply to your enquiry and prepare quotations;</li>
                <li>to process, deliver and support your order, including returns and refunds;</li>
                <li>to contact you about your order by email, phone, SMS or WhatsApp;</li>
                <li>to issue invoices and keep the accounting and tax records Indian law requires;</li>
                <li>to send our newsletter, only if you subscribed to it;</li>
                <li>to keep the website secure and to prevent fraud and misuse.</li>
              </ul>
              <p>
                We use your data on the basis of your consent, which you give when you submit a form or place an order,
                and where the law requires or allows us to.
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          title: "Who we share it with",
          content: (
            <>
              <p>We share your data only as far as needed, and only with:</p>
              <ul>
                <li>
                  <strong>courier and logistics partners</strong>, who receive your name, address and phone number to
                  deliver your order;
                </li>
                <li>
                  <strong>Razorpay</strong>, our payment partner, which processes online payments under its own privacy
                  policy;
                </li>
                <li>
                  <strong>service providers</strong> that host our website and database and send our emails, bound to keep
                  it confidential and use it only for us;
                </li>
                <li>
                  <strong>for bulk and export orders</strong>, freight forwarders, customs brokers and inspection agencies
                  that handle the shipment;
                </li>
                <li>
                  <strong>our accountants and auditors</strong>, and <strong>government authorities</strong> when the law
                  requires it.
                </li>
              </ul>
              <p>We do not sell, rent or trade your personal data, and we do not share it for advertising.</p>
            </>
          ),
        },
        {
          id: "storage",
          title: "Where it is stored and for how long",
          content: (
            <>
              <p>
                Some of our service providers store data on servers outside India. We use providers that protect it with
                industry-standard security, and we transfer data only as Indian law allows.
              </p>
              <p>
                We keep your data only as long as we need it for the purposes above. Order and invoice records are kept for
                as long as Indian tax and accounting laws require. Your account keeps your email address and the contact
                details and delivery address you saved last, at checkout or under My account, and is linked to your orders.
                It is kept while you use it; ask us to delete it at any time. Sign-in codes are deleted once used or after
                {CODE_MINUTES} minutes, and records of sign-in attempts after 15 minutes. Enquiries are kept while we are in
                discussion with you and for a reasonable time afterwards. Newsletter subscriptions are kept until you unsubscribe.
              </p>
            </>
          ),
        },
        {
          id: "security",
          title: "How we protect it",
          content: (
            <p>
              This website uses HTTPS encryption. Access to customer data is limited to the staff who need it to handle your
              enquiry or order. No system is completely secure, but if a breach affects your data, we will inform you and
              the authorities as the law requires.
            </p>
          ),
        },
        {
          id: "your-rights",
          title: "Your rights",
          content: (
            <>
              <p>Under the Digital Personal Data Protection Act, 2023, you can ask us to:</p>
              <ul>
                <li>tell you what personal data we hold about you and how we use it;</li>
                <li>correct or update it (you can change your saved details yourself, under My account);</li>
                <li>delete it, except where we must keep it by law (for example, invoice records);</li>
                <li>stop using it for something you consented to, such as the newsletter;</li>
                <li>let someone you nominate exercise these rights on your behalf.</li>
              </ul>
              <p>
                Email us at <a href={`mailto:${business.email}`}>{business.email}</a>. We may ask you to confirm your
                identity first. You can unsubscribe from the newsletter at any time by replying to it or emailing us. If you
                are not satisfied with our answer, you can complain to the Data Protection Board of India.
              </p>
            </>
          ),
        },
        {
          id: "children",
          title: "Children",
          content: (
            <p>
              This website is not meant for anyone under 18. We do not knowingly collect personal data from children. If you
              believe a child has given us their data, contact us and we will delete it.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to this policy",
          content: (
            <p>
              We may update this policy from time to time. The date at the top shows when it last changed. If we make an
              important change, we will make it clear on this website.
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
