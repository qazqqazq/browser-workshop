# Quote intake with n8n

[Try the browser demo](https://qazqqazq.github.io/browser-workshop/intake/) · [Workflow JSON](./quote-intake.json) · [Sample result](./example-result.json)

The example routes a batch of ten synthetic submissions into four queues. It can hold an earlier request when a later row for the same quote withdraws permission to reply. Duplicate event IDs and new IDs for an unchanged quote receive separate reason codes. A change to the requested service, size or urgency requires review.

## Run locally

1. Download the raw [quote-intake.json](./quote-intake.json). Inspect the four nodes. Only the manual trigger and JavaScript Code nodes are used.
2. In your own n8n test environment, import the file as a workflow and run it manually. No credential, webhook, messaging service, external API or activation is needed.
3. Open **Summarize decisions**. Expect two draft candidates, three rows to review, three on hold and two duplicates. See the [last node's result](./example-result.json) from a local run with n8n 2.50.18. We retain only the runtime, mode, success flag and final output in that sample.
4. To try the source without n8n, run `node --test batch.test.cjs` in this directory. The script `node build.cjs` rebuilds the workflow from the same functions used in the browser.

## Boundaries

This is a manual batch demonstration built with AI assistance. It marks candidates for human review and creates no messages, records or drafts in external systems. Request IDs are synthetic. Duplicate checks apply only within a single run. On a live project, the ingestion layer would also need persistent IDs, access controls, a retention policy and a fresh permission check before any outbound communication.
