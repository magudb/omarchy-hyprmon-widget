// Node unit tests for omarchy-plugin/HyprmonModel.js.
//
// The model file is deliberately Qt-free so the exact parsing the bar widget
// performs runs here unmodified under plain node — no QML runtime needed.
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"

const here = path.dirname(fileURLToPath(import.meta.url))
const src = readFileSync(
  path.join(here, "..", "omarchy-plugin", "HyprmonModel.js"),
  "utf8"
)
const HyprmonModel = new Function(src + "\nreturn { parseOutput: parseOutput };")()

let failures = 0
function check(name, actual, expected) {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a === e) {
    console.log("ok - " + name)
  } else {
    failures++
    console.error("FAIL - " + name + "\n  expected: " + e + "\n  actual:   " + a)
  }
}

// The normal case: one waybar JSON line with a trailing newline.
check(
  "parses waybar JSON",
  HyprmonModel.parseOutput(
    JSON.stringify({
      text: "\uE439 2",
      tooltip: "DP-1 - 2560x1440@144.0Hz (1.0x scale)\nClick to open profile selector",
      class: "hyprmon-widget"
    }) + "\n"
  ),
  {
    ok: true,
    text: "\uE439 2",
    tooltip: "DP-1 - 2560x1440@144.0Hz (1.0x scale)\nClick to open profile selector",
    active: false
  }
)

// Log noise on earlier lines must not break parsing: last line wins.
check(
  "last line wins",
  HyprmonModel.parseOutput(
    "log noise\n" + JSON.stringify({ text: "x", tooltip: "t", class: "active" })
  ),
  { ok: true, text: "x", tooltip: "t", active: true }
)

// class is a string in the Go widget; waybar also accepts an array.
check(
  "active class as array",
  HyprmonModel.parseOutput(JSON.stringify({ text: "x", class: ["dim", "active"] })),
  { ok: true, text: "x", tooltip: "", active: true }
)

// waybar-style alt class is treated the same as class.
check(
  "alt class",
  HyprmonModel.parseOutput(JSON.stringify({ text: "x", alt: "active" })),
  { ok: true, text: "x", tooltip: "", active: true }
)

// Non-JSON output (a plain-text error message) renders verbatim.
check(
  "plain text fallback",
  HyprmonModel.parseOutput("No monitors"),
  { ok: true, text: "No monitors", tooltip: "", active: false }
)

// A JSON object without "text" falls back to the raw output.
check(
  "missing text falls back to raw",
  HyprmonModel.parseOutput(JSON.stringify({ tooltip: "only" })),
  {
    ok: true,
    text: JSON.stringify({ tooltip: "only" }),
    tooltip: "only",
    active: false
  }
)

// Empty / null input: nothing to show.
check("empty input", HyprmonModel.parseOutput(""), {
  ok: false,
  text: "",
  tooltip: "",
  active: false
})
check("null input", HyprmonModel.parseOutput(null), {
  ok: false,
  text: "",
  tooltip: "",
  active: false
})

if (failures) {
  console.error(failures + " test(s) failed")
  process.exit(1)
}
console.log("all HyprmonModel tests passed")
