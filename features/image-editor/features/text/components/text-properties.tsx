"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Bold, Italic, Check, ChevronsUpDown } from "lucide-react";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTextFeature } from "@/features/image-editor/features/text/hooks/use-text-feature";
import { loadGoogleFont } from "@/features/image-editor/features/text/utils/font-loader";
import googleFontsData from "@/assets/json/google-fonts.json";

// System fonts that don't need loading
const SYSTEM_FONTS = [
  "Arial",
  "Helvetica",
  "Times New Roman",
  "Georgia",
  "Verdana",
  "Courier New",
  "Comic Sans MS",
  "Impact",
];

export function TextProperties() {
  const { selectedText, updateText } = useTextFeature();
  const [open, setOpen] = useState(false);
  const [loadingFont, setLoadingFont] = useState(false);

  if (!selectedText) return null;

  // Get all fonts (system + Google fonts)
  const allFonts = useMemo(() => {
    return [...SYSTEM_FONTS, ...googleFontsData["font-names"]];
  }, []);

  // Load font when selected
  const handleFontChange = async (fontFamily: string) => {
    setLoadingFont(true);
    try {
      // Only load if it's not a system font
      if (!SYSTEM_FONTS.includes(fontFamily)) {
        await loadGoogleFont(fontFamily);
      }
      updateText(selectedText.id, { fontFamily });
      setOpen(false);
    } catch (error) {
      console.error("Failed to load font:", error);
      alert(`Failed to load font: ${fontFamily}`);
    } finally {
      setLoadingFont(false);
    }
  };

  const toggleBold = () => {
    const currentStyle = selectedText.fontStyle;
    const newStyle = currentStyle.includes("bold")
      ? currentStyle.replace("bold", "").trim() || "normal"
      : `${currentStyle} bold`.trim();
    updateText(selectedText.id, { fontStyle: newStyle });
  };

  const toggleItalic = () => {
    const currentStyle = selectedText.fontStyle;
    const newStyle = currentStyle.includes("italic")
      ? currentStyle.replace("italic", "").trim() || "normal"
      : `${currentStyle} italic`.trim();
    updateText(selectedText.id, { fontStyle: newStyle });
  };

  return (
    <>
      {/* Text Properties */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Selected Element
        </label>
        <p className="text-sm">Text</p>
      </div>

      <Separator />

      {/* Font Family */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Font Family
        </label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between text-sm font-normal"
              style={{ fontFamily: selectedText.fontFamily }}
              disabled={loadingFont}
            >
              {selectedText.fontFamily}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[280px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Search fonts..." className="h-9" />
              <CommandList>
                <CommandEmpty>No font found.</CommandEmpty>
                <CommandGroup>
                  {allFonts.map((font) => (
                    <CommandItem
                      key={font}
                      value={font}
                      onSelect={() => handleFontChange(font)}
                      style={{ fontFamily: font }}
                    >
                      {font}
                      <Check
                        className={cn(
                          "ml-auto h-4 w-4",
                          selectedText.fontFamily === font
                            ? "opacity-100"
                            : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        {loadingFont && (
          <p className="text-xs text-muted-foreground">Loading font...</p>
        )}
      </div>

      {/* Font Size */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Font Size
        </label>
        <input
          type="number"
          value={selectedText.fontSize?.toFixed(0)}
          onChange={(e) =>
            updateText(selectedText.id, { fontSize: Number(e.target.value) })
          }
          min={8}
          max={300}
          step={1}
          className="w-full px-2 py-1.5 text-sm border rounded-md bg-background"
        />
      </div>

      {/* Text Styling */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Text Style
        </label>
        <div className="flex gap-1">
          <Button
            variant={
              selectedText.fontStyle.includes("bold") ? "default" : "outline"
            }
            size="icon"
            onClick={toggleBold}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            variant={
              selectedText.fontStyle.includes("italic") ? "default" : "outline"
            }
            size="icon"
            onClick={toggleItalic}
          >
            <Italic className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Text Color */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Text Color
        </label>
        <div className="flex gap-2">
          <input
            type="color"
            value={selectedText.fill}
            onChange={(e) =>
              updateText(selectedText.id, { fill: e.target.value })
            }
            className="w-12 h-10 border rounded-md cursor-pointer"
          />
          <input
            type="text"
            value={selectedText.fill}
            onChange={(e) =>
              updateText(selectedText.id, { fill: e.target.value })
            }
            className="flex-1 px-2 py-1.5 text-sm border rounded-md bg-background"
          />
        </div>
      </div>
    </>
  );
}
