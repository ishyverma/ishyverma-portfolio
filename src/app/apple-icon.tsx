import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        backgroundColor: "#8db9f8",
      }}
    >
      <svg viewBox="0 0 448 320" width={112} height={80}>
        <path
          fill="#070b2b"
          d="M0 0h64v64h-64ZM64 0h64v64h-64ZM128 0h64v64h-64ZM0 64h64v64h-64ZM0 128h64v64h-64ZM64 128h64v64h-64ZM128 128h64v64h-64ZM128 192h64v64h-64ZM0 256h64v64h-64ZM64 256h64v64h-64ZM128 256h64v64h-64ZM256 0h64v64h-64ZM384 0h64v64h-64ZM256 64h64v64h-64ZM384 64h64v64h-64ZM256 128h64v64h-64ZM384 128h64v64h-64ZM256 192h64v64h-64ZM384 192h64v64h-64ZM320 256h64v64h-64Z"
        />
      </svg>
    </div>,
    size
  )
}
