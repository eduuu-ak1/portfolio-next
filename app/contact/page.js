import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Send a message to Edu Nitre, AI Specialist",
  description: "Tell Edu Nitre what you still do by hand and find out if AI can take it over.",
};

export default function ContactPage() {
  return (
    <main>
      <section className="grid grid-cols-1 gap-14 px-[22px] pb-28 pt-32 md:px-[6vw] md:pt-40 lg:grid-cols-2">
        <div>
          <h1 className="max-w-xl text-[clamp(2.2rem,4.5vw,4rem)] text-ink">What do you still do by hand?</h1>
          <p className="mt-7 max-w-md text-lg text-ink-soft">
            Tell me what it is and where it slows you down. I will tell you honestly if AI can take it over, and what
            that would take.
          </p>
          <p className="mt-6 text-lg text-ink-soft">
            You can also{" "}
            <a href="mailto:edunitre24@gmail.com" className="font-semibold text-ink underline underline-offset-4">
              email me
            </a>{" "}
            or find me on{" "}
            <a
              href="https://www.linkedin.com/in/edu-demayo-nitre-314478360/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink underline underline-offset-4"
            >
              LinkedIn
            </a>
            .
          </p>
        </div>
        <ContactForm />
      </section>
      <Footer />
    </main>
  );
}
