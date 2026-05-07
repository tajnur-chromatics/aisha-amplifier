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
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  customImageGeneratorSchema,
  type CustomImageGeneratorFormData,
} from "../validation";
import type { CustomImageGenerator } from "../types";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface CustomImageGeneratorFormContentProps {
  onSubmit: (data: CustomImageGeneratorFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: CustomImageGenerator;
  isSubmitting: boolean;
}

export function CustomImageGeneratorFormContent({
  onSubmit,
  onCancel,
  initialData,
  isSubmitting,
}: CustomImageGeneratorFormContentProps) {
  const router = useRouter();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CustomImageGeneratorFormData>({
    resolver: zodResolver(customImageGeneratorSchema),
    defaultValues: initialData
      ? {
          prompt: initialData.prompt,
          negativePrompt: initialData.negativePrompt,
          referenceImageUrl: initialData.referenceImageUrl,
          referenceStrength: initialData.referenceStrength,
          mood: initialData.mood,
          artStyle: initialData.artStyle,
          colorScheme: initialData.colorScheme,
          composition: initialData.composition,
          lighting: initialData.lighting,
          viewAngle: initialData.viewAngle,
          aspectRatio: initialData.aspectRatio,
          quality: initialData.quality,
          count: initialData.count,
          mainSubject: initialData.mainSubject,
          background: initialData.background,
          includeText: initialData.includeText,
          textContent: initialData.textContent,
          textStyle: initialData.textStyle,
          platform: initialData.platform,
          postType: initialData.postType,
          removeBackground: initialData.removeBackground,
          effects: initialData.effects,
          creativityLevel: initialData.creativityLevel,
          brandColors: initialData.brandColors,
          brandStyle: initialData.brandStyle,
          userNotes: initialData.userNotes,
        }
      : {
          prompt: "",
          negativePrompt: "",
          referenceImageUrl: "",
          referenceStrength: 0.5,
          mood: "Professional",
          artStyle: "Realistic",
          colorScheme: "",
          composition: "Rule-of-thirds",
          lighting: "Natural daylight",
          viewAngle: "Eye-level",
          aspectRatio: "1:1",
          quality: "HD",
          count: 1,
          mainSubject: "",
          background: "",
          includeText: false,
          textContent: "",
          textStyle: "Bold modern sans-serif",
          platform: "Instagram",
          postType: "Feed",
          removeBackground: false,
          effects: "",
          creativityLevel: 0.7,
          brandColors: "",
          brandStyle: "",
          userNotes: "",
        },
  });

  const includeTextValue = watch("includeText");

  return (
    <div className="container max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">
          {initialData ? "Edit Custom Image" : "Create Custom Image"}
        </h1>
        <p className="text-muted-foreground mt-1">
          Add your custom image generation settings
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Main Prompt Section */}
        <Card>
          <CardHeader>
            <CardTitle>Prompt Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Prompt */}
            <div className="space-y-2">
              <Label htmlFor="prompt">Prompt *</Label>
              <Controller
                name="prompt"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="prompt"
                    placeholder="Describe what you want to generate..."
                    rows={4}
                  />
                )}
              />
              {errors.prompt && (
                <p className="text-sm text-destructive">{errors.prompt.message}</p>
              )}
            </div>

            {/* Negative Prompt */}
            <div className="space-y-2">
              <Label htmlFor="negativePrompt">Negative Prompt *</Label>
              <Controller
                name="negativePrompt"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="negativePrompt"
                    placeholder="What to avoid in the generated image..."
                    rows={3}
                  />
                )}
              />
              {errors.negativePrompt && (
                <p className="text-sm text-destructive">
                  {errors.negativePrompt.message}
                </p>
              )}
            </div>

            {/* Main Subject */}
            <div className="space-y-2">
              <Label htmlFor="mainSubject">Main Subject *</Label>
              <Controller
                name="mainSubject"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="mainSubject"
                    placeholder="e.g., Eco-conscious lifestyle model"
                  />
                )}
              />
              {errors.mainSubject && (
                <p className="text-sm text-destructive">
                  {errors.mainSubject.message}
                </p>
              )}
            </div>

            {/* Background */}
            <div className="space-y-2">
              <Label htmlFor="background">Background *</Label>
              <Controller
                name="background"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="background"
                    placeholder="e.g., City street with greenery"
                  />
                )}
              />
              {errors.background && (
                <p className="text-sm text-destructive">
                  {errors.background.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Reference Image Section */}
        <Card>
          <CardHeader>
            <CardTitle>Reference Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Reference Image URL */}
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

            {/* Reference Strength */}
            <div className="space-y-2">
              <Label htmlFor="referenceStrength">
                Reference Strength * ({watch("referenceStrength")?.toFixed(2)})
              </Label>
              <Controller
                name="referenceStrength"
                control={control}
                render={({ field }) => (
                  <Slider
                    value={[field.value]}
                    onValueChange={(value) => field.onChange(value[0])}
                    min={0}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                )}
              />
              {errors.referenceStrength && (
                <p className="text-sm text-destructive">
                  {errors.referenceStrength.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Style & Mood Section */}
        <Card>
          <CardHeader>
            <CardTitle>Style & Mood</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Mood */}
            <div className="space-y-2">
              <Label htmlFor="mood">Mood *</Label>
              <Controller
                name="mood"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Energetic">Energetic</SelectItem>
                      <SelectItem value="Calm">Calm</SelectItem>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Fun">Fun</SelectItem>
                      <SelectItem value="Dramatic">Dramatic</SelectItem>
                      <SelectItem value="Minimalist">Minimalist</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.mood && (
                <p className="text-sm text-destructive">{errors.mood.message}</p>
              )}
            </div>

            {/* Art Style */}
            <div className="space-y-2">
              <Label htmlFor="artStyle">Art Style *</Label>
              <Controller
                name="artStyle"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Realistic">Realistic</SelectItem>
                      <SelectItem value="Illustration">Illustration</SelectItem>
                      <SelectItem value="3D Render">3D Render</SelectItem>
                      <SelectItem value="Watercolor">Watercolor</SelectItem>
                      <SelectItem value="Oil Painting">Oil Painting</SelectItem>
                      <SelectItem value="Digital Art">Digital Art</SelectItem>
                      <SelectItem value="Minimalist">Minimalist</SelectItem>
                      <SelectItem value="Abstract">Abstract</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.artStyle && (
                <p className="text-sm text-destructive">{errors.artStyle.message}</p>
              )}
            </div>

            {/* Color Scheme */}
            <div className="space-y-2">
              <Label htmlFor="colorScheme">Color Scheme *</Label>
              <Controller
                name="colorScheme"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="colorScheme"
                    placeholder="e.g., Warm and natural tones"
                  />
                )}
              />
              {errors.colorScheme && (
                <p className="text-sm text-destructive">
                  {errors.colorScheme.message}
                </p>
              )}
            </div>

            {/* Creativity Level */}
            <div className="space-y-2">
              <Label htmlFor="creativityLevel">
                Creativity Level * ({watch("creativityLevel")?.toFixed(2)})
              </Label>
              <Controller
                name="creativityLevel"
                control={control}
                render={({ field }) => (
                  <Slider
                    value={[field.value]}
                    onValueChange={(value) => field.onChange(value[0])}
                    min={0}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                )}
              />
              {errors.creativityLevel && (
                <p className="text-sm text-destructive">
                  {errors.creativityLevel.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Composition & Lighting Section */}
        <Card>
          <CardHeader>
            <CardTitle>Composition & Lighting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Composition */}
            <div className="space-y-2">
              <Label htmlFor="composition">Composition *</Label>
              <Controller
                name="composition"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Rule-of-thirds">Rule-of-thirds</SelectItem>
                      <SelectItem value="Centered">Centered</SelectItem>
                      <SelectItem value="Symmetrical">Symmetrical</SelectItem>
                      <SelectItem value="Asymmetrical">Asymmetrical</SelectItem>
                      <SelectItem value="Leading-lines">Leading-lines</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.composition && (
                <p className="text-sm text-destructive">
                  {errors.composition.message}
                </p>
              )}
            </div>

            {/* Lighting */}
            <div className="space-y-2">
              <Label htmlFor="lighting">Lighting *</Label>
              <Controller
                name="lighting"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Golden-hour natural light">
                        Golden-hour natural light
                      </SelectItem>
                      <SelectItem value="Studio lighting">Studio lighting</SelectItem>
                      <SelectItem value="Soft diffused">Soft diffused</SelectItem>
                      <SelectItem value="Dramatic shadows">
                        Dramatic shadows
                      </SelectItem>
                      <SelectItem value="Backlit">Backlit</SelectItem>
                      <SelectItem value="Natural daylight">
                        Natural daylight
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.lighting && (
                <p className="text-sm text-destructive">{errors.lighting.message}</p>
              )}
            </div>

            {/* View Angle */}
            <div className="space-y-2">
              <Label htmlFor="viewAngle">View Angle *</Label>
              <Controller
                name="viewAngle"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Eye-level">Eye-level</SelectItem>
                      <SelectItem value="Low angle">Low angle</SelectItem>
                      <SelectItem value="High angle">High angle</SelectItem>
                      <SelectItem value="Bird's eye view">
                        Bird&apos;s eye view
                      </SelectItem>
                      <SelectItem value="Dutch angle">Dutch angle</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.viewAngle && (
                <p className="text-sm text-destructive">
                  {errors.viewAngle.message}
                </p>
              )}
            </div>

            {/* Effects */}
            <div className="space-y-2">
              <Label htmlFor="effects">Effects *</Label>
              <Controller
                name="effects"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="effects"
                    placeholder="e.g., Subtle vignette, soft focus"
                  />
                )}
              />
              {errors.effects && (
                <p className="text-sm text-destructive">{errors.effects.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Output Settings Section */}
        <Card>
          <CardHeader>
            <CardTitle>Output Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Aspect Ratio */}
            <div className="space-y-2">
              <Label htmlFor="aspectRatio">Aspect Ratio *</Label>
              <Controller
                name="aspectRatio"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1:1">1:1 (Square)</SelectItem>
                      <SelectItem value="4:5">4:5 (Portrait)</SelectItem>
                      <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                      <SelectItem value="9:16">9:16 (Vertical)</SelectItem>
                      <SelectItem value="3:4">3:4 (Portrait)</SelectItem>
                      <SelectItem value="4:3">4:3 (Landscape)</SelectItem>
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

            {/* Quality */}
            <div className="space-y-2">
              <Label htmlFor="quality">Quality *</Label>
              <Controller
                name="quality"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SD">SD (Standard Definition)</SelectItem>
                      <SelectItem value="HD">HD (High Definition)</SelectItem>
                      <SelectItem value="UHD">UHD (Ultra HD)</SelectItem>
                      <SelectItem value="4K">4K</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.quality && (
                <p className="text-sm text-destructive">{errors.quality.message}</p>
              )}
            </div>

            {/* Count */}
            <div className="space-y-2">
              <Label htmlFor="count">Number of Images * ({watch("count")})</Label>
              <Controller
                name="count"
                control={control}
                render={({ field }) => (
                  <Slider
                    value={[field.value]}
                    onValueChange={(value) => field.onChange(value[0])}
                    min={1}
                    max={10}
                    step={1}
                    className="w-full"
                  />
                )}
              />
              {errors.count && (
                <p className="text-sm text-destructive">{errors.count.message}</p>
              )}
            </div>

            {/* Remove Background */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="removeBackground">Remove Background</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically remove the background from generated images
                </p>
              </div>
              <Controller
                name="removeBackground"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="removeBackground"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Platform & Post Type Section */}
        <Card>
          <CardHeader>
            <CardTitle>Platform & Post Type</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Platform */}
            <div className="space-y-2">
              <Label htmlFor="platform">Platform *</Label>
              <Controller
                name="platform"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="Twitter">Twitter</SelectItem>
                      <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                      <SelectItem value="Pinterest">Pinterest</SelectItem>
                      <SelectItem value="TikTok">TikTok</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.platform && (
                <p className="text-sm text-destructive">{errors.platform.message}</p>
              )}
            </div>

            {/* Post Type */}
            <div className="space-y-2">
              <Label htmlFor="postType">Post Type *</Label>
              <Controller
                name="postType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Feed">Feed</SelectItem>
                      <SelectItem value="Story">Story</SelectItem>
                      <SelectItem value="Reel">Reel</SelectItem>
                      <SelectItem value="Carousel">Carousel</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.postType && (
                <p className="text-sm text-destructive">{errors.postType.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Text Overlay Section */}
        <Card>
          <CardHeader>
            <CardTitle>Text Overlay</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Include Text */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="includeText">Include Text</Label>
                <p className="text-sm text-muted-foreground">
                  Add text overlay to the generated image
                </p>
              </div>
              <Controller
                name="includeText"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="includeText"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            {includeTextValue && (
              <>
                {/* Text Content */}
                <div className="space-y-2">
                  <Label htmlFor="textContent">Text Content *</Label>
                  <Controller
                    name="textContent"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="textContent"
                        placeholder="e.g., Live Sustainably ☀️"
                      />
                    )}
                  />
                  {errors.textContent && (
                    <p className="text-sm text-destructive">
                      {errors.textContent.message}
                    </p>
                  )}
                </div>

                {/* Text Style */}
                <div className="space-y-2">
                  <Label htmlFor="textStyle">Text Style *</Label>
                  <Controller
                    name="textStyle"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Bold modern sans-serif">
                            Bold modern sans-serif
                          </SelectItem>
                          <SelectItem value="Elegant serif">Elegant serif</SelectItem>
                          <SelectItem value="Handwritten">Handwritten</SelectItem>
                          <SelectItem value="Minimal">Minimal</SelectItem>
                          <SelectItem value="Graffiti">Graffiti</SelectItem>
                          <SelectItem value="Retro">Retro</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.textStyle && (
                    <p className="text-sm text-destructive">
                      {errors.textStyle.message}
                    </p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Brand Styling Section */}
        <Card>
          <CardHeader>
            <CardTitle>Brand Styling</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Brand Colors */}
            <div className="space-y-2">
              <Label htmlFor="brandColors">Brand Colors *</Label>
              <Controller
                name="brandColors"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="brandColors"
                    placeholder="e.g., #2E8B57,#FFD700,#FFFFFF"
                  />
                )}
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated hex color codes
              </p>
              {errors.brandColors && (
                <p className="text-sm text-destructive">
                  {errors.brandColors.message}
                </p>
              )}
            </div>

            {/* Brand Style */}
            <div className="space-y-2">
              <Label htmlFor="brandStyle">Brand Style *</Label>
              <Controller
                name="brandStyle"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="brandStyle"
                    placeholder="e.g., Modern, minimal, eco-friendly aesthetic"
                    rows={2}
                  />
                )}
              />
              {errors.brandStyle && (
                <p className="text-sm text-destructive">
                  {errors.brandStyle.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* User Notes Section */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="userNotes">User Notes *</Label>
              <Controller
                name="userNotes"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="userNotes"
                    placeholder="Any additional instructions or preferences..."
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

        {/* Form Actions */}
        <div className="flex gap-4">
          <Button type="submit" disabled={isSubmitting} className="flex-1">
            {isSubmitting
              ? initialData
                ? "Updating..."
                : "Creating..."
              : initialData
              ? "Update Image"
              : "Create Image"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
