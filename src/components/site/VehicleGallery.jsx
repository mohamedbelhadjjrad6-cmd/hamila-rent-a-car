import { useState } from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { isDirectVideo, videoEmbedUrl, videoThumbnail } from "@/lib/video";

function VideoFrame({ url, title }) {
  const embed = videoEmbedUrl(url);

  if (embed) {
    return (
      <iframe
        src={embed}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="h-full w-full"
      />
    );
  }

  if (isDirectVideo(url)) {
    return <video src={url} controls playsInline className="h-full w-full bg-black object-contain" />;
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex h-full w-full items-center justify-center bg-foreground text-background"
    >
      <span className="font-mono text-[11px] uppercase tracking-[0.2em]">Ouvrir la vidéo</span>
    </a>
  );
}

export default function VehicleGallery({ photos = [], videos = [], title }) {
  const items = [
    ...photos.map((url) => ({ type: "photo", url })),
    ...videos.map((url) => ({ type: "video", url })),
  ];
  const [index, setIndex] = useState(0);
  const current = items[index] ?? items[0];

  if (!items.length) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center border border-border/70 bg-secondary">
        <span className="label-mono text-[10px]">Photo à venir</span>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-border/70 bg-secondary">
        {current.type === "photo" ? (
          <Image src={current.url} alt={title} className="h-full w-full object-cover" />
        ) : (
          <VideoFrame url={current.url} title={`${title} — vidéo`} />
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {items.map((item, itemIndex) => {
            const active = itemIndex === index;
            const thumbnail = item.type === "video" ? videoThumbnail(item.url) : item.url;

            return (
              <button
                key={`${item.url}-${itemIndex}`}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className={
                  active
                    ? "relative aspect-[4/3] overflow-hidden border border-foreground"
                    : "relative aspect-[4/3] overflow-hidden border border-border/70 opacity-70 transition-opacity hover:opacity-100"
                }
              >
                {thumbnail ? (
                  <Image
                    src={thumbnail}
                    alt={`${title} — ${item.type === "video" ? "vidéo" : "photo"} ${itemIndex + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-foreground text-background">
                    <Play className="h-4 w-4" />
                  </span>
                )}
                {item.type === "video" && (
                  <span className="absolute inset-0 flex items-center justify-center bg-foreground/35">
                    <Play className="h-5 w-5 text-background" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}