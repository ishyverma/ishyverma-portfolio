import { readFileSync } from "node:fs"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { USER } from "@/features/portfolio/data/user"

import { clampParam } from "../params"

const asset = (path: string) =>
  readFileSync(join(process.cwd(), "src/assets", path))

const geistMedium = asset("fonts/Geist-Medium.ttf")
const geistSemiBold = asset("fonts/Geist-SemiBold.ttf")
/** The site's own sky and meadow. */
const background = `data:image/jpeg;base64,${asset("images/og-background.jpg").toString("base64")}`

const INK = "#070b2b"

/** The banner shown when a page is shared: the site's blue, with its title. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const title = clampParam(searchParams.get("title"), 160, USER.displayName)
  const description = clampParam(searchParams.get("description"), 150)
  const isHome = title === USER.displayName
  const size = isHome ? 116 : title.length > 60 ? 60 : 72

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: "#8db9f8",
        color: INK,
        fontFamily: "Geist",
      }}
    >
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img
        src={background}
        width={1200}
        height={630}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      {/* Calms the sky behind the words. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 630,
          background:
            "linear-gradient(to bottom, rgba(141,185,248,0.82) 0%, rgba(141,185,248,0.72) 52%, rgba(141,185,248,0) 74%)",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          padding: "56px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 28,
            fontWeight: 500,
          }}
        >
          <svg viewBox="0 0 448 320" width={62} height={44}>
            <path
              fill={INK}
              d="M0 0h64v64h-64ZM64 0h64v64h-64ZM128 0h64v64h-64ZM0 64h64v64h-64ZM0 128h64v64h-64ZM64 128h64v64h-64ZM128 128h64v64h-64ZM128 192h64v64h-64ZM0 256h64v64h-64ZM64 256h64v64h-64ZM128 256h64v64h-64ZM256 0h64v64h-64ZM384 0h64v64h-64ZM256 64h64v64h-64ZM384 64h64v64h-64ZM256 128h64v64h-64ZM384 128h64v64h-64ZM256 192h64v64h-64ZM384 192h64v64h-64ZM320 256h64v64h-64Z"
            />
          </svg>
          {isHome ? USER.jobTitle : USER.displayName}
        </div>

        <div
          style={{
            marginTop: isHome ? 64 : 44,
            fontSize: size,
            fontWeight: 600,
            lineHeight: 1.06,
            letterSpacing: "-0.035em",
            textWrap: "balance",
          }}
        >
          {title}
        </div>

        {/* A long title says enough by itself. */}
        {description && title.length <= 60 && (
          <div
            style={{
              marginTop: 24,
              maxWidth: 960,
              fontSize: 32,
              fontWeight: 500,
              lineHeight: 1.35,
            }}
          >
            {description}
          </div>
        )}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: geistMedium, weight: 500 },
        { name: "Geist", data: geistSemiBold, weight: 600 },
      ],
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=31536000, immutable",
      },
    }
  )
}
