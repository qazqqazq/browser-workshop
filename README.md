# Small browser tools

[Open the interactive examples](https://qazqqazq.github.io/browser-workshop/)

Standalone, AI-assisted examples of user interface behavior. Open each folder’s `index.html` in a browser, or serve this directory as a static site. The demos need no accounts, payment details, third-party scripts or backend services.

- [Fence planner](https://qazqqazq.github.io/browser-workshop/fence/) changes a simple SVG preview, converts units without accumulating round-off and creates a project summary for copying.
- [Cleaning estimate](https://qazqqazq.github.io/browser-workshop/cleaning/) calculates in integer cents, applies per-service minimums only when selected, and exposes English and Russian interfaces with a print view.
- [Print order simulator](https://qazqqazq.github.io/browser-workshop/print/) demonstrates a single-item order with a local state machine. All events are simulated. Run the tests with `node --test print/routing.test.cjs` (Node.js 22+). A real integration needs authenticated notifications, a persistent per-item record and a reconciliation process.
- [Quote intake](./intake/) — batch routing example with an offline n8n workflow, synthetic data and reproducible tests.
- [Pricing examples](./estimates/) — five sample estimates in Russian, including special cases where the right answer is to ask the business for a rule. Run `node --test estimates/rules.test.cjs` to check the arithmetic.
- [Quote follow-up](./followup/) — a screen recording, an interactive example and a tested offline n8n workflow showing why reminders need a last check.
- [Package checks](./packing/) — a Russian training exercise on repeated scans and duplicate labels.

- [Print gallery](./editions/) — compare a layout with its implementation, search a small Russian catalog and preview an email from a selection.

- [Dive kit](./sonar/) lets you compare, equip and inspect modules for an original fictional game.
- [Graphic design studies](./studies/) includes four slides, two story layouts and a poster for fictional companies.

- [Sales mix](./mix/en.html) includes a chart and a short article in English and Russian. Adjust the share of each type of enquiry to test how the total changes.
- [Orchard and Orbit](./stationery/) demonstrates fitting short and long names on illustrated place cards and gift stationery. [A bracelet insert](./stationery/links/) has space for three handwritten memories.
- [Minimum charges](./minimum/) compares three ways of pricing the same job. The rates in each language are independent teaching examples.
- [Berry express](./train/) is a printable railway puzzle. Try the six possible routes, then look for the only one that costs exactly ten pieces of coal.

- [Midnight Post](./midnight/) is an illustrated bilingual quiz. Read the postcard, ask the room to vote and press 1, 2 or 3. Enter advances after voting. The clock is optional. The help panel links to the sources.

- [Shift report](./crew/) shows how a short daily work message becomes one approved row. A small local classifier suggests one of four job types. Rule-based checks and a confirmation step handle missing or ambiguous quantities. This example runs entirely in memory and has no Telegram connection.

- [One scale](./measure/) compares two treadmill belts on a shared scale. The interactive example shows how the speed increment differs between models. Only the diagram uses published product dimensions. References appear below the comparison.

- [Wagon inventory](./register/) compares two lists of fictitious asset IDs. Approve or undo each correction independently and download a local report with the original values and the decisions. The included checks cover every sequence of up to six rows with three reference codes and one out-of-list code.

- [Running pace](./pace/) pairs a two-sided sports book insert with a distance slider. At 10 kilometres, 5 minutes 30 seconds per kilometre takes 55 minutes, while 5.30 decimal minutes per kilometre takes 53.

- [Stretch film selector](./wrap/) prepares a local request for a price quote. Changing the wrapping method clears assumptions about pack sizes, with a separate option for a custom gauge. Sample values are based on a linked public catalogue. The form has no connection to a vendor.

- [Strata](./strata/) is a bilingual viewer for four Blender stills. It illustrates the neck, cranium and mandible pivots of an original stylized skeleton. The model was checked with the Khronos glTF validator and reimported into Blender. Only rendered views are included here.

- [City rhythm](./rooftop/) is a three-round visual clapping game for a shared screen. It has a manual mode and needs no sound or network access.

- [BAY 09](./bay/) presents one fictional exhibition brand across five layouts and two branch editions. It links to independent visual studies only.

- [Swell](./swell/) compares two renders of a single doubly periodic NURBS surface and shows it from another angle. The technical note reports checks on reopened 3DM, STEP and STL files. Only renders are included.

## Checks to run

Run all local JavaScript checks with `node --test */*.test.cjs` using Node.js 22 or later. To check the two estimate tools in a browser, follow these steps.

1. Switch the fence length from 85 ft to metres and back. The input should return to 85. Set the value to zero and check that copying is disabled. Restore the example.
2. Enter 20 square metres for regular cleaning. The sample minimum is $65. Add one window to reach $83 and a second to stay at $83. A third window brings the estimate to $92.
3. Switch languages. The quantities and selected service should remain in place.
4. Open print preview. Only the estimate should be printable, with no editor or action buttons.

Most figures are illustrative. Public information used in individual examples is attributed on the relevant page. No live orders or enquiries are sent. The prototypes are independent and unaffiliated with any vendor.
