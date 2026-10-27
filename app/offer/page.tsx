import { redirect } from "next/navigation";

/** Keep old ad/offer links working while using the combined Test Demo landing page. */
export default function OfferRedirect(): never {
  redirect("/demo");
}
