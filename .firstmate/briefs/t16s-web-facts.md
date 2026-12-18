# T16s: Web facts for the ring photo captions (scout, sonnet)

## Captain's intent
"Use the PDF for information about WRG. Also search relevant information on the web."

## Spec
The ring section's photos open with short captions. The photos and their subjects are:
- Energy (dam / hydropower)
- Carnival Group and Far East Credit Rating (investment JV)
- Healthcare (Shanghai Pharmaceuticals partnership)
- Engineering (bridge / construction)
- Himalaya (Kathmandu / Nepal)
- Distribution / trading
- Asia Pacific Daily (media)
- Manufacturing
- Trading interior
- Kathmandu temple
- Stupa

The profile text is in `/private/tmp/claude-501/s/805779937403/scratchpad/wrg/profile-2026dl.txt`. Read it first.

Search the web for current, verifiable facts that add to or confirm the PDF, for:
- White Rock Group Nepal
- METTA Services
- Upper Solu Hydro-Electric Company (USHEC) and Solu HEP
- ICCL
- any other group company named in the PDF
- the partnerships: Shanghai Pharmaceuticals, Asia Pacific Daily, Carnival Group, Far East Credit Rating

For each item record:
- the fact
- the source URL
- whether it agrees with the PDF
- whether it is stable (not a date or figure that goes stale)

Flag any conflict with the PDF. Note that whiterock.group is parked and for sale, so it is not a source.

Output `.firstmate/context/web-facts.md` with three parts:
- the facts table
- a list of conflicts
- a proposed caption per photo subject: a name plus 1–2 calm lines, no dates, PDF-consistent

## Rules
Read-only on the project, except for that one output file. No browser windows. Use WebSearch and WebFetch only. Don't ask the captain. Put STATUS in `.firstmate/reports/t16s-web-facts.md`.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: go (with these defaults)
1. Identity check: many unrelated "White Rock" companies exist. Accept a source only if it ties to the Nepal group, i.e. it names METTA, USHEC/Solu, ICCL, IEM, Highland, Prime International, Kathmandu or Tripureshwor. Note every rejected look-alike in one line.
2. Name traps: "Carnival Group UK/Beijing" is **not** Carnival Corporation (cruises). Shanghai Pharmaceuticals (SPH) facts about SPH itself are fine context, but never state anything about the WRG partnership beyond the PDF unless a source names WRG.
3. Good sources: Kathmandu Post, Republica/myRepublica, The Himalayan Times, ShareSansar/MeroLagani and NEPSE (USHEC and Samling listings), and the Department of Electricity Development and NEA for Solu, Mai Beni and Middle Mewa. Skip whiterock.group.
4. Bonus flag the captain asked about earlier: whether Middle Mewa has been commissioned, and whether the Carnival JV was registered. Report these in "conflicts/status", never in captions.
5. Captions: no dates, figures, share prices or superlatives that need a source ("largest"). Use a name plus 1–2 calm lines that are consistent with the PDF; if the web adds nothing, say "PDF only".
6. Quote only short snippets (≤ 20 words) with URLs. Mark any fact taken from a search snippet but not fetched as "unverified".
7. Timebox at ~25 searches/fetches. "Nothing found" is a valid result for an item.

## First mate
Accepted all points.
