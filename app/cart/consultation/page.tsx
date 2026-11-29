import { CartContents } from "../Cart";

export const metadata = { title: "Consultation preview | prsonal." };

export default function ConsultationPreview() {
  return <main className="wrap band">
    <div className="blog-article">
      <header><p className="eyebrow">Demo cart</p><h1>Consultation preview</h1></header>
      <p>In the live experience, you&rsquo;d continue to the telehealth provider to start your consultation.</p>
      <p>This demo uses fictional plans. No consultation request is sent and no payment is taken.</p>
      <CartContents preview />
    </div>
  </main>;
}
