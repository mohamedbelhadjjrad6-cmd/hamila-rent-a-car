import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitReview } from "@/lib/server-fns";

export default function ReviewForm({ onPublished }) {
  const router = useRouter();
  const send = useServerFn(submitReview);
  const [authorName, setAuthorName] = useState("");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (authorName.trim().length < 2) {
      setError("Merci d'indiquer votre nom.");
      return;
    }
    if (comment.trim().length < 10) {
      setError("Votre avis doit contenir au moins 10 caractères.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await send({
        data: {
          author_name: authorName.trim(),
          city: city.trim(),
          rating,
          comment: comment.trim(),
        },
      });
      if (!result?.ok) {
        setError(result?.error || "Impossible de publier cet avis.");
        return;
      }
      setAuthorName("");
      setCity("");
      setRating(5);
      setComment("");
      setSuccess(true);
      await router.invalidate();
      onPublished?.();
    } catch {
      setError("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 border border-border bg-card p-6 md:p-8">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <Label htmlFor="review-author" className="label-mono text-[10px]">
            Votre nom *
          </Label>
          <Input
            id="review-author"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Ex. Ahmed B."
            maxLength={60}
            required
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="review-city" className="label-mono text-[10px]">
            Ville (optionnel)
          </Label>
          <Input
            id="review-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ex. Tunis, Sousse..."
            maxLength={60}
            className="mt-2"
          />
        </div>
      </div>

      <div className="mt-5">
        <span className="label-mono block text-[10px]">Votre note *</span>
        <div className="mt-2 flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={`h-5 w-5 ${value <= rating ? "fill-brand text-brand" : "text-muted-foreground/40"}`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <Label htmlFor="review-comment" className="label-mono text-[10px]">
          Votre avis *
        </Label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Partagez votre expérience avec HAMILA RENT A CAR..."
          maxLength={400}
          rows={3}
          required
          className="mt-2"
        />
      </div>

      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      {success ? (
        <p className="mt-4 text-sm font-medium text-foreground">
          Merci ! Votre avis a bien été publié.
        </p>
      ) : null}

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">
          Un seul avis par client. Les avis contenant des liens, insultes ou numéros sont refusés automatiquement.
        </p>
        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Vérification…
            </>
          ) : (
            "Publier mon avis"
          )}
        </Button>
      </div>
    </form>
  );
}