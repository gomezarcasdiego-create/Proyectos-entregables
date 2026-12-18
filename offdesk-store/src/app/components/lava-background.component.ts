import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-lava-background',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      aria-hidden="true"
      class="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#07090F]"
    >
      <!-- Subtle thermal depth inside the liquid (no lamp frame) -->
      <div
        class="absolute inset-0"
        style="background: radial-gradient(circle at 20% 20%, rgba(29, 78, 216, 0.22), transparent 52%), radial-gradient(circle at 82% 78%, rgba(220, 38, 38, 0.2), transparent 54%), linear-gradient(180deg, #06080e 0%, #0b101d 52%, #130910 100%);"
      ></div>

      <!-- Ambient blurred glow layer behind the wax blobs -->
      <svg
        class="absolute inset-0 w-full h-full opacity-55 blur-3xl"
        viewBox="0 0 1200 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="220" cy="640" r="240" fill="#1D4ED8" class="lava-glow-a" />
        <circle cx="940" cy="300" r="230" fill="#DC2626" class="lava-glow-b" />
        <circle cx="620" cy="520" r="210" fill="#2563EB" class="lava-glow-c" />
      </svg>

      <!-- Viscous Metaball Wax Interior (feGaussianBlur + feColorMatrix gooey fusion) -->
      <svg
        class="absolute inset-0 w-full h-full"
        viewBox="0 0 1200 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="offdesk-lava-goo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="24" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>

          <radialGradient id="lavaCobalt" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#93C5FD" />
            <stop offset="38%" stop-color="#2563EB" />
            <stop offset="100%" stop-color="#1E3A8A" />
          </radialGradient>

          <radialGradient id="lavaElectric" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#60A5FA" />
            <stop offset="45%" stop-color="#1D4ED8" />
            <stop offset="100%" stop-color="#172554" />
          </radialGradient>

          <radialGradient id="lavaCrimson" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#FCA5A5" />
            <stop offset="40%" stop-color="#DC2626" />
            <stop offset="100%" stop-color="#7F1D1D" />
          </radialGradient>

          <radialGradient id="lavaRuby" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#F87171" />
            <stop offset="48%" stop-color="#B91C1C" />
            <stop offset="100%" stop-color="#450A0A" />
          </radialGradient>
        </defs>

        <g filter="url(#offdesk-lava-goo)">
          <!-- Bottom heated wax reservoir -->
          <ellipse
            cx="280"
            cy="930"
            rx="340"
            ry="135"
            fill="url(#lavaCobalt)"
            class="lava-pool-a"
          />
          <ellipse
            cx="900"
            cy="940"
            rx="360"
            ry="130"
            fill="url(#lavaCrimson)"
            class="lava-pool-b"
          />

          <!-- Top cool pooling wax -->
          <ellipse
            cx="760"
            cy="-35"
            rx="280"
            ry="105"
            fill="url(#lavaElectric)"
            class="lava-pool-b"
          />
          <ellipse
            cx="210"
            cy="-40"
            rx="240"
            ry="95"
            fill="url(#lavaRuby)"
            class="lava-pool-a"
          />

          <!-- Rising & sinking metaball wax blobs -->
          <circle cx="190" cy="480" r="125" fill="url(#lavaCobalt)" class="lava-blob-1" />
          <circle cx="430" cy="500" r="95" fill="url(#lavaCrimson)" class="lava-blob-2" />
          <circle cx="640" cy="460" r="140" fill="url(#lavaElectric)" class="lava-blob-3" />
          <circle cx="880" cy="490" r="110" fill="url(#lavaRuby)" class="lava-blob-4" />
          <circle cx="1060" cy="470" r="90" fill="url(#lavaCobalt)" class="lava-blob-5" />
          <circle cx="310" cy="440" r="72" fill="url(#lavaElectric)" class="lava-blob-6" />
          <circle cx="770" cy="510" r="82" fill="url(#lavaCrimson)" class="lava-blob-7" />
          <circle cx="520" cy="470" r="68" fill="url(#lavaCobalt)" class="lava-blob-8" />
        </g>
      </svg>

      <!-- Subtle dark vignette to keep foreground content crisp and readable -->
      <div
        class="absolute inset-0"
        style="background: linear-gradient(180deg, rgba(7, 9, 15, 0.34) 0%, rgba(7, 9, 15, 0.16) 50%, rgba(7, 9, 15, 0.42) 100%);"
      ></div>
    </div>
  `,
})
export class LavaBackgroundComponent {}
