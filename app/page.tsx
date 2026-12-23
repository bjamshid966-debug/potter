import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Facts from "@/components/Facts";
import Catalog from "@/components/Catalog";
import Workshops from "@/components/Workshops";
import Process from "@/components/Process";
import Care from "@/components/Care";
import Faq from "@/components/Faq";
import Order from "@/components/Order";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Facts />
        <Catalog />
        <Workshops />
        <Process />
        <Care />
        <Faq />
        <Order />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
