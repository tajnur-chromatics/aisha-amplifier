"use client";

import { useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, ArrowLeft } from "lucide-react";
import {
  customPostGeneratorSchema,
  type CustomPostGeneratorFormData,
} from "../validation";
import type { CustomPostGenerator, PlatformType } from "../types";
import { parsePlatformJson } from "../services/custom-post-generator.service";

interface CustomPostGeneratorFormContentProps {
  onSubmit: (data: CustomPostGeneratorFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: CustomPostGenerator | null;
  isSubmitting?: boolean;
}

const PLATFORMS: PlatformType[] = ["Instagram", "Facebook", "Twitter", "LinkedIn", "TikTok"];

export function CustomPostGeneratorFormContent({
  onSubmit,
  onCancel,
  initialData,
  isSubmitting,
}: CustomPostGeneratorFormContentProps) {
  const isEditMode = !!initialData;

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CustomPostGeneratorFormData>({
    resolver: zodResolver(customPostGeneratorSchema),
    defaultValues: {
      topic: "",
      additionalContext: "",
      tone: "Friendly",
      customTone: "",
      postLanguage: "English",
      wordCount: 150,
      targetAudience: "",
      ageGroup: "",
      gender: "All",
      includeHashtags: true,
      maxHashtags: 5,
      customHashtags: "",
      includeEmojis: true,
      includeCallToAction: true,
      callToActionType: "Engagement",
      customCTA: "",
      platforms: ["Instagram"],
      contentStyle: "Story",
      addPersonalTouch: true,
      keywords: "",
      avoidWords: "",
      userNotes: "",
    },
  });

  const watchIncludeHashtags = watch("includeHashtags");
  const watchIncludeCallToAction = watch("includeCallToAction");

  useEffect(() => {
    if (initialData) {
      reset({
        topic: initialData.topic,
        additionalContext: initialData.additionalContext,
        tone: initialData.tone,
        customTone: initialData.customTone,
        postLanguage: initialData.postLanguage,
        wordCount: initialData.wordCount,
        targetAudience: initialData.targetAudience,
        ageGroup: initialData.ageGroup,
        gender: initialData.gender,
        includeHashtags: initialData.includeHashtags,
        maxHashtags: initialData.maxHashtags,
        customHashtags: initialData.customHashtags,
        includeEmojis: initialData.includeEmojis,
        includeCallToAction: initialData.includeCallToAction,
        callToActionType: initialData.callToActionType,
        customCTA: initialData.customCTA,
        platforms: parsePlatformJson(initialData.platformJson),
        contentStyle: initialData.contentStyle,
        addPersonalTouch: initialData.addPersonalTouch,
        keywords: initialData.keywords,
        avoidWords: initialData.avoidWords,
        userNotes: initialData.userNotes,
      });
    } else {
      reset();
    }
  }, [initialData, reset]);

  const handleFormSubmit = async (data: CustomPostGeneratorFormData) => {
    await onSubmit(data);
  };

  return (
    <div className="container max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={onCancel} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">{isEditMode ? "Edit" : "Create"} Custom Post</h1>
        <p className="text-muted-foreground mt-1">
          {isEditMode ? "Update" : "Add"} your custom post generation settings
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Content Basics */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-semibold text-lg">Content Basics</h3>

          <div className="space-y-2">
            <Label htmlFor="topic">Topic</Label>
            <Controller
              name="topic"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="topic"
                  placeholder="Enter post topic"
                />
              )}
            />
            {errors.topic && (
              <p className="text-sm text-destructive">{errors.topic.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="additionalContext">Additional Context</Label>
            <Controller
              name="additionalContext"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  id="additionalContext"
                  placeholder="Provide context for the post"
                  rows={3}
                />
              )}
            />
            {errors.additionalContext && (
              <p className="text-sm text-destructive">{errors.additionalContext.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="postLanguage">Language</Label>
            <Controller
              name="postLanguage"
              control={control}
              render={({ field }) => (
                <Input {...field} id="postLanguage" placeholder="e.g. English" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="wordCount">Word Count ({watch("wordCount")})</Label>
            <Controller
              name="wordCount"
              control={control}
              render={({ field }) => (
                <Slider
                  value={[field.value ?? 150]}
                  onValueChange={(value) => field.onChange(value[0])}
                  min={50}
                  max={500}
                  step={10}
                />
              )}
            />
          </div>
        </div>

        {/* Tone & Style */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-semibold text-lg">Tone & Style</h3>

          <div className="space-y-2">
            <Label htmlFor="tone">Tone</Label>
            <Controller
              name="tone"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Friendly">Friendly</SelectItem>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Casual">Casual</SelectItem>
                    <SelectItem value="Formal">Formal</SelectItem>
                    <SelectItem value="Humorous">Humorous</SelectItem>
                    <SelectItem value="Inspirational">Inspirational</SelectItem>
                    <SelectItem value="Educational">Educational</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contentStyle">Content Style</Label>
            <Controller
              name="contentStyle"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Story">Story</SelectItem>
                    <SelectItem value="Educational">Educational</SelectItem>
                    <SelectItem value="Promotional">Promotional</SelectItem>
                    <SelectItem value="Inspirational">Inspirational</SelectItem>
                    <SelectItem value="News">News</SelectItem>
                    <SelectItem value="Tutorial">Tutorial</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customTone">Custom Tone Description</Label>
            <Controller
              name="customTone"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  id="customTone"
                  placeholder="Describe the specific tone you want"
                  rows={2}
                />
              )}
            />
            {errors.customTone && (
              <p className="text-sm text-destructive">{errors.customTone.message}</p>
            )}
          </div>
        </div>

        {/* Target Audience */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-semibold text-lg">Target Audience</h3>

          <div className="space-y-2">
            <Label htmlFor="targetAudience">Audience Description</Label>
            <Controller
              name="targetAudience"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="targetAudience"
                  placeholder="e.g. Urban millennials interested in sustainability"
                />
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ageGroup">Age Group</Label>
              <Controller
                name="ageGroup"
                control={control}
                render={({ field }) => (
                  <Input {...field} id="ageGroup" placeholder="e.g. 25-35" />
                )}
              />
              {errors.ageGroup && (
                <p className="text-sm text-destructive">{errors.ageGroup.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
        </div>

        {/* Platforms */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-semibold text-lg">Platforms</h3>
          <Controller
            name="platforms"
            control={control}
            render={({ field }) => {
              const value = field.value ?? [];
              return (
                <div className="space-y-2">
                  {PLATFORMS.map((platform) => (
                    <div key={platform} className="flex items-center space-x-2">
                      <Checkbox
                        id={platform}
                        checked={value.includes(platform)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            field.onChange([...value, platform]);
                          } else {
                            field.onChange(value.filter((p) => p !== platform));
                          }
                        }}
                      />
                      <Label htmlFor={platform} className="cursor-pointer">
                        {platform}
                      </Label>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          {errors.platforms && (
            <p className="text-sm text-destructive">{errors.platforms.message}</p>
          )}
        </div>

        {/* Enhancements */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-semibold text-lg">Enhancements</h3>

          <div className="flex items-center justify-between">
            <Label htmlFor="includeHashtags">Include Hashtags</Label>
            <Controller
              name="includeHashtags"
              control={control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          {watchIncludeHashtags && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="maxHashtags">Max Hashtags ({watch("maxHashtags")})</Label>
                <Controller
                  name="maxHashtags"
                  control={control}
                  render={({ field }) => (
                    <Slider
                      value={[field.value ?? 5]}
                      onValueChange={(value) => field.onChange(value[0])}
                      min={0}
                      max={30}
                      step={1}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customHashtags">Custom Hashtags</Label>
                <Controller
                  name="customHashtags"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="customHashtags"
                      placeholder="e.g. #EcoLiving,#Sustainability"
                    />
                  )}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <Label htmlFor="includeEmojis">Include Emojis</Label>
            <Controller
              name="includeEmojis"
              control={control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="includeCallToAction">Include Call to Action</Label>
            <Controller
              name="includeCallToAction"
              control={control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          {watchIncludeCallToAction && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="callToActionType">CTA Type</Label>
                <Controller
                  name="callToActionType"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Engagement">Engagement</SelectItem>
                        <SelectItem value="VisitWebsite">Visit Website</SelectItem>
                        <SelectItem value="ShopNow">Shop Now</SelectItem>
                        <SelectItem value="LearnMore">Learn More</SelectItem>
                        <SelectItem value="SignUp">Sign Up</SelectItem>
                        <SelectItem value="Custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customCTA">Custom CTA</Label>
                <Controller
                  name="customCTA"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      id="customCTA"
                      placeholder="Enter your call to action"
                      rows={2}
                    />
                  )}
                />
                {errors.customCTA && (
                  <p className="text-sm text-destructive">{errors.customCTA.message}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <Label htmlFor="addPersonalTouch">Add Personal Touch</Label>
            <Controller
              name="addPersonalTouch"
              control={control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
        </div>

        {/* Keywords & Preferences */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-semibold text-lg">Keywords & Preferences</h3>

          <div className="space-y-2">
            <Label htmlFor="keywords">Keywords</Label>
            <Controller
              name="keywords"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="keywords"
                  placeholder="e.g. eco-friendly, sustainability, daily habits"
                />
              )}
            />
            {errors.keywords && (
              <p className="text-sm text-destructive">{errors.keywords.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="avoidWords">Avoid Words</Label>
            <Controller
              name="avoidWords"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="avoidWords"
                  placeholder="e.g. cheap, discount, quick fix"
                />
              )}
            />
            {errors.avoidWords && (
              <p className="text-sm text-destructive">{errors.avoidWords.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="userNotes">User Notes</Label>
            <Controller
              name="userNotes"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  id="userNotes"
                  placeholder="Additional notes or instructions"
                  rows={3}
                />
              )}
            />
            {errors.userNotes && (
              <p className="text-sm text-destructive">{errors.userNotes.message}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditMode ? "Updating..." : "Creating..."}
              </>
            ) : (
              <>{isEditMode ? "Update Post" : "Create Post"}</>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
