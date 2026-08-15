# ORBIT — Stage 1: Engineering Foundation

Frontend-only prototype foundation for an energy continuity decision-intelligence
platform. **Stage 1 ships the dataset, solver, validator and self-tests only.**
No product screens are built yet.

## Run

```bash
npm install
npm run dev     # → http://localhost:3000/dev
npm run build   # must stay green
```

## The one architectural rule

```
data/network.ts  +  Scenario  ──▶  lib/solve.ts  ──▶  SolvedState  ──▶  every screen
```

`data/network.ts` is the only place business numbers may be defined.
`lib/solve.ts` is the only place solved numbers are produced.
No component, chart, card or page may introduce its own.

## Verification

`/dev` renders network validation, a scenario sweep, facility states, the transit
gap, ranked strategies, the ORBIT Continuity Index, blocked slate pairs and eight
solver self-tests. If anything there is red, do not build on top of it.

## Honest description of the engine

Deterministic constrained strategy scoring over a day-by-day material balance.
Not a linear program, not a MILP, no trained or fitted model, no external calls.
Candidate strategies are authored; every number attached to them is computed.

Dataset values are illustrative synthetic data. Place names are real geography;
the volumes, inventories, prices, slate envelopes and contracts attached to them
are invented and describe no actual company, facility or cargo.
