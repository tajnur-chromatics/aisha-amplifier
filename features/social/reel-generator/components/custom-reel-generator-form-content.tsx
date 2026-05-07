"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  customReelGeneratorSchema,
  type CustomReelGeneratorFormData,
} from "../validation";
import type { CustomReelGenerator } from "../types";
import { ArrowLeft } from "lucide-react";
import { stringifyPlatforms, parsePlatforms } from "../services/custom-reel-generator.service";

interface CustomReelGeneratorFormContentProps {
  reel?: CustomReelGenerator | null;
  onSubmit: (data: CustomReelGeneratorFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const platformOptions = ["Instagram", "TikTok", "YouTube Shorts", "Facebook Reels"];

export function CustomReelGeneratorFormContent({
  reel,
  onSubmit,
  onCancel,
  isSubmitting,
}: CustomReelGeneratorFormContentProps) {
  const isEditMode = !!reel;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CustomReelGeneratorFormData>({
    resolver: zodResolver(customReelGeneratorSchema),
    defaultValues: reel
      ? {
          topic: reel.topic,
          scriptOrNarration: reel.scriptOrNarration,
          durationSeconds: reel.durationSeconds,
          referenceImageUrl: reel.referenceImageUrl,
          referenceVideoUrl: reel.referenceVideoUrl,
          visualStyle: reel.visualStyle,
          colorPalette: reel.colorPalette,
          reelType: reel.reelType,
          includeTextOverlay: reel.includeTextOverlay,
          textOverlayContent: reel.textOverlayContent,
          textPosition: reel.textPosition,
          includeMusic: reel.includeMusic,
          musicMood: reel.musicMood,
          includeVoiceover: reel.includeVoiceover,
          voiceoverText: reel.voiceoverText,
          platformJson: reel.platformJson,
          aspectRatio: reel.aspectRatio,
          addHook: reel.addHook,
          hookStyle: reel.hookStyle,
          addCTA: reel.addCTA,
          ctaText: reel.ctaText,
          transitions: reel.transitions,
          specialEffects: reel.specialEffects,
          autoCaptions: reel.autoCaptions,
          userNotes: reel.userNotes,
        }
      : {
          topic: "",
          scriptOrNarration: "",
          durationSeconds: 8,
          referenceImageUrl: "",
          referenceVideoUrl: "",
          visualStyle: "Cinematic",
          colorPalette: "",
          reelType: "Motivational",
          includeTextOverlay: true,
          textOverlayContent: "",
          textPosition: "Bottom",
          includeMusic: true,
          musicMood: "",
          includeVoiceover: true,
          voiceoverText: "",
          platformJson: stringifyPlatforms(["Instagram"]),
          aspectRatio: "9:16",
          addHook: true,
          hookStyle: "Question",
          addCTA: true,
          ctaText: "",
          transitions: "",
          specialEffects: "",
          autoCaptions: true,
          userNotes: "",
        },
  });

  const includeTextOverlayValue = watch("includeTextOverlay");
  const includeMusicValue = watch("includeMusic");
  const includeVoiceoverValue = watch("includeVoiceover");
  const addHookValue = watch("addHook");
  const addCTAValue = watch("addCTA");

  const selectedPlatforms = parsePlatforms(watch("platformJson") || "[]");

  const togglePlatform = (platform: string) => {
    const current = selectedPlatforms;
    const updated = current.includes(platform)
      ? current.filter((p) => p !== platform)
      : [...current, platform];
    setValue("platformJson", stringifyPlatforms(updated));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="icon" onClick={onCancel}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold">
          {isEditMode ? "Edit Custom Reel" : "Create Custom Reel"}
        </h1>
      </div>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic *</Label>
              <Controller
                name="topic"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="topic"
                    placeholder="e.g., Morning Routine Motivation"
                  />
                )}
              />
              {errors.topic && (
                <p className="text-sm text-destructive">{errors.topic.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reelType">Reel Type *</Label>
              <Controller
                name="reelType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="reelType" className="w-full">
                      <SelectValue placeholder="Select reel type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Motivational">Motivational</SelectItem>
                      <SelectItem value="Educational">Educational</SelectItem>
                      <SelectItem value="Entertainment">Entertainment</SelectItem>
                      <SelectItem value="Product Showcase">Product Showcase</SelectItem>
                      <SelectItem value="Behind the Scenes">Behind the Scenes</SelectItem>
                      <SelectItem value="Testimonial">Testimonial</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.reelType && (
                <p className="text-sm text-destructive">{errors.reelType.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scriptOrNarration">Script or Narration *</Label>
            <Controller
              name="scriptOrNarration"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  id="scriptOrNarration"
                  placeholder="Enter the script or narration for your reel..."
                  rows={6}
                />
              )}
            />
            {errors.scriptOrNarration && (
              <p className="text-sm text-destructive">
                {errors.scriptOrNarration.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="durationSeconds">Duration (seconds) *</Label>
            <Controller
              name="durationSeconds"
              control={control}
              render={({ field }) => (
                <Select
                  value={String(field.value)}
                  onValueChange={(val) => field.onChange(Number(val))}
                >
                  <SelectTrigger id="durationSeconds" className="w-full">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 seconds</SelectItem>
                    <SelectItem value="8">8 seconds</SelectItem>
                    <SelectItem value="12">12 seconds</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.durationSeconds && (
              <p className="text-sm text-destructive">
                {errors.durationSeconds.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="userNotes">User Notes *</Label>
            <Controller
              name="userNotes"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  id="userNotes"
                  placeholder="Any additional notes or instructions..."
                  rows={3}
                />
              )}
            />
            {errors.userNotes && (
              <p className="text-sm text-destructive">{errors.userNotes.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Visual Style */}
      <Card>
        <CardHeader>
          <CardTitle>Visual Style</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="visualStyle">Visual Style *</Label>
              <Controller
                name="visualStyle"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="visualStyle" className="w-full">
                      <SelectValue placeholder="Select visual style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cinematic">Cinematic</SelectItem>
                      <SelectItem value="Minimal">Minimal</SelectItem>
                      <SelectItem value="Vibrant">Vibrant</SelectItem>
                      <SelectItem value="Dark & Moody">Dark & Moody</SelectItem>
                      <SelectItem value="Retro">Retro</SelectItem>
                      <SelectItem value="Modern">Modern</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.visualStyle && (
                <p className="text-sm text-destructive">
                  {errors.visualStyle.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="colorPalette">Color Palette *</Label>
              <Controller
                name="colorPalette"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="colorPalette"
                    placeholder="e.g., Warm and bright tones"
                  />
                )}
              />
              {errors.colorPalette && (
                <p className="text-sm text-destructive">
                  {errors.colorPalette.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="transitions">Transitions *</Label>
              <Controller
                name="transitions"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="transitions"
                    placeholder="e.g., Smooth fade-ins and quick cuts"
                  />
                )}
              />
              {errors.transitions && (
                <p className="text-sm text-destructive">
                  {errors.transitions.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialEffects">Special Effects *</Label>
              <Controller
                name="specialEffects"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="specialEffects"
                    placeholder="e.g., Light flares and slow-motion moments"
                  />
                )}
              />
              {errors.specialEffects && (
                <p className="text-sm text-destructive">
                  {errors.specialEffects.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reference Media */}
      <Card>
        <CardHeader>
          <CardTitle>Reference Media</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="referenceImageUrl">Reference Image URL *</Label>
              <Controller
                name="referenceImageUrl"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="referenceImageUrl"
                    type="url"
                    placeholder="https://example.com/image.jpg"
                  />
                )}
              />
              {errors.referenceImageUrl && (
                <p className="text-sm text-destructive">
                  {errors.referenceImageUrl.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="referenceVideoUrl">Reference Video URL *</Label>
              <Controller
                name="referenceVideoUrl"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="referenceVideoUrl"
                    type="url"
                    placeholder="https://example.com/video.mp4"
                  />
                )}
              />
              {errors.referenceVideoUrl && (
                <p className="text-sm text-destructive">
                  {errors.referenceVideoUrl.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Text Overlay */}
      <Card>
        <CardHeader>
          <CardTitle>Text Overlay</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Controller
              name="includeTextOverlay"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="includeTextOverlay"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="includeTextOverlay" className="font-normal">
              Include text overlay
            </Label>
          </div>

          {includeTextOverlayValue && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="textOverlayContent">Text Overlay Content *</Label>
                <Controller
                  name="textOverlayContent"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="textOverlayContent"
                      placeholder="e.g., Start strong. Stay focused. 🌞"
                    />
                  )}
                />
                {errors.textOverlayContent && (
                  <p className="text-sm text-destructive">
                    {errors.textOverlayContent.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="textPosition">Text Position *</Label>
                <Controller
                  name="textPosition"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="textPosition" className="w-full">
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Top">Top</SelectItem>
                        <SelectItem value="Center">Center</SelectItem>
                        <SelectItem value="Bottom">Bottom</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.textPosition && (
                  <p className="text-sm text-destructive">
                    {errors.textPosition.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audio */}
      <Card>
        <CardHeader>
          <CardTitle>Audio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Controller
              name="includeMusic"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="includeMusic"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="includeMusic" className="font-normal">
              Include music
            </Label>
          </div>

          {includeMusicValue && (
            <div className="space-y-2">
              <Label htmlFor="musicMood">Music Mood *</Label>
              <Controller
                name="musicMood"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="musicMood"
                    placeholder="e.g., Uplifting and energetic"
                  />
                )}
              />
              {errors.musicMood && (
                <p className="text-sm text-destructive">
                  {errors.musicMood.message}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Controller
              name="includeVoiceover"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="includeVoiceover"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="includeVoiceover" className="font-normal">
              Include voiceover
            </Label>
          </div>

          {includeVoiceoverValue && (
            <div className="space-y-2">
              <Label htmlFor="voiceoverText">Voiceover Text *</Label>
              <Controller
                name="voiceoverText"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="voiceoverText"
                    placeholder="Enter the voiceover script..."
                    rows={4}
                  />
                )}
              />
              {errors.voiceoverText && (
                <p className="text-sm text-destructive">
                  {errors.voiceoverText.message}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Controller
              name="autoCaptions"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="autoCaptions"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="autoCaptions" className="font-normal">
              Auto-generate captions
            </Label>
          </div>
        </CardContent>
      </Card>

      {/* Hook & CTA */}
      <Card>
        <CardHeader>
          <CardTitle>Hook & Call-to-Action</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Controller
                  name="addHook"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="addHook"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Label htmlFor="addHook" className="font-normal">
                  Add hook
                </Label>
              </div>

              {addHookValue && (
                <div className="space-y-2">
                  <Label htmlFor="hookStyle">Hook Style *</Label>
                  <Controller
                    name="hookStyle"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="hookStyle" className="w-full">
                          <SelectValue placeholder="Select hook style" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Question">Question</SelectItem>
                          <SelectItem value="Statement">Statement</SelectItem>
                          <SelectItem value="Statistic">Statistic</SelectItem>
                          <SelectItem value="Story">Story</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.hookStyle && (
                    <p className="text-sm text-destructive">
                      {errors.hookStyle.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Controller
                  name="addCTA"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="addCTA"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Label htmlFor="addCTA" className="font-normal">
                  Add call-to-action
                </Label>
              </div>

              {addCTAValue && (
                <div className="space-y-2">
                  <Label htmlFor="ctaText">CTA Text *</Label>
                  <Controller
                    name="ctaText"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="ctaText"
                        placeholder="e.g., 💬 What's your go-to morning ritual? Share below!"
                      />
                    )}
                  />
                  {errors.ctaText && (
                    <p className="text-sm text-destructive">{errors.ctaText.message}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Platform & Output */}
      <Card>
        <CardHeader>
          <CardTitle>Platform & Output Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Platforms *</Label>
              <div className="grid grid-cols-2 gap-2">
                {platformOptions.map((platform) => (
                  <div key={platform} className="flex items-center space-x-2">
                    <Checkbox
                      id={`platform-${platform}`}
                      checked={selectedPlatforms.includes(platform)}
                      onCheckedChange={() => togglePlatform(platform)}
                    />
                    <Label
                      htmlFor={`platform-${platform}`}
                      className="font-normal"
                    >
                      {platform}
                    </Label>
                  </div>
                ))}
              </div>
              {errors.platformJson && (
                <p className="text-sm text-destructive">
                  {errors.platformJson.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="aspectRatio">Aspect Ratio *</Label>
              <Controller
                name="aspectRatio"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="aspectRatio" className="w-full">
                      <SelectValue placeholder="Select aspect ratio" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="9:16">9:16 (Vertical)</SelectItem>
                      <SelectItem value="16:9">16:9 (Horizontal)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.aspectRatio && (
                <p className="text-sm text-destructive">
                  {errors.aspectRatio.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex gap-4 pt-4">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting
            ? isEditMode
              ? "Updating..."
              : "Creating..."
            : isEditMode
            ? "Update Reel"
            : "Create Reel"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
