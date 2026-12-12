import Image from "next/image";
import Link from "next/link";
import Footer from "./Footer";
import FavoriteSong from "./FavoriteSong";

const FACTS = [
  ["3", "AI automations shipped"],
  ["3", "AI providers used"],
  ["1", "game made alone"],
  ["2026", "BSIT graduate"],
];

export default function AboutContent() {
  return (
    <main>
      <section className="grid grid-cols-1 items-center gap-14 px-[22px] pb-20 pt-32 md:grid-cols-[3fr_2fr] md:px-[6vw] md:pt-40">
        <div>
          <h1 className="max-w-xl text-[clamp(2.2rem,4.5vw,4rem)] text-ink">I make things that work on their own</h1>
          <p className="mt-7 max-w-xl text-lg text-ink-soft">
            I&apos;m Edu, an AI Specialist and BSIT graduate from General Santos City, Philippines. I build AI
            automations for small and service businesses: they read the email, sort the leads and send the follow-up.
          </p>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">
            I also make games and animation. I started with a 2D game that teaches programming, and I still build the
            apps and screens around my AI work myself.
          </p>

          <dl className="mt-10 grid max-w-xl grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
            {FACTS.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-sm text-ink-soft">{label}</dt>
                <dd className="font-display text-3xl text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="row mt-10">
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="btn">
              View resume
            </a>
            <a href="https://github.com/eduuu-ak1" target="_blank" rel="noopener noreferrer" className="btn btn-line">
              View GitHub
            </a>
          </div>
        </div>

        <div className="group relative mx-auto aspect-4/5 w-full max-w-sm overflow-hidden bg-bg-alt">
          <Image
            src="/aboutme.png"
            alt="Edu Nitre"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 384px"
            className="object-cover transition-opacity duration-500 group-hover:opacity-0"
          />
          <Image
            src="/profile.png"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 384px"
            className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        </div>
      </section>

      <section className="px-[22px] py-16 md:px-[6vw]">
        <h2 className="mb-8 max-w-lg text-3xl text-ink">On repeat while I build</h2>
        <FavoriteSong />
      </section>

      <section className="px-[22px] pb-28 pt-16 md:px-[6vw]">
        <h2 className="max-w-lg text-3xl text-ink md:text-5xl">Got something in mind?</h2>
        <Link href="/contact" className="btn mt-8">
          Send a message
        </Link>
      </section>

      <Footer />
    </main>
  );
}
