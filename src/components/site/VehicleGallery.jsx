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
      className="flex h-full w-full items-center justify-center bg-primary text-primary-foreground"
    >
      <span className="text-[14px] font-semibold">Ouvrir la vidéo</span>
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
      <div className="flex aspect-[3/2] w-full items-center justify-center rounded-[20px] bg-muted">
        <span className="text-[14px] text-muted-foreground">Photo à venir</span>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-muted sm:aspect-[3/2]">
        {current.type === "photo" ? (
          <Image src={current.url} alt={title} className="h-full w-full object-cover" />
        ) : (
          <VideoFrame url={current.url} title={`${title} — vidéo`} />
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {items.slice(0, 5).map((item, itemIndex) => {
            const active = itemIndex === index;
            const thumbnail = item.type === "video" ? videoThumbnail(item.url) : item.url;

            return (
              <button
                key={`${item.url}-${itemIndex}`}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className={`relative aspect-[3/2] w-[92px] shrink-0 overflow-hidden rounded-xl ${
                  active ? "ring-2 ring-primary" : "opacity-80 transition-opacity hover:opacity-100"
                }`}
              >
                {thumbnail ? (
                  <Image
                    src={thumbnail}
                    alt={`${title} — ${item.type === "video" ? "vidéo" : "photo"} ${itemIndex + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-primary text-primary-foreground">
                    <Play className="h-4 w-4" />
                  </span>
                )}
                {item.type === "video" && (
                  <span className="absolute inset-0 flex items-center justify-center bg-primary/30">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-card/90">
                      <Play className="h-3.5 w-3.5 text-primary" />
                    </span>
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