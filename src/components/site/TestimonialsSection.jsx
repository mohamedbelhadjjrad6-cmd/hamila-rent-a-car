import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReviewForm from "@/components/site/ReviewForm";

function Stars({ rating = 5 }) {
  const count = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div className="flex items-center gap-1 text-brand" aria-label={`Note ${count} sur 5`}>
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          className={`h-3.5 w-3.5 ${index <= count ? "fill-current" : "text-muted-foreground/30"}`}
          strokeWidth={index <= count ? 0 : 1.5}
        />
      ))}
    </div>
  );
}

export default function TestimonialsSection({ reviews = [] }) {
  const [showForm, setShowForm] = useState(false);

  return (
    <section className="border-t border-border">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label-mono text-[10px]">Témoignages</p>
            <h2 className="mt-4 max-w-3xl font-display text-[clamp(2.5rem,5vw,4.5rem)] font-semibold uppercase leading-[0.92] tracking-[0.01em] text-foreground">
              Avis de nos clients
            </h2>
          </div>
          <Button
            type="button"
            variant={showForm ? "outline" : "default"}
            onClick={() => setShowForm((open) => !open)}
          >
            {showForm ? "Fermer le formulaire" : "Laisser un avis"}
          </Button>
        </div>

        {showForm ? <ReviewForm onPublished={() => setShowForm(false)} /> : null}

        {reviews.length === 0 ? (
          <div className="mt-12 border border-border bg-card px-6 py-12 text-center">
            <p className="font-body text-sm text-muted-foreground">
              Aucun avis publié pour le moment. Soyez le premier à partager votre expérience avec HAMILA RENT A CAR.
            </p>
            {!showForm ? (
              <Button type="button" className="mt-5" onClick={() => setShowForm(true)}>
                Publier le premier avis
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="mt-12 grid gap-px bg-border md:grid-cols-3">
            {reviews.map((item) => (
              <figure
                key={item.id}
                className="flex flex-col bg-background px-5 py-10 md:px-8 md:py-12"
              >
                <Stars rating={item.rating} />
                <blockquote className="mt-6 flex-1 text-sm leading-relaxed text-foreground md:text-[15px]">
                  « {item.comment} »
                </blockquote>
                <figcaption className="mt-8 border-t border-border pt-5">
                  <p className="font-body text-sm font-medium text-foreground">{item.author_name}</p>
                  {item.city ? <p className="label-mono mt-2 text-[10px]">{item.city}</p> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}