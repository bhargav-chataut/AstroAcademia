# AstroAcademia · Prediction workspace

## Using the workspace

Start with **D1 · Birth chart**. Use the dropdown to switch divisions in place. Select a planet to open its D1 details, or select a sign to rotate the chart. **Layers** contains Blank, Isolate, bindus, the transit overlay and Reset.

Open **Tools** to choose a study panel. Change tools from the panel dropdown or close the panel to see just the chart. The date, selected planet and birth offset carry over. Transits uses D1. Drafts survive tool changes on the same chart. Record an entry before switching profiles, changing entry type or reloading. Saved entries stay in this browser. **Tools** also opens the separate comparison library.

Choose **New chart** to enter a birth time in UTC or cast Prashna for the current moment. Strength needs a chart with coordinates. Historical records in the hosted edition have signs only.

## A reading from start to finish

1. Choose **Tools** then **Practice**. The private build draws an AA record. With no AA profiles, Practice draws a timed historical record. The app hides the name, profession, source link and previous notes. It keeps the chart, timing and age visible. This is a study aid, so someone who already knows the chart might recognize it.
2. Open **Layers** and click **Blank** to study the houses. Toggle it again, choose Saturn, and use **Rotate here**. A sign click moves the corresponding whole-sign house to the top. **Reset** restores the ordinary chart layers.
3. Choose Saturn and switch from D1 to D9. Try D10 for a career event. The detail panel describes D1, even as the diagram changes. Open **Rectify** and move one minute either way to check sensitivity to the recorded birth time.
4. Choose a study date in UT. Open **Active dashas** to see the five Vimshottari periods. In **Dashas**, choose a parent period by its name and then the next level. Try the same date in Yogini or Kaal Chakra. In **Transits**, choose a moving body and a target, then jump to the next crossing.
5. In **Notebook**, record one falsifiable claim with a target date, reasoning and confidence. Decide the test before revealing the identity. For a tournament, specify the event, the finish required and what counts as a withdrawal.
6. **Reveal** and check an independent event record. Save the dated evidence under Event. Reference it on the prediction and score it. Keep ambiguous cases inconclusive. Export the journal before clearing browser data. A score is a self-reviewed practice result, not evidence that astrology predicts outcomes.

## Release 1 · Scope and acceptance checks

The 46 choices below are organized around a single active profile and study date. The chart controls are shared. The notebook is local to the current browser and origin.

| Area | Shipped in this release | Check during review |
| --- | --- | --- |
| Reading · 7 | D1 labels, reference rotation, blank signs, isolation, lordship and connections, conditions, degree matching | Pick a graha and compare the highlighted signs and lens. Hover crowded labels for degrees. |
| Divisions · 10 | One chart with a choice of D1, D9, D10, D3, D4, D7, D12, D24, D30 or D60 | Select Saturn and switch divisions. The highlight follows Saturn. |
| Nakshatras · 6 | Placement table, star-lord chains, user-entered ages, Navatara, next pada boundary, Pushkara markers | Under Technique choose a star and list ages. Matching placements appear in the library. Use Transits for the next pada. |
| Periods · 4 | Five Vimshottari levels, Yogini and experimental Kaal Chakra major periods, start and end ages | Change the date and check the active row. Compare settings before comparing dates with another tool. |
| Gochar · 5 | D1 overlay, day/month/year navigation, slow filter, shared Jupiter and Saturn aspects, degree crossing search | Turn on transit colors and jump from a result. Recheck the moving longitude. |
| Calculations · 4 | BAV/SAV per D1 sign, six Shadbala components, seven chara karakas, Prashna | SAV sums to 337. Prashna takes the time when Cast chart is pressed. Use north/east positive coordinates. |
| Rectification · 2 | ±30-minute slider with one-second steps, rating and ±60-second sensitivity check | An offset re-renders the chart without editing the archive. Original returns to the saved positions. |
| Practice · 8 | Anonymous and reveal, prediction log, technique library, combination search, event timeline, accuracy, random AA draw | Match one or more current D1 body/sign pairs in Find chart. For scores, enter an outcome and an evidence reference. |

## Calculation contract

- The archive holds Swiss Ephemeris Lahiri positions. The live engine uses Vedaksha 11.2.1 Indian Official with the mean lunar node and geocentric positions. The workspace uses archive values at zero offset and calculates new positions for adjusted times. Very close boundaries can move between engines. A one-second search resolution describes the numerical step, not the accuracy of any birth record.
- Times use UT. A recorded offset is held fixed across the slider. Custom births require UTC and coordinates. Custom and current charts last until navigation or reload. Historical profiles without trustworthy coordinates have no ascendant, houses, Shadbala or bindu table. Birth-time sensitivity samples two endpoints and can miss an intervening return.
- D3 advances by fifths, D4 by fourths, D7 starts at the sign or seventh, D9 is ninefold longitude and D10 starts at the sign or ninth. D12 and D60 count from the current sign. D24 starts at Leo for odd signs and Cancer for even signs. D30 uses unequal Parashari segments with linear interpolation inside each segment.
- D1 ownership uses classical sign lords. D1 and D9 use whole-sign aspects. Jupiter adds fifth and ninth, Saturn third and tenth, Mars fourth and eighth. The nodes are excluded from aspect casting. The lens uses same-sign conjunctions and compares degrees within a sign with a 1° tolerance. The diagram uses truncated degrees. Aspects cast to the same sign by both transit Jupiter and Saturn are highlighted. Occupancy is excluded.
- Star-lord chains stop at a repeated body. The seven chara karakas run AK, AmK, BK, MK, PK, GK and DK. Pushkara Bhaga uses repeating 21 / 14 / 24 / 7 degree points with a half-degree window. Activation ages are personal rules. Age links use 365.25-day years. Ascendant boundary searches assume the profile's coordinates.
- Vimshottari follows the nine-lord order from Ketu and a 120-year cycle. Subdivisions retain the elapsed part of the first period. Yogini uses the Moon's one-based star number plus three modulo eight. Kaal Chakra uses whole-cycle pada depletion and cyclic repetition of the birth pada. Other schools advance to another pada. Yogini and Kaal Chakra show major periods. All systems use 365.25-day years. Age labels are calendar years plus elapsed days. The first row is clipped to birth.
- The search finds the next sign-changing bracket relative to the target longitude, then bisects to a second. A brief reversal, a tangency or an event outside the bounded interval can be missed. Avoid inferring no crossings from an empty result.
- Shadbala uses the engine's Placidus angles and whole minutes for the time offset. Binding strength and period calculations to one named engine and convention is an implementation choice. Jagannatha Hora equivalence remains unverified.

## Validation track

| Next release | Work | Exit condition |
| --- | --- | --- |
| 1.1 · Numerical comparison | Record JHora version, time zone, ayanamsa, node, varga and year settings on reference charts. Compare each calculation separately. | Every discrepancy above tolerance has a reproducible input and explanation. Distinguish sign-boundary cases from systematic offsets. |
| 1.2 · Timing | Test stations, repeated crossings and high latitudes. Compare Kaal Chakra alternatives using documented examples. | Every bracket has a direction and residual. Fixtures cover retrograde repeats and all four groups. |
| 1.3 · Practice | Expand the verified archive, deduplicate identities, preserve predicted events and link independent references. | Blind runs can be reproduced and compared to a base rate without using the same identity on both sides of a split. |
| 1.4 · Larger releases | Profile on a mid-range phone and test a clean static deployment under a project subpath. | Release verification excludes private data. Document load time, storage use, and provider limits before growing the audience. |

## References

- [Calculation engine](https://github.com/arthiqlabs/vedaksha) and its bundled license in the built site.
- [Kaal Chakra balance](https://saravali.github.io/astrology/kala_balance.html), [sequence tables](https://pranjalswarup.com/blog/kalachakra-dasha-whole-cycle-paramayus) and [cycle alternatives](https://saravali.github.io/astrology/kala_cycle.html).
- [Jagannatha Hora feature catalogue](https://www.vedicastrologer.org/jh/features.htm) and [Lunar Astro curriculum](https://lunarastro.com/beginners-guide-to-learn-astrology) as design references.
- [Open Gauquelin data](https://opengauquelin.org/downloads) and [Rodden categories](https://www.astro.com/astro-databank/Help:RR).
