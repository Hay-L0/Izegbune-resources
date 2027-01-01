import { useEffect, useRef } from "react";
import { Autoplay, EffectCards } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/effect-cards";
import { TestimonialCardBody, testimonials } from "./testimonial-data";

// EffectCards with loop + rotate uses loopAdditionalSlides = 3, requiring >= 9 slides.
const mobileSlides = [...testimonials, ...testimonials];
const MOBILE_AUTOPLAY_MS = 8000;

/**
 * Standalone Mobile Testimonials (`< 768px`):
 * Renders Swiper JS EffectCards deck with 8s auto-play and touch swipe gestures.
 * Completely unmounted on desktop viewports so it never interacts with the desktop carousel.
 */
export function MobileTestimonialsCards({
  brandName,
  prefersReducedMotion,
}: {
  brandName: string;
  prefersReducedMotion: boolean;
}) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || !swiper.autoplay) return;
    if (prefersReducedMotion) {
      swiper.autoplay.stop();
    } else {
      swiper.update();
      swiper.autoplay.start();
    }
  }, [prefersReducedMotion]);

  return (
    <div className="mt-10">
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          if (prefersReducedMotion) {
            swiper.autoplay?.stop();
          }
        }}
        effect="cards"
        grabCursor
        loop
        observer
        observeParents
        watchSlidesProgress
        speed={550}
        modules={[EffectCards, Autoplay]}
        cardsEffect={{
          slideShadows: true,
          perSlideOffset: 8,
          perSlideRotate: 2,
          rotate: true,
        }}
        autoplay={
          prefersReducedMotion
            ? false
            : {
                delay: MOBILE_AUTOPLAY_MS,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
        }
        className="izems-mobile-cards mx-auto w-[268px] max-w-[calc(100vw-5.5rem)] sm:w-[320px]"
        aria-label="Customer testimonials card stack. Swipe left or right to browse."
      >
        {mobileSlides.map((item, idx) => (
          <SwiperSlide
            key={`${item.name}-${idx}`}
            className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6"
          >
            <div className="flex h-full min-h-[308px] flex-col justify-between sm:min-h-[320px]">
              <TestimonialCardBody item={item} brandName={brandName} compact />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
