import { useState } from "react";
import { Image } from "@/components/ui/image";

export default function VehicleGallery({ photos = [], title }) {
  const [index, setIndex] = useState(0);
  const current = photos[index];

  if (!photos.length) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center border border-border/70 bg-secondary">
        <span className="label-mono text-[10px]">Photo à venir</span>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-border/70 bg-secondary">
        <Image src={current} alt={title} className="h-full w-full object-cover" />
      </div>

      {photos.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {photos.map((photo, photoIndex) => (
            <button
              key={`${photo}-${photoIndex}`}
              type="button"
              onClick={() => setIndex(photoIndex)}
              className={
                photoIndex === index
                  ? "aspect-[4/3] overflow-hidden border border-foreground"
                  : "aspect-[4/3] overflow-hidden border border-border/70 opacity-70 transition-opacity hover:opacity-100"
              }
            >
              <Image src={photo} alt={`${title} — photo ${photoIndex + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}