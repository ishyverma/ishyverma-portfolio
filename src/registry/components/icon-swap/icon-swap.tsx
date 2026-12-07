/** Give the item a `key`; a new one animates in, in place of the last. */
export function IconSwapItem({
  className = "",
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={`motion-safe:animate-in motion-safe:duration-150 motion-safe:ease-out-strong motion-safe:fade-in-0 motion-safe:zoom-in-90 ${className}`}
      {...props}
    />
  )
}
