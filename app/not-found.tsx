import Link from "next/link";
import SakuraFlower from "./components/SakuraFlower";
import SiteHeader from "./components/SiteHeader";
import Text from "./components/Text";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="sakura-page px-5 py-16 text-center">
        <SakuraFlower face className="mx-auto w-40" />
        <h1 className="mt-6 text-2xl font-black text-stone-950 md:text-4xl">
          <Text k="notFoundTitle" />
        </h1>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-rose-700 px-7 py-3.5 font-black text-white"
        >
          <Text k="goHome" />
        </Link>
      </main>
    </>
  );
}
