import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/jpeg";
const tagline = "AI agents for your files, apps and the web.";
export const ogAlt = `Agentic Chat. ${tagline}`;

const asset = (file: string) => readFile(join(process.cwd(), "components/og", file));
const ink = "#091d36";

const birds = [
  [12, 24, 0.56, -6],
  [39, 18, 1, 14],
  [57, 7, 0.7, -18],
  [73, 21, 0.95, -7],
  [94, 10, 0.69, 6],
  [68, 35, 0.56, 22],
  [110, 23, 0.46, -15],
];

function Flock() {
  return (
    <svg viewBox="0 0 120 44" width={140} height={52} style={{ position: "absolute", top: 138, right: 73 }}>
      {birds.map(([x, y, scale, angle]) => (
        <path
          key={x}
          fill="#19324d"
          transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}
          d="M0 1 Q-2 -2 -8 -2.5 Q-3 -3 0 -0.8 Q3 -3 8 -2.5 Q2 -2 0 1"
        />
      ))}
    </svg>
  );
}

function Mark({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <defs>
        <linearGradient id="g1" x1="15.72" x2="84.51" y1="2.586" y2="97.11" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7CC3FF" offset="0" />
          <stop stopColor="#066BFA" offset="1" />
        </linearGradient>
        <linearGradient id="g2" x1="97.91" x2="1.734" y1="49.67" y2="49.67" gradientUnits="userSpaceOnUse">
          <stop stopColor="#135DCD" offset="0" />
          <stop stopColor="#1569DF" stopOpacity={0.3} offset="1" />
        </linearGradient>
        <linearGradient id="g3" x1="2" x2="97.67" y1="27.12" y2="27.12" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity={0.8} offset="0" />
          <stop stopColor="#fff" stopOpacity={0.2} offset="1" />
        </linearGradient>
        <linearGradient id="g4" x1="50" x2="50" y1="99.32" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#003DAC" stopOpacity={0.2} offset="0" />
          <stop stopColor="#003DAC" stopOpacity={0} offset="1" />
        </linearGradient>
      </defs>
      <path fill="url(#g1)" d="m77.6 0.7h-55.2c-11.6 0-20.9 9.6-20.9 21.4v55.2c0 11.7 9.3 21.3 20.9 21.3h55.2c11.4 0 20.7-9.6 20.7-21.3v-55.2c0-11.8-9.3-21.4-20.7-21.4z" />
      <path fill="url(#g2)" d="m77.6 0.7h-55.2c-11.5 0-20.9 9.6-20.9 21.4v55.2c0 11.7 9.4 21.3 20.9 21.3h55.2c11.4 0 20.7-9.6 20.7-21.3v-55.2c0-11.8-9.3-21.4-20.7-21.4zm19.4 76.2c0 10.9-8.3 20.4-19.4 20.8h-55.2c-10.8 0-20.1-9.1-20.1-20.4v-55.2c0-10.9 9-20.6 20.1-20.6h55.2c10.7 0 19.4 9.3 19.4 20.6v54.8z" />
      <path fill="url(#g3)" d="m77.6 0.7h-55.2c-11.1 0-20.9 9.4-20.9 21.4v0.9c0.8-11.4 9.8-21.5 20.9-21.5h55.2c10.7 0 19.4 9 20.1 20.6v-0.4c0-12-9-21-20.1-21z" />
      <path fill="url(#g4)" d="m77.6 0.7h-55.2c-11.6 0-20.9 9-20.9 21.4v55.2c0 11.7 9.3 21.7 20.9 21.7h55.2c11.4 0 20.7-10 20.7-21.7v-55.2c0-11.6-9.3-21.4-20.7-21.4z" />
      <path fill="#fff" d="m67 48.1c-5.2-1.8-7.9-5.1-9-9.4-0.5-2.2-3.7-2.9-4.5 0-0.8 3.9-3.7 7.6-8.5 9.3-2.5 0.7-2.5 4 0 4.5 4.8 1.6 7 4.3 8.4 8.8 0.9 2.5 3.8 2.6 4.5 0.1 1.5-4.3 4.3-7.1 9-8.8 2.3-0.5 2.5-3.6 0.1-4.5z" />
      <path fill="#fff" d="m67 68.8c-1.8 0.7-6.9 3.6-16.1 4.2-3.3 0.1-7-0.4-10.2-1.6-0.9-0.4-2-0.6-2.8 0-1.9 1-4.8 2.2-7.9 2.9 0.9-1.7 1.8-4.4 1.9-7.4 0-0.5-0.2-1.6-0.7-2-3.9-4.1-7-9.1-7-15.4-0.1-9.8 9.9-22.6 26.4-22.8 5 0 8.8 0.9 12.6 2.2 1.7 0.6 2.7-1.3 1.3-2.2-3.1-2.3-7.8-4-14.5-4.1-13-0.1-30 8.8-30.5 26.1 0 6.9 2.6 12.7 6.8 17.7 1.3 0.9-0.6 5.3-2.6 10-0.7 1.7 0.7 3.1 2.2 3 4.8-0.4 8.8-1.6 12.8-3.4 0.5-0.3 0.9-0.4 1.6-0.1 8.2 2.2 19.6 2.2 28-4.6 1.6-1.2 0.4-3.3-1.3-2.5z" />
    </svg>
  );
}

function Hero() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", paddingTop: 50 }}>
      <div style={{ display: "flex", borderRadius: 18, boxShadow: "0 12px 24px -10px rgba(21, 78, 144, 0.35)" }}>
        <Mark size={72} />
      </div>
      <div style={{ marginTop: 38, fontFamily: "Newsreader", fontSize: 134, lineHeight: 1, letterSpacing: -6, paddingRight: 6 }}>
        Agentic Chat
      </div>
      <div style={{ marginTop: 17, fontSize: 33, letterSpacing: -0.65, color: "#203953" }}>
        {tagline}
      </div>
    </div>
  );
}

export async function renderOgImage() {
  const [summit, newsreader, dmSans] = await Promise.all([
    asset("summit.jpg"),
    asset("newsreader-400.ttf"),
    asset("dm-sans-400.ttf"),
  ]);

  const rendered = new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", color: ink, fontFamily: "DM Sans" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" src={`data:image/jpeg;base64,${summit.toString("base64")}`} width={1200} height={630} style={{ position: "absolute", inset: 0 }} />
        <Flock />
        <Hero />
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Newsreader", data: newsreader, weight: 400 },
        { name: "DM Sans", data: dmSans, weight: 400 },
      ],
    },
  );

  // ImageResponse only emits PNG, which is too heavy for this photographic scene.
  // Full chroma resolution keeps the lettering and logo edges sharp.
  const jpeg = await sharp(Buffer.from(await rendered.arrayBuffer()))
    .jpeg({ quality: 92, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();
  const headers = new Headers(rendered.headers);
  headers.set("content-type", ogContentType);

  return new Response(new Uint8Array(jpeg), { headers });
}
