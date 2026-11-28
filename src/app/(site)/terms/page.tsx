import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of sale" };

export default function Page() {
  return (
    <LegalPage
      title="Terms of sale"
      updated="November 2026"
      sections={[
        ["Prices", ["Online prices are in Bangladeshi taka (BDT). Equipment marked “price on request” is quoted individually because import costs follow the exchange rate; a written quote states how long its price is valid."]],
        ["Orders and payment", ["Online orders are paid cash on delivery. We confirm every order by phone before dispatch and may cancel an order we cannot verify or fulfil."]],
        ["Equipment sales", ["Commercial machines are sold on the terms of the written quote, which sets out delivery, installation, training and warranty. The manufacturer’s warranty is honoured locally by Smith’s."]],
        ["Training and rental", ["Course bookings are confirmed by phone; seats are held once confirmed. Rental terms, deposits and damage cover are set out in the rental agreement."]],
      ]}
    />
  );
}
