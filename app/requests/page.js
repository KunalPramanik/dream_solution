import { Head } from "../../components/UI";
import RequestForms from "../../components/RequestForms";
export const metadata = {
  title: "Requests – M/S Dream Solutions",
  description:
    "Submit CCTV repair requests, system upgrades, technician applications, and partner inquiries to M/S Dream Solutions.",
};
export default function P() {
  return (
    <section>
      <Head
        k="REQUESTS"
        t="The right support, one request away."
        p="Repairs, system changes, technician applications, and institutional / partner inquiries."
      />
      <RequestForms />
    </section>
  );
}
