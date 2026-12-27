![Fiber Ledger](cover.svg)

# Fiber Ledger

[![Check](https://github.com/NoorEdeenIrjan/irjan-fiber-ledger/actions/workflows/check.yml/badge.svg)](https://github.com/NoorEdeenIrjan/irjan-fiber-ledger/actions/workflows/check.yml) · [Interactive demo](https://nooredeenirjan.github.io/#lab) · [MIT](LICENSE)

Check whether a passive link can deliver too little **or too much** power. Offline engineering preview by Noor Edeen Irjan, developed with AI assistance. Synthetic examples only.

[العربية](README.ar.md) · [Example input](examples/link.json) · [Actual CLI output](examples/result.json)

## Run from this directory

Use Node.js 22.12+ with no package installation. Tested locally on Node 26.15.1.

```sh
node cli.mjs examples/link.json
node cli.mjs examples/hot.json
node --test
```

Exit 0 means both limits hold, 1 means a warning, 2 means invalid input or invocation. Use a trusted local UTF-8 JSON object up to 64 KiB with exactly the example keys and unique names. JSON parsing keeps the final duplicate. Never include identifiers or credentials.

## Model and API

Import the named budget function from src/budget.mjs. It takes the same object and returns the report or throws on invalid input. CLI and browser share one pure calculation. Values use up to three decimal places, magnitude up to 1000. Only dBm fields may be negative.

- txMin, txMax, sensitivity and overload are absolute powers in dBm for one direction and wavelength.
- Maximum loss in dB adds km × attenuation (dB/km), connections × connectionLoss, splices × spliceLoss and total splitterLoss in that order. Count mated pairs and splices as whole numbers. Use worst-case losses.
- minLoss is an independent lower bound for the entire path. Do not substitute the maximum. Use zero for a conservative overload check if unknown.
- marginDb = txMin − maximum loss − sensitivity − reserve. overloadHeadroomDb = overload − (txMax − minLoss). Equality passes. Reserve is a nonnegative weak-side allowance in dB.

The example adds 4.2 + 2 + 0.8 + 16 = 23 dB. The hot example changes only minimum loss. Check the transmitter and receiver limits before interpreting either result. This model excludes dispersion, reflections and measurement uncertainty. It cannot certify a deployment.

## Development

Include a synthetic failing case and a hand calculation with changes. Run the tests and compare the CLI output to the fixture. Report sensitive issues privately to the maintainer via [LinkedIn](https://www.linkedin.com/in/noor-edeen-irjan-b1b3b7252/) without attaching real data. Next milestone is an independent review of assumptions.
