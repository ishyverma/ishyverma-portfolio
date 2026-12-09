import { TECH_STACK } from "../data/tech-stack"
import type { TechStack as TechStackType } from "../types/tech-stack"
import { Panel, PanelHeader, PanelTitle } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

const ID = "stack"

const GROUPS = groupByCategory(TECH_STACK)

export function TechStack() {
  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>Stack</a>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <div className="relative [--badge-height:var(--u)] [--col-left-width:--spacing(48)]">
        <div
          className="pointer-events-none absolute inset-y-0 left-(--col-left-width) -z-1 w-px border-r border-dashed border-line max-sm:hidden"
          aria-hidden
        />

        {Object.entries(GROUPS).map(([category, items], index) => {
          const categoryId = `${ID}-${category
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "")}`

          return (
            <div
              key={category}
              className="grid items-start py-[calc(var(--u)/2)] sm:grid-cols-[var(--col-left-width)_1fr]"
            >
              <div
                id={categoryId}
                className="pl-(--u) text-sm/(--badge-height)"
              >
                <span
                  className="mr-1.5 font-mono text-muted-foreground select-none"
                  aria-hidden
                >
                  {(index + 1).toString().padStart(2, "0")}
                </span>
                {category}
              </div>

              <ul
                aria-labelledby={categoryId}
                className="flex flex-wrap gap-x-1.5 px-(--u)"
              >
                {items.map((item) => {
                  return (
                    <li
                      key={item.key}
                      className="flex h-(--badge-height) items-center"
                    >
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener"
                        className="flex h-5 items-center justify-center gap-1.25 bg-muted px-1.25 font-mono text-xs text-foreground inset-ring-1 inset-ring-border [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-foreground"
                      >
                        {item.icon}
                        {item.title}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

function groupByCategory(
  items: TechStackType[]
): Record<string, TechStackType[]> {
  return items.reduce<Record<string, TechStackType[]>>((acc, item) => {
    for (const category of item.categories) {
      ;(acc[category] ??= []).push(item)
    }
    return acc
  }, {})
}
