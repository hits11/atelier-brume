import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: "#A9AD8B",
        },
        sand: {
          DEFAULT: "#E9DFD0",
        },
        cream: {
          DEFAULT: "#F5F0E8",
          secondary: "#E9DFD0",
          soft: "#FAF7F2",
        },
        roasted: {
          DEFAULT: "#6F422D",
        },
        espresso: {
          DEFAULT: "#211711",
          ink: "#241B16",
          deep: "#17100B",
        },
        coffee: {
          DEFAULT: "#6F422D",
          muted: "#8C634C",
        },
        caramel: {
          DEFAULT: "#B47B4D",
          light: "#C99A72",
        },
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-instrument)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        editorial: "-0.03em",
        widest: "0.22em",
      },
    },
  },
  plugins: [],
};

export default config;
