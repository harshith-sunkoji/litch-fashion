"use client"

import Header from "@/components/header"
import { Reveal } from "@/components/reveal"
import { BlurPanel } from "@/components/blur-panel"
import { AnimatedText } from "@/components/animated-text"

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center pt-20 sm:pt-24 md:pt-28 pb-12 sm:pb-16 md:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-4xl mx-auto mt-4 sm:mt-6">
          <Reveal>
            <BlurPanel className="bg-white/95 sm:bg-white/90 backdrop-blur-sm grain-texture p-6 sm:p-8 md:p-10 lg:p-12 rounded-2xl sm:rounded-3xl shadow-sm">
              
              {/* Heading Section */}
              <div className="text-center mb-8 sm:mb-10 md:mb-12">
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-neutral-900 mb-3 sm:mb-4">
                  <AnimatedText text="About Litch Fashions" delay={0.2} />
                </h1>
                <p className="text-base sm:text-lg md:text-xl text-neutral-600">
                  Designed in India- crafted for everyday elegance.
                </p>
              </div>

              {/* Story Section */}
              <div className="space-y-4 sm:space-y-6 text-neutral-700 leading-relaxed text-sm sm:text-base md:text-lg">
                <p className="indent-4 sm:indent-6">
                  Litch Fashions was built on a simple idea to create clothing that adapts to your mood, 
                  lifestyle, and individuality. We believe fashion should be effortless, modern, 
                  and rooted in authentic Indian craftsmanship. Every piece we create is designed to feel 
                  timeless yet refreshing.
                </p>

                <p className="indent-4 sm:indent-6">
                  Starting as a passion project, Litch Fashions has grown into a community-driven brand 
                  inspired by people who value comfort, quality, and self-expressive style. 
                  Our collections blend minimal aesthetics with bold expression, allowing you to 
                  wear your confidence with ease.
                </p>

                <p className="indent-4 sm:indent-6">
                  From everyday essentials to standout pieces, we focus on breathable fabrics, 
                  refined silhouettes, and premium finishes. Each garment not only looks exceptional 
                  but feels extraordinary to wear.
                </p>
              </div>

              {/* Mission Section */}
              <div className="mt-8 sm:mt-10 md:mt-12">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-neutral-900 mb-3 sm:mb-4 md:mb-6">
                  <AnimatedText text="Our Mission" delay={0.3} />
                </h2>
                <p className="text-neutral-700 leading-relaxed text-sm sm:text-base md:text-lg">
                  We aim to redefine modern Indian fashion by offering designs that seamlessly blend 
                  comfort, luxury, and sustainability. Our mission is to empower individuals to express 
                  themselves confidently through thoughtfully curated styles.
                </p>
              </div>

              {/* Values Grid */}
              <div className="mt-8 sm:mt-10 md:mt-12">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-neutral-900 mb-4 sm:mb-6 md:mb-8">
                  <AnimatedText text="What We Stand For" delay={0.4} />
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
                  <BlurPanel className="p-4 sm:p-5 md:p-6 bg-white/70 rounded-xl sm:rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="text-base sm:text-lg md:text-xl font-semibold text-neutral-900 mb-2 sm:mb-3">
                      Quality First
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base text-neutral-600">
                      Premium materials and meticulous attention to detail in every piece.
                    </p>
                  </BlurPanel>

                  <BlurPanel className="p-4 sm:p-5 md:p-6 bg-white/70 rounded-xl sm:rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="text-base sm:text-lg md:text-xl font-semibold text-neutral-900 mb-2 sm:mb-3">
                      Made for Comfort
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base text-neutral-600">
                      Tailored fits and soft fabrics that support your daily lifestyle.
                    </p>
                  </BlurPanel>

                  <BlurPanel className="p-4 sm:p-5 md:p-6 bg-white/70 rounded-xl sm:rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="text-base sm:text-lg md:text-xl font-semibold text-neutral-900 mb-2 sm:mb-3">
                      Timeless Style
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base text-neutral-600">
                      Minimal, modern, and versatile designs suitable for every occasion.
                    </p>
                  </BlurPanel>

                  <BlurPanel className="p-4 sm:p-5 md:p-6 bg-white/70 rounded-xl sm:rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="text-base sm:text-lg md:text-xl font-semibold text-neutral-900 mb-2 sm:mb-3">
                      Ethical Craft
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base text-neutral-600">
                      Thoughtful creation with respect for both people and the planet.
                    </p>
                  </BlurPanel>
                </div>
              </div>

              {/* Closing Message */}
              <div className="text-center mt-8 sm:mt-10 md:mt-12 pt-6 sm:pt-8 border-t border-neutral-200">
                <p className="text-sm sm:text-base md:text-lg text-neutral-700 italic">
                  Thank you for being part of our journey.
                  <br className="hidden sm:block" />
                  Together, let's celebrate style that moves with your mood.
                </p>
              </div>

            </BlurPanel>
          </Reveal>
        </div>
      </main>
    </div>
  )
}