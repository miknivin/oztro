import Link from "next/link";
import { ContactDetails, LegalPage } from "../LegalPage";
import { business, deliveryWindow, policy } from "../../../data/business";

export function ShippingPolicy() {
  return (
    <LegalPage
      path="/shipping-policy"
      title="Shipping & Delivery Policy"
      updated={policy.updated}
      intro={
        <p>
          How and when orders placed on this website are delivered. It applies to retail orders from our shop. Bulk and
          export orders are covered in their own section below.
        </p>
      }
      summary={
        <ul>
          <li>
            Most orders arrive within <strong>{deliveryWindow}</strong> of being confirmed.
          </li>
          <li>You get the courier name and tracking number as soon as your order is dispatched.</li>
          <li>The shipping charge is shown at checkout, or confirmed with you before dispatch.</li>
          <li>Delivery times for bulk orders depend on the quantity and the distance, and are agreed for each order.</li>
        </ul>
      }
      sections={[
        {
          id: "delivery-time",
          title: "Delivery time",
          content: (
            <>
              <p>
                Most orders are delivered within <strong>{deliveryWindow}</strong> of being confirmed. The time depends on
                where you are: metro cities are usually at the shorter end, and remote areas, hill regions and islands may
                take longer.
              </p>
              <p>
                Delivery can also be delayed by things outside our control, such as courier delays, bad weather, strikes,
                public holidays or local restrictions. If your order is going to be late, we will let you know.
              </p>
            </>
          ),
        },
        {
          id: "confirmation-dispatch",
          title: "Order confirmation and dispatch",
          content: (
            <>
              <p>
                After you place an order, we check it and confirm it with you by email or phone. We may call to confirm
                Cash on Delivery orders before we dispatch them. Your order is then packed at our facility in{" "}
                {business.address.city}, {business.address.state}, and handed to our courier partner.
              </p>
              <p>
                Once it has left us, we send you the courier&apos;s name and the tracking number so you can follow it.
                Orders are dispatched on working days ({business.workingDays.toLowerCase()}).
              </p>
            </>
          ),
        },
        {
          id: "areas",
          title: "Where we deliver",
          content: (
            <>
              <p>We deliver retail orders to addresses across India.</p>
              <p>
                We also accept retail orders for addresses outside India. For these, the shipping charge, the delivery
                time and any customs duties or import taxes depend on the destination. We confirm all of them with you
                before we dispatch. Duties and taxes charged by the destination country are paid by the buyer unless we
                agree otherwise in writing.
              </p>
            </>
          ),
        },
        {
          id: "charges",
          title: "Shipping charges",
          content: (
            <>
              <p>
                The shipping charge for your order is shown at checkout before you place it. Where checkout shows it as{" "}
                <strong>“To be confirmed”</strong>, we tell you the exact amount before dispatch. If you don&apos;t want to
                go ahead at that price, you can cancel free of charge.
              </p>
            </>
          ),
        },
        {
          id: "receiving",
          title: "Receiving your order",
          content: (
            <>
              <ul>
                <li>
                  Please check the parcel when it arrives. If the outer box is visibly damaged, opened or wet, you can
                  refuse it, or accept it and note the damage with the delivery person.
                </li>
                <li>
                  Report any damaged, wrong or missing items within <strong>{policy.reportProblemHours} hours</strong> of
                  delivery. Our <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link> explains what happens
                  next.
                </li>
                <li>
                  If the courier can&apos;t deliver, for example because the address is incomplete or nobody is available,
                  they will try again or contact you. If the parcel comes back to us, we contact you to arrange another
                  delivery or a refund.
                </li>
                <li>Please make sure your address, PIN code and phone number are correct when you order.</li>
              </ul>
            </>
          ),
        },
        {
          id: "bulk",
          title: "Bulk and export orders",
          content: (
            <>
              <p>
                Bulk orders are arranged through a <Link href="/contact">bulk enquiry</Link>, not the shop. Their delivery
                time <strong>depends on the size of the order and the distance</strong>: the quantity, the destination,
                the mode of transport (road, air or sea freight), and the time needed for export documentation,
                certification and inspections.
              </p>
              <p>
                We agree the delivery schedule, the shipping terms (Incoterms), and who pays for freight, insurance,
                duties and taxes in the quotation or sales contract for each order. Those agreed terms apply in place of
                this policy.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          title: "Questions about a delivery",
          content: (
            <>
              <p>Contact us with your order reference and we will help.</p>
              <ContactDetails />
            </>
          ),
        },
      ]}
    />
  );
}
