import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Camera, X } from "lucide-react";
import type { Photo } from "@shared/schema";

interface PhotoGalleryProps {
  photos: Photo[];
  onAddPhoto?: () => void;
  onRemovePhoto?: (id: string) => void;
  editable?: boolean;
}

export function PhotoGallery({
  photos,
  onAddPhoto,
  onRemovePhoto,
  editable = false,
}: PhotoGalleryProps) {
  if (photos.length === 0 && !editable) {
    return (
      <Card className="p-8 flex flex-col items-center justify-center text-center">
        <Camera className="h-12 w-12 text-muted-foreground/50 mb-3" />
        <p className="text-muted-foreground">No progress photos yet</p>
        <p className="text-sm text-muted-foreground">
          Start tracking your journey by adding photos
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3" data-testid="photo-gallery">
      {editable && (
        <button
          onClick={onAddPhoto}
          className="aspect-square rounded-lg border-2 border-dashed border-muted-foreground/25 flex flex-col items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors"
          data-testid="button-add-photo"
        >
          <Plus className="h-8 w-8 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Add Photo</span>
        </button>
      )}
      
      {photos.map((photo) => (
        <div
          key={photo.id}
          className="group relative aspect-square rounded-lg overflow-hidden bg-muted"
          data-testid={`photo-${photo.id}`}
        >
          <img
            src={photo.url}
            alt={photo.caption || "Progress photo"}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="absolute bottom-0 left-0 right-0 p-3">
              <p className="text-white text-sm font-medium">
                {new Date(photo.date).toLocaleDateString()}
              </p>
              {photo.caption && (
                <p className="text-white/80 text-xs line-clamp-1">{photo.caption}</p>
              )}
            </div>
          </div>
          {editable && onRemovePhoto && (
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => onRemovePhoto(photo.id)}
              data-testid={`button-remove-photo-${photo.id}`}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
