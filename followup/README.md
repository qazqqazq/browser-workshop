# A second check for quote reminders

[Run the example](https://qazqqazq.github.io/browser-workshop/followup/) · [Watch the screen recording](https://qazqqazq.github.io/browser-workshop/followup/#watch) · [Workflow file](./follow-up.json) · [Sample run](./example-result.json)

The browser and the n8n file run the same decision function on synthetic records. Seven timers refer to six quotes. Two qualify for a draft. The first customer replies and the second books before the last check. Both drafts are removed.

| Quote | First check | Final decision |
| --- | --- | --- |
| Q41 | Draft | Stop after the reply |
| Q42 | Draft | Stop after the booking |
| Q43 | Stop | Already accepted |
| Q44 | Stop | No permission |
| Q45 | Review | Check the record for updates |
| Q46 | Review | Verify delivery of the previous attempt |
| Q41 again | Ignore | Same reminder step |

## Reproduce the result

Import the raw [workflow](./follow-up.json) into a test instance of n8n and run it manually. There is one manual trigger followed by five Code nodes. All records and updates are fixtures. The last node outputs the two queues side by side. [This result](./example-result.json) contains the final node's data from an n8n CLI run, with runtime metadata limited to the version, mode and outcome.

To run the checks with Node.js 22 or later, use `node --test check.test.cjs` from this folder. After a code change, `node build.cjs` regenerates the workflow. The tests compare the exported workflow's decisions with the browser's decision function.

## Scope of the example

- The lookups are simulated. No accounts, phone numbers, recipients or credentials are needed. Nothing is sent.
- Repeated timers are deduplicated within each run by organization, branch, quote and reminder step. Version conflicts block release. A previous stop is retained across the two reads.
- A real implementation needs a reliable source of current replies, bookings and permission changes. It also needs a persistent record for each step, a single atomic claim for the worker and reconciliation of uncertain provider outcomes. A change can still occur between a check and an external action. A draft decision alone cannot guarantee delivery or prevent every race.
- This is an independent, AI-assisted illustration. It does not include a live integration with a CRM, calendar or messaging service.
