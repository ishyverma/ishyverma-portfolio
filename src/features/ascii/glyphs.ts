/** Edges first, then dark to light. Shaders index into this. */
export const GLYPHS = "△▽☆ZCSO8()+×"
const SIZE = 48

/** A row of white glyphs, read through the alpha channel. */
export function createGlyphTexture(
  gl: WebGLRenderingContext | WebGL2RenderingContext
) {
  // There is no document in a worker.
  const canvas =
    typeof document === "undefined"
      ? new OffscreenCanvas(1, 1)
      : document.createElement("canvas")
  canvas.width = GLYPHS.length * SIZE
  canvas.height = SIZE
  const context = canvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null
  if (context) {
    context.font = `700 ${SIZE * 0.74}px ui-sans-serif, system-ui, sans-serif`
    context.textAlign = "center"
    context.textBaseline = "middle"
    context.fillStyle = "white"
    ;[...GLYPHS].forEach((glyph, i) => {
      context.fillText(glyph, (i + 0.5) * SIZE, SIZE * 0.53)
    })
  }

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return texture
}
