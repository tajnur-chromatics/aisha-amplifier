"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Trash2, RotateCcw, FlipHorizontal, FlipVertical } from "lucide-react";
import { useImageFeature } from "@/features/image-editor/features/image/hooks/use-image-feature";

export function ImageProperties() {
  const { selectedImage, selectedImageId, updateImage, deleteImage } =
    useImageFeature();

  if (!selectedImage || !selectedImageId) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">No image selected</p>
      </div>
    );
  }

  const handleNameChange = (name: string) => {
    updateImage(selectedImageId, { name });
  };

  const handleVisibilityToggle = () => {
    updateImage(selectedImageId, { visible: !selectedImage.visible });
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${selectedImage.name}"?`)) {
      deleteImage(selectedImageId);
    }
  };

  // Get current values with defaults
  const opacity = selectedImage.opacity !== undefined ? selectedImage.opacity : 1;
  const rotation = selectedImage.rotation || 0;
  const scaleX = selectedImage.scaleX || 1;
  const scaleY = selectedImage.scaleY || 1;
  const filters = selectedImage.filters || {};

  return (
    <div className="space-y-4">
      {/* Image Name */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Image Name
        </label>
        <Input
          value={selectedImage.name}
          onChange={(e) => handleNameChange(e.target.value)}
          className="h-8"
        />
      </div>

      <Separator />

      {/* Opacity Slider */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-medium text-muted-foreground">
            Opacity
          </label>
          <span className="text-xs text-muted-foreground">
            {(opacity * 100).toFixed(0)}%
          </span>
        </div>
        <Slider
          value={[opacity]}
          onValueChange={([value]) =>
            updateImage(selectedImageId, { opacity: value })
          }
          min={0}
          max={1}
          step={0.01}
          className="w-full"
        />
      </div>

      <Separator />

      {/* Rotation Slider */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-medium text-muted-foreground">
            Rotation
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{rotation.toFixed(0)}°</span>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0"
              onClick={() => updateImage(selectedImageId, { rotation: 0 })}
            >
              <RotateCcw className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <Slider
          value={[rotation]}
          onValueChange={([value]) =>
            updateImage(selectedImageId, { rotation: value })
          }
          min={-180}
          max={180}
          step={1}
          className="w-full"
        />
      </div>

      <Separator />

      {/* Position Inputs */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Position
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Input
              type="number"
              placeholder="X"
              value={selectedImage.x.toFixed(0)}
              onChange={(e) =>
                updateImage(selectedImageId, { x: parseFloat(e.target.value) || 0 })
              }
              className="h-8"
            />
          </div>
          <div>
            <Input
              type="number"
              placeholder="Y"
              value={selectedImage.y.toFixed(0)}
              onChange={(e) =>
                updateImage(selectedImageId, { y: parseFloat(e.target.value) || 0 })
              }
              className="h-8"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Size Inputs */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Size</label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Input
              type="number"
              placeholder="Width"
              value={selectedImage.width.toFixed(0)}
              onChange={(e) =>
                updateImage(selectedImageId, {
                  width: parseFloat(e.target.value) || 10,
                })
              }
              className="h-8"
            />
          </div>
          <div>
            <Input
              type="number"
              placeholder="Height"
              value={selectedImage.height.toFixed(0)}
              onChange={(e) =>
                updateImage(selectedImageId, {
                  height: parseFloat(e.target.value) || 10,
                })
              }
              className="h-8"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Flip Controls */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Flip</label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              updateImage(selectedImageId, { scaleX: scaleX * -1 })
            }
          >
            <FlipHorizontal className="h-4 w-4 mr-2" />
            Horizontal
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              updateImage(selectedImageId, { scaleY: scaleY * -1 })
            }
          >
            <FlipVertical className="h-4 w-4 mr-2" />
            Vertical
          </Button>
        </div>
      </div>

      <Separator />

      {/* Effects Section */}
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground">
          Effects
        </label>

        {/* Brightness */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs text-muted-foreground">Brightness</label>
            <span className="text-xs text-muted-foreground">
              {((filters.brightness || 0) * 100).toFixed(0)}
            </span>
          </div>
          <Slider
            value={[filters.brightness || 0]}
            onValueChange={([value]) =>
              updateImage(selectedImageId, {
                filters: { ...filters, brightness: value },
              })
            }
            min={-1}
            max={1}
            step={0.01}
            className="w-full"
          />
        </div>

        {/* Contrast */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs text-muted-foreground">Contrast</label>
            <span className="text-xs text-muted-foreground">
              {(filters.contrast || 0).toFixed(0)}
            </span>
          </div>
          <Slider
            value={[filters.contrast || 0]}
            onValueChange={([value]) =>
              updateImage(selectedImageId, {
                filters: { ...filters, contrast: value },
              })
            }
            min={-100}
            max={100}
            step={1}
            className="w-full"
          />
        </div>

        {/* Blur */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs text-muted-foreground">Blur</label>
            <span className="text-xs text-muted-foreground">
              {(filters.blur || 0).toFixed(0)}
            </span>
          </div>
          <Slider
            value={[filters.blur || 0]}
            onValueChange={([value]) =>
              updateImage(selectedImageId, {
                filters: { ...filters, blur: value },
              })
            }
            min={0}
            max={40}
            step={1}
            className="w-full"
          />
        </div>

        {/* Grayscale */}
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground">Grayscale</label>
          <Switch
            checked={filters.grayscale || false}
            onCheckedChange={(checked) =>
              updateImage(selectedImageId, {
                filters: { ...filters, grayscale: checked },
              })
            }
          />
        </div>
      </div>

      <Separator />

      {/* Visibility Toggle */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-muted-foreground">
          Visible
        </label>
        <Switch
          checked={selectedImage.visible}
          onCheckedChange={handleVisibilityToggle}
        />
      </div>

      <Separator />

      {/* Delete Button */}
      <Button
        variant="destructive"
        size="sm"
        className="w-full"
        onClick={handleDelete}
      >
        <Trash2 className="h-4 w-4 mr-2" />
        Delete Image
      </Button>
    </div>
  );
}
