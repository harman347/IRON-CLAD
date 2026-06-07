import { Loader } from "@/sections/Loader";
import { Hero } from "@/sections/Hero";
import { TrustBar } from "@/sections/TrustBar";
import { StormScroll } from "@/sections/StormScroll";
import { Services } from "@/sections/Services";
import { Process } from "@/sections/Process";
import { WhyUs } from "@/sections/WhyUs";
import { BeforeAfter } from "@/sections/BeforeAfter";
import { ServiceArea } from "@/sections/ServiceArea";
import { Reviews } from "@/sections/Reviews";
import { QuoteForm } from "@/sections/QuoteForm";

export default function HomePage() {
  return (
    <>
      <Loader />
      <Hero />
      <TrustBar />
      <StormScroll />
      <Services />
      <Process />
      <WhyUs />
      <BeforeAfter />
      <ServiceArea />
      <Reviews />
      <QuoteForm />
    </>
  );
}
