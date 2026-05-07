import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export const ImageThumb = ({ src, label, isVideo = false }: { src: string; label: string; isVideo?: boolean }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <div className="relative w-8 h-8 rounded overflow-hidden border bg-muted shrink-0 cursor-pointer">
        {isVideo ? (
          <video
            src={src}
            muted
            preload="metadata"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLVideoElement).style.display = "none";
            }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={label}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        )}
      </div>
    </TooltipTrigger>
    <TooltipContent side="right" className="p-2">
      <p className="text-[10px] font-medium mb-1">{label}</p>
      {isVideo ? (
        <video
          src={src}
          muted
          controls
          preload="metadata"
          className="w-48 h-48 object-contain rounded"
          onError={(e) => {
            (e.target as HTMLVideoElement).style.display = "none";
          }}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={label}
          className="w-48 h-48 object-contain rounded"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      )}
    </TooltipContent>
  </Tooltip>
);
