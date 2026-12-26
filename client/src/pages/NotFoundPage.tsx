import ButtonLink from "../components/ui/ButtonLink";

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[55vh] flex-col items-center justify-center text-center">
      <h1 className="font-pixel text-8xl text-lavender">404</h1>

      <p className="mt-4 text-xl text-starlight">You got lost in the night.</p>

      <div className="mt-8">
        <ButtonLink to="/">Return Home</ButtonLink>
      </div>
    </section>
  );
}
