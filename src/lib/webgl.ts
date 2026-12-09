const POLL_MS = 30

const breathe = () =>
  new Promise<void>((resolve) => setTimeout(resolve, POLL_MS))

/**
 * Compiles and links without blocking the page while the driver works, where
 * the browser can tell us that it is done.
 */
export async function linkProgram(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  vertex: string,
  fragment: string,
  label: string
) {
  const program = gl.createProgram()
  const shaders = (
    [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const
  ).map(([type, source]) => {
    const shader = gl.createShader(type)
    if (shader) {
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    return shader
  })
  gl.linkProgram(program)

  const parallel = gl.getExtension("KHR_parallel_shader_compile")
  while (
    parallel &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
  ) {
    await breathe()
  }

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) {
      console.error(
        label,
        gl.getProgramInfoLog(program),
        ...shaders.map((shader) => shader && gl.getShaderInfoLog(shader))
      )
    }
    return null
  }
  return program
}
