// Pixel "SV" monogram on a 64-unit grid.
const MARK_PATH =
  "M0 0h64v64h-64ZM64 0h64v64h-64ZM128 0h64v64h-64ZM0 64h64v64h-64ZM0 128h64v64h-64ZM64 128h64v64h-64ZM128 128h64v64h-64ZM128 192h64v64h-64ZM0 256h64v64h-64ZM64 256h64v64h-64ZM128 256h64v64h-64ZM256 0h64v64h-64ZM384 0h64v64h-64ZM256 64h64v64h-64ZM384 64h64v64h-64ZM256 128h64v64h-64ZM384 128h64v64h-64ZM256 192h64v64h-64ZM384 192h64v64h-64ZM320 256h64v64h-64Z"

export function BrandMark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 448 320"
      aria-hidden
      {...props}
    >
      <path fill="currentColor" d={MARK_PATH} />
    </svg>
  )
}

export function getMarkSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 448 320"><path fill="currentColor" d="${MARK_PATH}"/></svg>`
}
