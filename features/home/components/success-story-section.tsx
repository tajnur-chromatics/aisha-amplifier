import React from "react";
import { SmartAuthButton } from "@/components/auth/smart-auth-button";
import { ArrowRight, Wand2 } from "lucide-react";

export default function SuccessStorySection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-r from-primary/20 via-primary/10 to-secondary/20">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-8 text-center">
          {/* Sparkle Icon */}
          <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full">
            <Wand2 className="h-8 w-8 text-white" />
          </div>
          
          {/* Main Headline */}
          <div className="space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-gradient bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              The Result
            </h2>
            <p className="text-2xl md:text-3xl font-semibold text-foreground max-w-4xl">
              John doesn't just use Aisha — he becomes Aisha
            </p>
          </div>

          {/* Description */}
          <div className="max-w-3xl space-y-4">
            <p className="text-lg md:text-xl text-muted-foreground">
              His voice, his style, his story — all seamlessly woven into an endless stream of authentic content.
              What started as manual posting has transformed into an intelligent content ecosystem that grows and evolves with him.
            </p>
            <p className="text-base md:text-lg text-muted-foreground">
              Every post is scheduled and shared, building a consistent stream of content that represents his authentic voice.
              The result? Content that doesn't just look like John created it — it reflects his essence, his personality, and his unique perspective.
            </p>
          </div>

          {/* Key Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 max-w-4xl w-full">
            <div className="p-4 bg-background/50 rounded-lg border">
              <h4 className="font-semibold text-primary mb-2">Authentic Voice</h4>
              <p className="text-sm text-muted-foreground">Content that truly sounds like you, not generic AI</p>
            </div>
            <div className="p-4 bg-background/50 rounded-lg border">
              <h4 className="font-semibold text-primary mb-2">Continuous Improvement</h4>
              <p className="text-sm text-muted-foreground">Gets better with every post, consistently matching your unique style</p>
            </div>
            <div className="p-4 bg-background/50 rounded-lg border">
              <h4 className="font-semibold text-primary mb-2">Effortless Growth</h4>
              <p className="text-sm text-muted-foreground">Your social presence grows while you focus on what matters most</p>
            </div>
          </div>

          {/* CTA */}
          <div className="pt-8">
            <SmartAuthButton variant="signup" className="gap-2">
              Start Your Transformation <ArrowRight className="h-4 w-4" />
            </SmartAuthButton>
          </div>
        </div>
      </div>
    </section>
  );
}