# Project instructions

## ACTIVE worldtree234: inspect basic character motion before handing off

For `worldtree.html`, the user explicitly requires natural basic character
movement without having to report each obvious visual fault. Preserve the187
whole-body source and205 common Staff/Sword hands, attack cells and weapon-only
Sword. Do not regenerate Butter's face/body or restore an old cutout rig.
The real two-step gait already spans four walking cells2/3/4/5: never halve it
again and silently loop only one leg. Keep both feet alternating, the common
ground anchor, plant0.8125 and normal lift cap0.45. Physics/actions/saves stay
unchanged by a presentation correction. Read docs/worldtree-sidewalk234.md.
For changed character motion, inspect actual game-size playback in all four
directions, stopping, reversing, blocked input and holding/using the weapons,
including reduced motion and mobile. A changing frame counter or a static image
alone does not establish natural movement. Verify full-cycle source-cell
coverage, footfalls and whole-save preservation; keep original artwork and old
evidence. This scope does not replace the separate root dungeon instructions.
No delegation.

## ACTIVE v86: essential animation must not freeze in reduced-motion mode

Read docs/dungeon86.md.85's renderer actually forced actor frame0 under reduced
motion;86 normal/reduced essential sequences must match. Reduce decorations,
not player/enemy/boss/walk/attack source clocks. Preserve84 simulation/save/RNG,
85 cache/door fixes, original cells/anchors/scale/release times. No new cutout rig.
Fully ready selection must equal71/36 exactly. Unavailable moving-shot/gun sheets
fall back to an animated ready walk (same gait), then time-animated idle/poster.
Publish images only after decode; keep existing ready clips during retry/reload;
bounded2 retries and last-request-wins. Gun prefetch only from owned/current-room
visible gifts/stock. No hidden-room leak or gameplay upgrades from art readiness.
Exact85 root is dungeon85.html, old85 modules/diagnostics/assets immutable. Old85
test entry URLs redirect only; normalize only those for source pin checks.
Run all-frame1296 audit, reduced/normal actual source traces, native walking/fire/
high/gun/blocked-sheet/pause/resume and inspect recorded motion. Do not treat a
single static screenshot/alpha count as proof of smooth animation. Reproduction
of reduced-motion media is NOT proof that the user's device had that setting.
No delegation. Preserve unrelated butter-chibi-release.webp.

## ACTIVE v85: visible sprites and open physical-looking passages

Read docs/dungeon85.md. Presentation-only fix for seed1793961062183. Do not
change84 generation/combat/RNG/save keys or approved original assets/anchors.
85 uses CPU-backed DOM Canvas whole-cell cache, NOT transferable ImageBitmap.
Keep24MiB/192 LRU budget, recreate lost/zeroed canvases, original-source fallback
on allocation failure; oversized labels must not dispose themselves before draw.
Only cache complete, decoded/primed images; dimensions alone aren't readiness.
Re-priming an image invalidates its prior cached cells.
Openings share84 door/bounds coordinates; carve the baked wall only for truly
open links. Combat/treasure/secret locks remain. Unvisited boss art is open when
the engine allows entry. Keep actual84 active run unchanged on continue.
Exact84 root is dungeon84.html;84 engines/assets/diagnostic pins immutable.
Old84 tests redirect entry URLs only; normalize only these in pin checks.
Run full unit, walking-door corpus, pixel alpha/raw-vs-cache tests, embedded
bitmap-failure injection, exact84 continue,85 browser/rules/crates/decisions and
isolated performance. Fault injection is NOT proof of the user's platform cause.
Inspect screenshots; counts alone do not prove a character/door was rendered.
No delegation. Preserve unrelated butter-chibi-release.webp.

## ACTIVE v84: co-planned floors, encounters and reward pacing

Read docs/dungeon84.md. This is the user's authorized core rules revision, not
a GUI-only patch. Reference observations are bounded by83's offline evidence;
never claim PokeIsaac internal distributions or copy its code/art/UI. No delegation.
84 topology enforces boss depths6/7/8, real loop styles,2gold/1shop combat-only
geometric leaves, early treasure/mid shop, support+risk quotas, max-adjacency secret.
Room archetypes/cover/rosters, connected32px navigation and door85px clearance must
agree. Large ordinary rooms2waves:1.15s break, ONE reward/charge and final coin+1.
Optional source-hero guardians must load their actual art/name; no boss artifact.
Keep fixed stage HP/damage curves, manual launch/delayed seeker/random-on-hit
ricochet and ordered83 contacts; no DPS-adaptive enemies or auto aim/movement.
Reserve every cached unpaid offer. First2treasure presentations/floor contain a
real combat mechanic if available; stats/luck/books don't satisfy that guarantee.
New combos use finite wall/parent-only return/fire caps, no recursive children.
Reward/chest/resource landings must stay reachable32 and >=70px from portals.
Normal items auto-collect, replacement actives require F and preserve old charge.
Prune consumed swap records; never auto-chain active swaps or refill charges.
New save84 key imports profile ONLY. Keep old80 run+volume intact and exact root83
in dungeon83.html. Old modules/assets/diagnostics immutable; old test URLs only
redirect to archive83, normalize only those redirects in83 pin checks.
Run full tests,3000floor invariants,84 browser/rules/crate/decision/mobile failures,
archive83, actual DOM-input play and isolated performance. Distinguish fixtures,
full-information controllers, headless CPU/rAF measures and human fun evidence.
Preserve unrelated tools/sprite-sources/butter-chibi-release.webp.

## ACTIVE v83: two review iterations, honest hits and exploration decisions

Read docs/dungeon83.md. Compare PokeIsaac by observed offline gameplay only;
do not copy its code/art/UI or claim all stages/shop/items were played.
83 contacts resolve enemy circles/first solid in time order; retain finite pierce,
range,82 manual launch/delayed seeker/random-on-hit ricochet and loot RNG split.
Re-evaluate after proc knockback/deaths. No phantom hidden-target procs.
Journal is visited enabled visible rooms ONLY. Navigation goes through visited,
cleared unlocked doors; no auto move/aim/teleport/key spend/hidden-room leak.
Target selection is temporary UI state, memory derives from existing saved rooms.
Shop peek uses real shopPrice, budget/stat deltas and no auto payment; active
items are NOT permanent rarity stat gains. Keep F/key/drop/source-pool rules.
Same save80 key, unchanged81 cached whole original art/anchors/source releases,
body nav81 and fixed stage balance. Exact82 root is dungeon82.html. Old tests
redirect to archives only; keep old engines and diagnostic JSON/source pins.
Run full unit/browser83/decisions/mobile/current82 archive/source/native checks.
Keep evidence distinctions and do not equate automated results with human fun.
Preserve unrelated chibi WebP. No delegation.

## ACTIVE v82: manual launch, delayed homing, random hit ricochet and wooden crates

Read docs/dungeon82.md. User clarified: launch along manual aim, homing only
after flight; ricochet chooses a random direction ONLY after an actual hit.
No nearest-target steering for plain junior/scythe. Seeking-item grace0.12s,
forward visible target, bounded turn; post-ricochet grace too. Use combatRng,
never loot/reward RNG; preserve finite ranks/budgets and pause/save determinism.
Shots share collision82 visible crate bounds, body/nav retain ground footprint.
Sweep nearest solid with the real radius, including inside starts; beam/melee/
king stone can break crates. No shooting rocks/gaps/gold chests open. Preserve
3%/30% drop rates, key/F rules, one reward per crate and existing save80 key.
Root82 reuses unchanged81 cache/art/animations/feet/muzzles/release markers and
nav81; exact81 root is dungeon81.html. Old engines/art/diagnostic JSON stay intact.
Old81 test/browser/perf entry URLs redirect to archive81 only; normalize those
URL-only changes when verifying old81 hashes, do not rewrite diagnostic pins.
Run full tests, browser82, generated-room mouse crate fixtures,81->82 exact
continue, archived81 and source checks. Fixture is not natural earned gameplay.
Preserve unrelated chibi WebP. No delegation.

## ACTIVE v81: performance only; same80 combat and exact active save

Read docs/dungeon81.md. Root81 reuses unchanged80 content/save/audio/art and
an otherwise identical engine whose normal-enemy steer import is optimized81.
Exact80 root is dungeon80.html. Preserve every80/older engine and diagnostic pin.
No balance, timing, RNG, enemy count, source pose/size/foot/muzzle changes.
No new save key or migration: continue butter.dungeon80.v1 exactly.
Whole source-cell CPU caches are bounded24MiB/192entries; do not upload huge
atlases into each cache context. Base terrain redraws on room/size/art/geometry
changes; minimap redraws on visible map changes. HUD20Hz, phase/input actions
immediate; simulation/render still every rAF. Retain image/storage failure paths.
Run unit/replay equivalence, browser81 and archived80, source checks and native
inputs. Run paired cold-entry performance checks WITHOUT concurrent tests or CPU
profiling; label headless fixture/CPU submission time vs user FPS/GPU memory.
Original images are NOT reduced/replaced. Preserve unrelated chibi WebP.
No delegation.

## ACTIVE v80: connected roguelike algorithms, not a PokeIsaac code copy

Read docs/dungeon80.md and its23-row acceptance map. User explicitly authorized
implementing all comparison items until complete. Root80 has versioned80 modules;
exact79 root is dungeon79.html. Preserve79 and every earlier engine/art/hash pin.
Original whole Butter/Velvet/monster/boss sprites, source poses/feet/muzzles stay.
No new rigs, split limbs, fabricated source clips or copied PokeIsaac code/assets.
Source-specific pools, tier gates, actual-owned luck, category-history quotas,
pending reservations and discarded IDs must remain separate. Preview/map/render
consume no RNG. Keep3% crate/30% gold chest; no free start or normal-clear artifact.
Gold/shop geometric leaves attach ONLY to combat. General secret maximizes core
adjacency; supersecret is a separate terminal. Conditional omen attaches to boss,
never invalidates gold/shop leaves. Optional rooms/styles/loops and real variable
arena bounds share navigation, body/shot collision, doors, pointer and stone bounds.
All teleports land reachable. No ordinary enemy may phase through cover.
XP loops carry all excess and queue every3-level lesson; menus freeze every clock.
Junior/senior ranks and queued plans/casts have real effects. No free active refill:
swap drops previous charge; real cleared fight charges once. Dice keeps source
pool and discards; paid stock/forge/deal cannot auto-pay or duplicate current active.
Both boss exits actually choose branches. Gate eligibility uses real HP hits,
history and deterministic seed. Never force troll pickup to leave a room/floor.
Five source roles have regional AI variants; bosses have weighted history-aware
four-pattern selection, committed three-stage phases and four behavior affixes.
Only indirect cues, including new attacks; no firing rays/cones/safe wedges.
Fixed stage curves NEVER scale enemies to a player's damage. Normal route remains
normal after strong builds. Cleared-run-only eclipse remix changes behavior/biomes.
Save80 imports79 profile only, leaves its active/volume keys untouched. Validate
school/queues/actives/new rooms/progress and preserve exact resume. Keep profile
settlement idempotent and report completed-vs-fixture/native/policy separately.
Run all tests, browser80 and archived79, native inputs, and full-information policy
diagnostics; record source hashes. Do not equate bots/tests with human fun or
commercial release quality. Preserve unrelated chibi WebP. No delegation.

## ACTIVE v79: explore for loot, no free starter artifacts

Read docs/dungeon79.md. Root79 uses engine/save/world/loot/renderer/UI79 with
unchanged77 content/build/shots/CSS and78 indirect hints. Exact78 root is archived
as dungeon78.html; do not modify77/78 source art/rules or old diagnostic pins.
No start pedestal/chest/item/loadout grant on any floor, including unlocked starts.
Treasure rooms and boss clears have one cached walk-over artifact; ordinary
combat has no guaranteed artifact. Wooden crate3%, gold chest30%, combat room
gold-chest placement20% independent layout RNG. These are fan-game rates, not
verified PokeIsaac rates. Luck affects rarity, not container occurrence rates.
Secret/archive/trial/rush now offer golden chests, not guaranteed artifacts.
Shops and paid HP contracts remain deliberate purchases. Gold chest requires
cleared room, proximity and explicit F/key1 once, fallback3–6coins+one supply.
Keep collision/navigation and whole original characters unchanged. Drops land
reachable, separated and away from player for preview; auto pickup38, no drafts.
Pending floor artifacts reserve IDs but never count as owned luck/stats. No RNG
in rendering/preview; broken/opened/taken and RNG survive exact save/resume.
Boss artifact is separate from boss augment. Unwanted trolls may be left behind;
never force artifact pickup to leave. Augments still first two bosses only.
Save79 imports77 profile only; active77/78 stays in archive and must not be
overwritten, including old volume preference. New rule requires a new run.
Run npm tests, browser79 and archive78. Label room/drop/boss fixtures separately
from native input and full-information diagnostic policy; no automated fun claim.
Preserve unrelated chibi WebP. No delegation.

## ACTIVE v78: indirect casting hints, presentation-only shared77 rules/save

Root uses dungeon78 client/renderer/hints and unchanged77 CSS/engine/content/save.
Read docs/dungeon78.md. Archive dungeon77.html is byte-identical previous root.
User explicitly rejected exact enemy casting angles: no predictive rays, spread/
safe wedges, dash corridors or exact windup hit footprints. Keep original whole
poses; use small body glints/dust and fixed-size soft ground location hints.
True ground impact may appear only once the attack is active. Do not remove
player bomb, environmental hazards, real projectiles or player aim markers.
Enemy facing during windup/attack follows committed aim/velocity, not live player.
Rendering must not mutate state/RNG or alter simulation, attack timing or damage.
Same butter.dungeon77.v1 save: continue77 exactly, no migration/refill/new run.
Reduced motion retains static hints; pause/resume uses existing gameplay clocks.
Run npm tests, browser78 and archive77. Label presentation fixtures honestly.
Preserve original art/old source pins and unrelated chibi WebP. No delegation.

## ACTIVE v77:42 artifacts, real rarity, plain stats and explicit troll tradeoffs

Root loads dungeon77 client/content/build/economy/engine/shots/save/UI/renderer.
World/biomes/bosses/encounters/progress/art76 stay unchanged and reused.
Read docs/dungeon77.md and assets/items77/CREDITS.md. Exact76 root is archived
as dungeon76.html (SHA256641423d17c136fedc096eceeeb19505b79101873ee8e2e0422fe5d4defb39789).
Old76 engines, source/diagnostic hashes, canon art and policies remain unchanged.
42 unique artifacts,24 new (12 stat,6 mechanic/rarity,6 troll);4 rarities0..3.
Grade-first sampling prevents item count from biasing tier odds. Eligible/unowned/
unlocked pools, safe first gift, separate loot/reward RNG and no reroll on inspection.
Stats derive from all held items. Source-release floor applies to attack interval;
never redraw/recolor/split original characters or alter their anchors.
Rarity count effects and drawbacks must match actual damage/rate/HP/speed/price.
Troll warnings and actual preview precede radius38 auto-pick. Shops remain F-only,
display/base-discount/charged cost agree. Contracts must charge real10 maxHP.
Bomb radius/damage snapshot at placement; warning/self-harm match radius.
Echo queues preserve frozen origin/plan/time through menus/save; children never
split recursively, source projectile/fire limits remain. UI/preview/map is pure.
New SAVE_KEY butter.dungeon77.v1 imports76 profile only, old active stays archived.
SVG24 icons are independent fan-code art; preserve hash/cells/gutter. No SVG
external references, scripts or new dependency needed. Original art stays intact.
Run npm tests/art77/canon/original and browser77 plus archived76. Separate actual
DOM3-room input from explicit troll/price/boss fixtures and full-information policy.
Never equate test wins with fun. No delegation. Preserve unrelated chibi WebP.

## ACTIVE v76: tactical room crawl, compositional builds and replay unlocks

Root runs dungeon76 modules. Read docs/dungeon76.md and assets/sanctuary76/CREDITS.md.
The exact previous root is dungeon75.html (SHA2562b63f1ca823be0b5f2389918feea40dc4cc5ad8a95378e267717ad6a87d21c6d).
Old75 engine/world/art/diagnostic source pins stay unchanged. No delegation.
Room20/21,12 tactical templates tie cover and enemy roles together; retain actual
cover after narrow doorway aprons, shared physical collision and connected32px
navigation. Gold2/shop1 remain geometric leaves attached only to combat.
At most2 strong windups,0.34s apart, committed targets. Each boss3 patterns;
half-HP changes only at commitment; recovery damage ×1.25.
One shared immutable shot plan carries trajectory/status effects across pellet,
charge/fan/beam/melee/children. No recursive splitting. Caps100 friendly/90 hostile/
35 fire/80 zones. Charged input cancels in menus, pending source casts do not.
Butter whole poses/size80/foot/-22.4Y/flip/muzzle/source releases are unchanged.
Playable Velvet uses unchanged source71 whole cells at fixed.8 across all clips.
Do not fabricate additional original clips or directional art.
Forest/book hazards affect both teams; portals also move both teams safely.
Event/augment/trial/pause freezes gameplay and deadline clocks. Auto-pick38 and
boss-only augment rules remain. Events quote without mutations, pay/grant once;
shop never auto-spends. Resource RNG is separate from loot RNG, safety supply
after3 dry clears if a key/bomb resource is0. Current effects must match UI.
Content unlocks persist at checkpoints, not flat permanent attack inflation.
SAVE_KEY butter.dungeon76.v1 imports75 PROFILE only; old active run stays in75.
Keep exact pending queues/plans/biomes/transactions on resume, never free refill.
Renderer/map/UI are read-only. New fan atlas PNG/WebP and measured alpha24 bounds/
feet/5px gutter/hash pins must remain. Check-art76 and canon/source checks required.
Run npm tests, browser76 plus archived75/74. Native DOM3-room run is separate
from boss/event/Velvet fixtures and full-information policy runs. Tests and
policy win rates do not establish fun, human difficulty or commercial quality.
Preserve unrelated tools/sprite-sources/butter-chibi-release.webp.

## ACTIVE v75: walk-over artifacts, boss-only augments and plain wooden crates

Root uses dungeon75 client/content/engine/save/renderer/css; world74 and original
artifact content74 are intentionally reused unchanged. dungeon74.html preserves
the previous root byte-for-byte. Read docs/dungeon75.md and sanctuary75 credits.
Ordinary/start/gold/secret/challenge pedestal stores ONE cached item ID (or null
for4coins), never3 offers. Radius38 walk-over pickup while playing/cleared only;
mark taken atomically before grant, duplicates give4coins once without reroll.
Do not auto-spend in shops: purchases/restocks stay proximity-checked F actions.
Only floor0/1 boss kills auto-open augment phase with3 cached unowned choices.
One choice per boss,2 total; final boss opens exit, NOT a pointless final draft.
Next floor is gated by taken augment. Pause/inventory/blur/save keep the exact
offer and all source queues/clocks/counters; no free refill or double selection.
Four fan augments are separate from12 artifacts: fourth-shot side children,
finite boulder fire trail,3-crate bomb supply,2s survivor-hit repulse. Real effects
must match descriptions, obey original source release/shared collisions/caps.
Internal pot is now visibly a plain wooden crate, never gold-chest art, including
missing-image fallback. Keep new PNG/WebP hash/alpha24 bounds/177px gutter/foot.
Hero artwork/scale/foot/muzzle/source timings and old source pins stay unchanged.
Save butter.dungeon75.v1 imports74 PROFILE only; active74 stays in archive. Never
write old keys. Preserve old volume preference without writing74. Run npm tests,
art75/74, canon/source checks, browser75 and archive74. Label boss/render fixtures
separately from native auto-pickup input and policy diagnostic runs. No bot/test
result proves fun. Preserve unrelated butter-chibi-release.webp; no delegation.

## ACTIVE v74: three-floor expedition, legal leaf rooms and shared random terrain

Root now runs dungeon74 client/content/world/engine/save/renderer/css. Read
docs/dungeon74.md and assets/sanctuary74/CREDITS.md. dungeon73.html is the
byte-identical previous root; old rules, diagnostic source pins and original art
remain unchanged. Do not delegate without explicit authority.
Each seeded floor has15 rooms. Gold2/shop1 must each have EXACTLY ONE geometric
neighbor of type combat, NEVER boss/challenge/secret/start. Build core then legal
terminal leaves; do not merely hide illegal doors. Three themes/three bosses;
boss gift must be taken before descent, only third floor wins. No descent heal,
charge/resource reset, permanent stat inflation or adaptive build punishment.
Random obstacle AABBs and slowdown apply identically to player/enemies/dashes/
spin/knockback. Max actor radius29, navigation grid safety32. Keep all door aprons
clear and the free graph connected. Gaps block all actors but not projectiles;
shots break chests, bombs break non-gap cover. Never let enemies phase through
geometry to fix navigation. Renderer/map are read-only and consume no RNG.
Challenge is opt-in2waves; confirmation/pause freezes all clocks, one reward/
battery charge after both waves. Restock proximity/cost3 then5/max2, never refill
service stock. Twelve unique artifacts, six real pair mechanics, finite proc and
projectile budgets; no recursive fragment splitting. Keep UI/rules consistent.
Keep original whole Butter poses size80/shared foot/-22.4Y/uniform flip/source
muzzle and release clocks. No generated character replacement or fake4views.
New backdrops/atlas are AI FAN environment art; PNGs/hash pins/17px alpha24 gutter
and foot anchors preserved. Existing original monsters/bosses/icons stay intact.
Save butter.dungeon74.v1 imports valid73 PROFILE only when absent. Never write73
keys or migrate its active run; archive provides continue. All floors, source
queues, trial waves, destroyed cover and resources survive valid save/resume.
Run npm tests, art74/73, canon/original/source71, current browser and archived73
browser. Separate native DOM-only runs, presentation fixtures and full-information
policy reports. Neither automated wins nor tests establish human difficulty/fun.
Preserve unrelated tools/sprite-sources/butter-chibi-release.webp.

## ACTIVE v73: PokeIsaac-inspired room crawl and coherent asset-led presentation

User chose PokeIsaac as the desired style and requested professional-looking
asset-based implementation. Root now runs dungeon73.js/content/world/engine/save/
renderer/css. survivor72.html is byte-identical previous root; all old engines,
source art and balance pins remain untouched. Read docs/dungeon73.md and
assets/sanctuary73/CREDITS.md. PokeIsaac was played/read as a reference; NO game
code, Pokémon art, map data or UI was copied into the repository.
Scope is ONE complete seeded13-room floor, not a claim of a whole commercial game.
Movement and fire are independent; arrows or mouse held fire, twin touch sticks.
Committed pointer targets/keyboard directions, source muzzle/facing/release clocks
must agree. No pointer inertia. Whole Butter poses still size80, shared foot,
-22.4Y, uniform flip including muzzle. Never fake four source directions/cutouts.
New AI-generated room and isolated object sheet are FAN environment art, not
original Trickcal extraction. Keep PNG sources/hash pins/33px gutter/foot anchors.
Dark green/honey UI, actual original monsters/artifact icons/VFX, quiet floor and
legible tells. Renderer/map stay read-only. Reduced motion keeps a static pose.
Tree floor graph guarantees start,7 fights,2 key treasure rooms,shop,boss,secret.
Normal doors open on clear; keys pay once; secret wall opens only from nearby
real bomb. Rewards/battery charge once per enemy room; safe rooms never charge.
Eight unique items with real return/split/homing A-B-A/lightning/fire/parry/gun
mechanics and3 automatic pair synergies. Cancel/revisit never rerolls offers.
When another room grants an offered item, remove only owned choices, no RNG use.
Shop requires proximity, stock and funds. Save/choice/pause/room transitions
preserve pending source casts; Yellow Card still stronger gun and two8s rocks.
One shared fixed room view bounds whole stone inside visible scene; no gravity.
Shady teleports to a committed warned point then slashes; below-half patterns
add radial shots/ground warnings, never retroactively change an existing tell.
Save key butter.dungeon73.v1 NEVER migrates/writes survivor keys. Previous growth
and runs remain in survivor72.html. New records/discoveries settle once; no new
permanent stats or paid/gacha/online progression claimed. Menus freeze all clocks.
Run npm/art/canon/source checks, new unit/browser and archived72 browser. Keep
real DOM/input-only exploration separate from fixtures/full-information policies;
neither win rate nor tests establish fun or aesthetic approval. Preserve unrelated
tools/sprite-sources/butter-chibi-release.webp. Do not delegate without authority.

## ACTIVE v72: stronger gun, viewport boulders and painted map

Root runs survivor72.js/engine/content/profile/renderer/art/scenery/camera/boulder;
survivor71-world.js and butter-gun-motion71.js are reused unchanged. Previous root
is verbatim survivor71.html. Read docs/survivor72.md and new storybook72 credits.
Gun primaryStats is the single source: same-rank slingshot damage times1.5 rounded,
interval .34s, extra penetration, prior return/ricochet/fragments/fusions retained.
King rock uses original release/muzzle but direction from combat foot; speed640,
radius36, life8 LIVE seconds, no gravity/world/cover bounce. Reflect within CURRENT
gameplay canvas camera bounds, accounting for full painted silhouette and ring.
Shared cameraFor/arenaFor must match render and simulation in CSS logical pixels.
Camera translation retains screen-local stone position; resize remaps normalized
position; do not create damage sweeps across resize/warp. Exact corner reflects
both axes and residual distance is preserved. Renderer projection is pure and
works during paused resize. Yellow Card still two source-clock casts per one18s
cooldown; no changes to Butter whole-pose art, anchors, facing or muzzle transform.
New painted floors/props/stone are explicitly AI-generated FAN art, not extracted
originals. Keep PNG sources, WebP hash pins and measured shared prop foot anchors.
Terrain48tile/12MiB cache limit and depth sorting remain. World/RNG not mutated
by scenery. Original art/engines/balance pins stay untouched for archived games.
SAVE_KEY butter.survivor72.v1 imports valid71 PROFILE and ACTIVE once when absent.
Migration preserves identity/RNG/HP/resources/queues/cooldowns; caps existing
boulder remaining lifetime at8s without refill; refreshes offer text by same ID.
Do not grant rewards or write old keys. Run npm/source/art/canon/browser72 and
archive71 regressions. Separate native input-only run, fixtures and48-run policy
diagnostics; screen viewport affects boulder coverage, not a human balance claim.
Preserve unrelated tools/sprite-sources/butter-chibi-release.webp.

## ACTIVE v71: larger map, apostle elites and Yellow Card

Latest user explicitly authorized map/population/combat changes. Root now runs
survivor71.js and its engine/world/content/profile/renderer/scenery/art modules;
survivor70.html is the verbatim previous root. v69/v70 preservation rules below
protect those archives, not a prohibition on new v71 rules. Read docs/survivor71.md.
World3800x2800, ten reachable POIs, two mandatory seals within1100 of spawn.
One marked chest guarantees Yellow Card as a CHOICE, never grants it silently.
Ordinary wave groups1/2/3/4, MAX_ENEMIES240, hostile shots140; six regular roles
plus Shady/Velvet/Erpin original whole-pose elite echoes. No retarget after tell.
Elite AI/attack radii, source-pose timing and visual tells must agree. Shady's
collision-checked teleport is six stationary slashes; Velvet132px moving spin;
Erpin four committed, nonhoming magic shots. Source skills vs fan rules are in
assets/trickcal-elites71/REFERENCE.md. Do not claim original boss AI or live balance.
Yellow Card: E spends one18s cooldown for two1.1s casts, each with its own source
release and cast-only immunity. Pending second cast must persist/freeze exactly
once. Primary gun inherits rank2 return/ricochet, rank3 fragments and fusions.
Gun motion uses original OW1_Attack2_1 aim/fire/recoil1.2..1.85, event1.4333334;
walkGun is SAME-rig Move composition, not a discovered named clip. Shared80px
Butter foot/-22.4 Y/facing/muzzle stay intact. No replacement cutouts/art35.
New original-source atlases/credits/hash pins are separate; old art is untouched.
Five exact Shady source frames are transparent teleport transitions, not cropping;
check-source71 allows only those identities, never arbitrary missing silhouettes.
Only10 elite clips are decoded; scenery LRU stays48tiles/12MiB, not total memory.
SAVE_KEY butter.survivor71.v1 imports only valid old PROFILE once when absent;
old active runs/key remain untouched and playable in survivor70.html. No gameplay
snapshot migration or reward for importing/continuing. New snapshots validate
new roles/queues/world geometry/card fields. Preserve original volume preference.
Run npm test, source71, canon/original/platformer art, new browser71 plus old
browser69/70 at survivor70.html, and source/archive regressions. Keep a native
input-only run separate from fixtures and multi-seed policy diagnostics. Neither
technical success nor policy win rate proves fun/aesthetic approval. Balance
records carry source hash and per30s telemetry. Preserve unrelated chibi WebP.

## ACTIVE v70: storybook presentation, v69 rules/save unchanged

User requested prettier Trickcal-aligned maps/assets. Root now loads survivor70.js/
survivor70.css and survivor70-renderer.js. Previous root is verbatim survivor69.html.
Keep survivor69 engine/world/content/profile, balance data hash and save envelope
unchanged; __survivor69 remains the intentional compatibility test hook (70 alias).
Read docs/art/STORYBOOK70.md for palette, asset provenance, layering and limits.
Original character/monster/artifact/effect files, source frame geometry, shared
size80 foot/-22.4 Y/facing/muzzle and release clocks are unchanged. No art35 fallback.
survivor70-art.js contains clearly labeled fan-code vector props/icons, NOT newly
extracted original assets. Original pillow/weather icons and forest/night pictures
are reused unchanged. Jua is local/pinned, OFL included; no runtime remote requests.
Scenery roads follow v69 pathTo; decorations/caches must NEVER modify world/RNG.
Cover footprints come from actual obstacle AABBs; bodies depth-sort with actors.
Hazard/rift/zone radii stay exact and phase clocks stay frozen in menus. Original
hero draw remains uniform, opaque and unfiltered. Terrain LRU max48 tiles (12MiB),
not a claim about total memory including original atlases. Short-landscape HUD
keeps the center clear; all major controls/choice text remain reachable.
Run npm/art/canon, check-survivor69-browser (CURRENT rules under new UI), new
check-survivor70-browser and source/archive regressions. Native real-input run
also exercises new UI. Screenshots are candidates, not new approved Butter art.
Preserve unrelated tools/sprite-sources/butter-chibi-release.webp.

## ACTIVE v69: mechanical builds, seeded exploration and authorized meta growth

The user explicitly requested mechanic-changing upgrades/fusions, varied seeded
map objectives, permanent progression and measured difficulty. This supersedes
v68's no-meta rule for the current game ONLY. Root runs survivor69.js; previous
root is byte-identical survivor68.html. All old engines/source artwork stay intact.
Read docs/survivor69.md for formulas, scope and diagnostic limits. New content/
world/engine/profile/renderer modules separate RNG, rules, persistence and view.
Each move has3 ranks, every rank adds an actual mechanic; no flat-stat run offers.
Five explicit two-Lv3/core fusions, max2 per run. Recipe pin never rerolls current
offers/consumes RNG; it guarantees a future ingredient/ready target fusion.
XP overflow and map reward choices each spend exactly once. Menus freeze all
clocks, world hazards, rift progress and shots. Renderers/map views are read-only.
Two reachable rifts must be sealed: final guardian normally spawns at210s, or the
player may explicitly summon at a completed seal during120..165s. The extra3
shards are WIN-only, never paid for calling/abandoning. Only real boss death wins.
Cover collides with player/enemies and both sides' shots.
Six POIs (2 rifts/chest/spring/thief/shrine) and hazards are seeded separately from
combat/loot. Same seed/map reproduces routes, all POIs must remain reachable.
Meta: HP+15/speed+6%/magnet+24/rerolls+2 hard caps, NO permanent damage bonus.
Maps/loadouts unlock through seals/fusion discoveries; harder tiers through wins.
Profile and active run share ONE versioned localStorage envelope. Rewards apply
once by runId, profile+active clearing saved together. Paused/in-flight/queued
choices restore without grants. Blocked/corrupt storage remains playable with
honest warnings. Existing v68/card keys/saves are never migrated or overwritten.
Do not equate policy wins/test counts with fun. Keep per30s damage/level/pressure
samples, mechanic proc/damage totals, terminal records and diagnostic methodology.
Run npm/art/canon, new engine/profile/world/browser tests, native DOM/keyboard
run and multi-seed balance scenarios; protect old v68/card/source regressions.
Intact original whole-pose art, source release/facing, shared80px foot anchor and
short-screen camera bounds remain unchanged. Preserve unrelated chibi WebP.

## ACTIVE v68: survivor replaces cards at the user's request

Root index.html now runs survivor68.js. The previous root is preserved verbatim
as cards67.html; all v58–67 card requirements below apply to that archive, NOT
the new real-time survivor. Existing card saves and engines stay unchanged.
PocketBonk reference: https://pokebonk.com/?lang=ko (duplicate URL normalized).
Direct access was blocked by this environment; public descriptions informed an
independent adaptation, not a verified clone or copied source. See docs/survivor68.md.
Keep intact original Butter poses, source size80/foot origin and one shared facing
for pose/muzzle. No recoloring, per-frame fit, fake four-direction source or cutouts.
Preserve all approved source hashes. Gameplay moves automatically; player moves
and optionally uses E/Space ultimate. Four move slots, levels and core awakenings
must change actual attacks. XP overflow queues every level selection. Menus freeze
all clocks; persistence uses a separate survivor key. Renderer is read-only.
Run survivor68 unit/browser, npm test, canon/original/art and archive regressions.
Preserve unrelated tools/sprite-sources/butter-chibi-release.webp.

## ACTIVE v67: Butter must face the enemy in the card game

Latest explicit user correction supersedes the old unmirrored card presentation.
Current poker.js opts into heroFacing:-1 and heroX:220. Flip ONLY the whole
original Butter pose around the shared foot origin, not the scene/enemy/text.
Use the SAME facing/X transform for source muzzle markers and projectile VFX.
All idle/shoot/high/fallback poses retain size80/Y220; X220 (not legacy190)
keeps the entire mirrored high-skill cell inside1000x300 without auto-fit/crop.
Source images/checksums and combat/save timing are unchanged. Shared renderer/
effects defaults stay unflipped/X190 for archived games. Main/renderer/effects
cache67; existing gameplay/profile helpers remain65. Run facing67 unit/browser,
canon/source/art, current poker and archived regression checks. See canon record.

v66 presentation follow-up: root/alias load poker.js66 and release CSS66.
Helpers/engine remain65. The attack dock repeats the exact committed/live counter
and lethal safety from tacticalView; do not predict kill from post-hit remaining
HP alone. Keep it in the sticky mobile dock and1366x768 core viewport. v65 browser
test also protects this follow-up. No gameplay/cache-version migration of saves.

## ACTIVE v65: release-quality loop requested by user

Track the user goal and remaining evidence in docs/QUALITY_GOAL.md and
docs/release65.md. Preserve classic rules and original source art. Optional deep
mode is explicit at the title: scaled HP, counter +2+(turn-1)+current discard
pressure, guard armor doubled, unused scoring slots defend3 rather than2.
Every successful discard adds1 pressure regardless of selected count; next turn/
fight clears it. Deep boss first hit is capped at half maxHP; wardUsed changes
ONLY at actual impact. All preview/trace/HUD/save paths must agree. Classic
remains4 attacks/FIGHT,3 discards/TURN plus relics, max5 scoring / full8 discard.

poker-profile.js handles local versioned snapshots, including pending/applied
shots; never grant a refill/reward on resume. Reject corrupt snapshots; blocked
storage remains playable with a warning. Cache checkpoints by meaningful state,
not animation clocks. Run records are display-only, never permanent stat growth.
Settings (volume/motion/coach) persist. New run confirms replacement of active
save. Tests default to no persistence; test=1&persist=1 explicitly exercises it.

poker-release-ui.js is read-only. Shop comparisons use held hand / next normal
fight first turn, clearly labeled as a SAMPLE not future EV; honor mode/caps/
relic fold. Main board and visible completed-hand list stay accessible. Detailed
relic info folds; order controls remain accessible. Desktop core fits1366x768,
mobile uses sticky attack dock. Main/engine/order/hand/profile/UI/audio use65;
feedback64/source renderer unchanged. Required new checks: release65 unit,
check-poker65-browser.mjs, check-poker65-run.mjs native deep6-room resource run,
and prior current/archive/npm/art checks. Preserve unrelated chibi WebP.

## ACTIVE v64: event-driven button and card feedback

User requested game-like button animation. poker-feedback.js/css are presentation
only: no engine imports/state/RNG/action timers. Keep keyed card nodes so selection
transitions/focus survive sync. Discard ghosts are inert/aria-hidden/pointer-free,
removed on finish/cancel; deals stagger without blocking input. Attack busy state,
committed-card/trace motion and real-impact button label follow existing engine
events, never move hit timing or defer actions. Reduced-motion disables JS/CSS
motion and changing the preference cancels existing UI animations. Menus cancel
background flourishes. Source art/renderer and all v63 rules remain unchanged.
Root/current alias load poker.js64 plus feedback64; engine/order/hand remain63.
Run check-poker64-browser.mjs and existing required checks. See docs/feedback64.md.

## ACTIVE v63: allow discarding the entire hand, not only5

Latest user request overrides the old1..5 discard limit. toggleCard may select
all actual hand IDs (currently8); discard validates1..hand.length UNIQUE current
IDs and spends exactly ONE discard use irrespective of card count. Keep max5
SCORING cards/classify/evaluateHands unchanged. Do not confuse these two limits.
selectAllCards toggles full selection/clear in pick only; it never draws, fires,
changes RNG/resources or refills a budget. Zero discard budget may select but
cannot execute a discard. Partial selection -> select-all selects the whole hand.
No selection/discard while resolve/paused/shop/title/end phases. Invalid/duplicate/
foreign IDs are atomic no-ops. Small finite piles may recycle previously discarded
cards at exhaustion; conserve all unique deck IDs, no hidden extra draws.

UI adds full select/clear next to existing clear-selection and discard controls.
Keyboard1..8 and touch both select all8 individually; Enter/Space on bulk button
must not auto-fire. Pressed state/8-card label/disabled state update, inspection
and automatic scoring remain independent. Helper text distinguishes8-card discard
from5-card scoring. JS/CSS/engine/order/hand imports63, current alias updated.
Read-only diagnostic discardPlan may still choose at most5 by its heuristic; it
is NOT a gameplay restriction or reason to alter combat/balance. Run discard63
unit/native desktop+touch browser, current poker58-62 and required archived/
npm/art checks. See docs/discard63.md. Preserve unrelated chibi WebP.

## ACTIVE v62: equipped relics raise real attack/discard caps

User explicitly requested increasing attack/discard counts through relics.
Base caps remain4 attacks/FIGHT and3 discards/TURN; resourceLimits(g) derives
installed bonuses from unique relic IDs. extraHand adds1 attack, extraDiscard
adds1 discard. Both fan relics cost8 G, use one of4 slots, cannot duplicate-stack.
Shop guarantees at least one UNOWNED resource relic among3 offers if any remain;
stock is still seeded/cached/no reroll by browsing; draw RNG is independent.

startFight fills both derived caps; nextHand refills only derived discard cap.
Buying/replacing in shop NEVER refills or adds to current remaining budgets.
Clamp remaining counts down if a cap shrinks. Replacement preserves the chosen
slot and removes its bonus; no repeated-equipment refund farming. resourceLimits
and relicResourcePreview are pure and must not consume RNG/change charges.
Passive resource-stage effects have NO score proc and ignore slot order.
Empty/bell still use actual current-turn remaining discards, now possibly4.
Fifth attack/fourth discard must really work, not just show bigger denominators.

All HUD, shop future-budget text, notices, loss text, help and purchase/replacement
comparisons use derived caps; baseline rules are labeled basic4/3. resource stage
badge is explicit. JS/CSS and main/engine/order/hand imports use62; poker58.html
remains a current alias. No new source character/monster/projectile art. Existing
original artifact icons and provenance remain unchanged; new utility names are
fan creations. Run resources62 unit/native first-two-fights acquisition browser,
poker58 full run, order59/hands60/turn61 and all prior required npm/art/archive
checks. Fixtures after the native acquisitions are labeled separately. See
docs/resources62.md. Preserve unrelated chibi WebP.

## ACTIVE v61: discards are per turn, attacks remain per fight

Latest explicit user request overrides the v58-60 fight-wide discard rule below.
DISCARDS_PER_TURN=3. createGame/startFight initialize it; nextHand refills exactly
3 ONLY after a surviving attack+counter or legal pass starts the next turn.
Never refill inside replenish (also used by discard), on click/impact, pause,
help, inspection, reorder, elapsed time, death or fight clear. No unused carry.
Hands remain4 per FIGHT; normal counter/last-hand loss rules are unchanged.
Unscored held cards and finite draw/discard piles still carry as before.
Empty/bell score the committed CURRENT turn's remaining discards. New turn
recomputes them with3; never retroactively change pending damage/charges.
All live help/title/shop/relic/notice copy uses per-turn scope. Root and poker58
load poker.js61; engine/order/hand imports61; unchanged CSS stays60. Older dice
archives and all source art stay untouched. Run turn61 unit/native desktop+touch
browser, poker58 full run, order59/hands60 and all required archives/npm/art checks.
See docs/turn61.md. Preserve unrelated chibi WebP.

## ACTIVE v60: show completed hands without changing attack selection

User asked to see what the current hand has achieved. Root/poker58.html now use
poker.js/css cache60; engine and order UI remain59, with NO combat/math changes.
poker-hand-ui.js is a pure view of evaluateHands/bestHand: display all completed
scoring patterns, real damage and level; automatic strongest first, banned last.
Banned-but-completed hands remain inspectable and explicitly not playable.
Do not hide this list inside the existing closed handbook. It lives below cards.

Inspecting a badge only changes local presentation: cyan outlines + exact card
labels/chips/mult/guard. Gold scoring borders and attack preview MUST remain the
actual automatic best. Red discard selection remains independent and unchanged.
No RNG/resource/selection/engine writes on inspection. Reset inspection on hand,
turn or room change, keep it on mere discard-selection toggles. Relic reordering
recomputes all damages and best, without turning inspection into manual firing.
During resolve/paused-resolve display ONLY pending.result, including its exact
damage, even though the newly committed boss ban changes live evaluateHands.
Disable inspection until pick resumes; next hand removes old highlights.

Run hands60 unit/browser (native first turn plus separate fixtures), poker58
six-room native-resource run, order59 and all required archived checks/npm/art.
Preserve source art, all engine versions and unrelated chibi WebP. See docs/hands60.md.

## ACTIVE v59: relic slot order is real scoring order

User explicitly requested Balatro-like order-dependent relic damage. Preserve
v58 finite-deck/run rules; do NOT restore a fixed additions-first/final-rubber
order. poker.js/engine/css now use cache59; poker58.html remains a CURRENT entry
alias, not a frozen v58 engine archive. dice57 and all earlier archives unchanged.

Scoring phases: base/training -> each card's chips/finite echo, card-stage candy
and weather in slot order -> hand-stage relics strictly g.relics left-to-right
-> enemy exposure/armor -> on-hit effects. Pillow now aggregates scoring heart
ACTIVATIONS (including echo) and adds .5 each AT ITS HAND-STAGE SLOT, not during
card scoring. Empty adds3 at its slot when discards0. Rubber/paint/ladder/yellow/
rust/mace multiply at their slots, never silently moved after additions. Card,
passive and impact badges are explicit; NOT every swap changes damage. Weather
and echo never proc an extra time merely because they were moved. Previews and
reorderPreview must remain pure/no RNG/no charge changes. Trace phase/slot/active
and result.relicOrder are frozen in a committed shot; existing hit timing stays.

moveRelic validates integer source/destination, bounds and distinct positions;
allow only pick/shop/draft. No moving during resolve OR ANY paused phase, dead
or won. Move is insertion, not swapping identities/charges. Preserve order across
fights; purchases append or replace the exact chosen slot; new run resets.
Never auto-sort the player's relics. bestHand and UI must fully re-search after
order change (a different hand can become strongest), not just change a label.

poker-order-ui.js is read-only markup with exact current-hand neighbor deltas.
Main/shop rails: desktop drag/drop and keyboard/touch arrows; disabled boundary
controls and phase locks. Restore focus inside the visible modal after a move,
never to hidden/inert main UI. Source images/art transforms are unchanged.
Run order59 unit/browser, poker58 native six-room browser and required archives,
all npm/art checks. Order fixtures are explicit, NOT a genuine resource run.
See docs/order59.md. Preserve unrelated chibi WebP.

## ACTIVE v58: finite poker deck and run deck-building

User explicitly requested Balatro-like deck thinning and full poker mechanics.
Root now loads poker.js/poker-engine.js/poker.css. dice57.html is verbatim HEAD
16498c2 index (SHA25616a8e425bba9ef28f17078fe3447dc6b5d0de801eef3000e68aa8f7fc387d066).
v55/56/57 browser tests now target that archive, including optional-art fallback.
All older engine rules below protect archives, not a demand to retain dice in v58.

52 persistent uniquely identified cards; draw8; each fight4 hands/3 discards
(not per-turn). Discard selects1..5, no held-card bonuses. Only scoring cards
leave the hand on attack; refill to8. Draw pile empty reshuffles discard pile,
never duplicates in-flight/hand cards. Fight transition shuffles the edited deck.
Search ALL subsets up to5 for13 exact scoring patterns. Classifier accepts only
scoring cards (e.g. four uses4; extra kicker is not scored). A2345 and10JQKA,
never QKA23. Royal requires matching suit; copied cards enable five/flushHouse/
flushFive. Best actual legal damage is ALWAYS the attack (no card-to-fire button
selection), with guard tie-break. Boss seals previous exact pattern; no-legal
hand with no discards exposes pass consuming a hand/counter. Last nonlethal
attack loses: never infinite throws. Clicking card selects discard, not scoring.

Shop quotes/transactions validate fully before changing money/deck/training.
Remove4 G then6 (2/shop; floor20 cards), copy6 (1/shop/new unique ID), suit/rank3
(2 shared/shop), training5 (2/shop; cap8 upgrades), rest4/+16 once, relic8/4slots
with explicit replacement, pack4/pick1of3 once. Stock is generated only on clear,
no reroll by browsing. Base reward8/elite14 +2 per remaining hand +interest at
floor(gold/5), max5, before reward. No autoheal. Elite HPx1.45/counter+3. Six
fights, boss2300 HP; counter commitment cannot retroactively enrage after hit.
Run reset clears all deck edits and growth. Independent draw/shop RNG streams.
drawHints and diagnostic policy read counts, not future shuffled order; previews
must remain RNG-free. Menu/pause clocks freeze; damages and charges apply once
at original release+travel. No autofire while editing/discarding.

Fourteen existing relic icons/source summaries retained with explicit NEW poker
adaptations; two fan starters paint/ladder. Never claim original live mechanics
or verified license. Butter/monster/source VFX transforms and files are unchanged.
Shared renderer changes ONLY optional idleTitle/idleSubtitle text (old defaults).
Run poker58 unit/browser, all archive browsers, npm/art checks. Native six-room
policy-driven button run is automation, NOT human fun validation. Fixtures are
separate. See docs/poker58.md. Preserve unrelated chibi WebP.

## ACTIVE v57: highest legal damage is the default shot

dice-selection.js is a read-only UI policy using evaluate() damage AFTER relics,
training, exposure, armor and execution. Exclude invalid/boss-banned patterns;
ties prefer guard, then stable order. Recalculate after any hand/scoring change
or new roll/turn, even if the old selection is still valid. A deliberate manual
defensive selection survives unchanged hands, holds and animation frames only.
Freeze selection through committed/paused resolution. doAttack synchronizes
again before committing to avoid stale-frame shots. Never auto-fire merely
because a combination exists; preserve reroll/edit opportunity and input timing.
Engine rules, resources, art and all archives are unchanged. Run selection57
unit/browser, active v55/v56 checks and preserved required checks.

## ACTIVE v56: player agency and less menu friction

Root retains dice55.js / dice-run-engine.js filenames with v56 cache keys and
adds dice56.css. The legacy __dice55 test hook remains intentional. v54 archive
and all source Butter/monster/particle files are unchanged. RNG streams keep
their v55 labels; manual edits consume no game RNG, but naturally alter play.

Two ±1 pip edits per FIGHT, not per turn. nudgeDie is pick-only, validates index,
delta/bounds/budget, auto-holds and invalidates kept on the edited die. It cannot
farm the pillow bonus or add reroll pressure. Suggestions are read-only, show
new combos/tier upgrades, never auto-fire, and disappear if a legal lethal hand
already exists. Last-clicked die is the editing target; [ / ] are keyboard controls.
Synergy hints describe existing relic mechanics, never grant hidden multipliers.
Optional SVG symbol inlining prevents intermittent missing dice icons; it must
never block start and must keep the existing external sprite fallback.

When campPoints hits0, show route choices immediately. travelFromCamp validates
everything before atomically saving camp history and beginning the selected room.
Old leaveCamp/chooseRoute APIs remain for tests; no extra confirmation in the UI.
Enemy HP now210/300/430/560/740/1800 (elites ×1.6). Boss at ≤50% HP gains counter+3
and permanent exposure ×1.35. Store enemy intent/counter at attack commitment:
crossing50% at impact MUST NOT retroactively raise that attack's counter. Both
resolution and paused resolution previews keep the committed intent/result.

Run agency56 tests/browser plus updated v55 UI/resource check, all classic/old
checks and source/canon checks. See docs/agency56.md for manual browser decisions,
sampled policy results, scope and limitations. Never treat bot wins as proof of
fun or describe the manual two-encounter inspection as a full human playthrough.

## ACTIVE v55: six-room dice run with meaningful opportunity costs

User explicitly asked to improve fun by learning from other roguelites. Root
loads dice55.js/dice-run-engine.js/dice55.css; dice54.html is byte-identical to
the old root (blob645baed19a4b4fff9f65dc16a91e550b5f2e8814). Old dice.js/engine
and source assets remain unchanged. v52/53/54 browser checks target that archive.
Shared renderer changes are optional text-label overrides only, default unchanged.

Current rules: six encounters; HP48; each unused SCORING die grants2 temporary
guard (no ribbon duplication), consumed before permanent shield. Every real
reroll adds1 current-turn enemy pressure; all-held/invalid rerolls do not. Enemy
intents cycle explicitly, exposure multiplies damage1.35, pair breaks armor for
the fight. Boss bans previous pattern and retains the no-legal-move pass.
After a clear, NO automatic healing/relic. Camp grants1 activity, elite2. Choose
heal16, one pattern level (chips+8/finalmult+.75 per level, cap3), or one relic.
Relics have4 slots: a full inventory requires explicit atomic replacement, no
silent removal. Remove only that relic's charges. Browsing/canceling cannot
reroll offers for free; cache them until selection or next camp. Route RNG is
separate; next choices are visible before camp spending. Elite HPx1.6/counter+4
are disclosed before committing. Boss HP1600. Training/build/charges carry;
shield/Komi/armor reset per fight, everything resets on a new run. No meta growth.
Previews and diagnostic policy are read-only; apply damage/heal/guard once at
the unchanged source release+travel. Camp/route/reward/help freeze combat.

Run dice-run55 tests/browser, all classic archived checks, source/art checks and
all older platformer/bonk checks. See docs/run55.md for conceptual references,
balance diagnostics and limits. Bot wins are NOT proof of fun or human tests.

## ACTIVE v54: sourced projectile VFX, presentation only

dice-effects.js samples deterministic sprites from the existing pending clock.
Never change combat timing, HP, charges, RNG or source Butter files to animate a
shot. The original release marker gives the muzzle; impact is the existing hitAt.
The atlas combines original Butter rock with seven explicitly credited Kenney
CC0 particles; see assets/dice-fx54/CREDITS.md / atlas.json. Do not claim all VFX
are original Trickcal animations. Weather bolt requires a real weather trace
entry, not ownership. Menus freeze effects. Reduced motion removes flying shots,
flash, rotating stars and lightning; a small static hit ring remains. Atlas load
is optional/nonblocking and failure retains a basic stone. Source whole poses,
uniform scale/anchor and all archives are unchanged. Run effects54 unit/browser,
v53/v52 checks, original art checks and all archived required checks. Screenshots
must clip each 1000x300 filmstrip panel; background overscan isn't sprite damage.

## ACTIVE v53: original artifact references in the dice game

Eight unchanged source PNGs and Korean names/effect summaries are pinned in
assets/trickcal-artifacts53/sources.json and CREDITS.md. This is a 2025 snapshot,
not current live balance or a verified art license. trickcal-artifacts.js labels
original summaries separately from explicit turn/dice adaptations. Six old fan
relics stay; old pillow ID is now 꼭 쥔 행운, NOT the real 코미의 베개 (komi).
Drafts offer two source-reference artifacts plus one fan relic without duplicates.
Previews are read-only. Commit charges/heal once at impact; counters absorb shield
first, charge rage/mace only on real HP loss, and Komi cannot revive zero HP.
Rage/lightning/mace carry across fights; shield and Komi's one-use flag reset only
on new fight; everything resets on a new run. Mace stun requires free/pair and
consumes charge even on a kill. Scythe excludes bosses; lifesteal excludes overkill.
Source Butter/monsters/backgrounds and archived engines are unchanged. Run
artifacts53 tests/browser plus v52 and all archived required checks. Do not equate
the diagnostic policy's win or test passes with subjective fun. See docs/artifacts53.md.

## ACTIVE v52: Butter dice roguelike (user-approved genre change)

The user rejected the pinball and explicitly accepted the proposed dice game
with "ㄱㄱ". index.html now loads dice.js/engine/renderer/css. slingshot51.html
preserves the previous root VERBATIM; bonk engines/art are untouched and their
browser checks now target that archive. Earlier pinball/side-scroller contracts
below protect archives, not a demand for physics/XP queues in the dice game.

Scope: five6-sided dice, two optional rerolls, four patterns (free/pair/kind/
straight), six unique nonstacking run relics, three normal fights then one boss.
An initial three-choice relic draft makes builds available immediately. Each
normal clear adds one relic and heals12 once; fresh runs reset all growth.
Boss bans repeating the previous pattern. When no legal pattern remains AND no
rerolls remain, show a real pass that pays the enemy counter and clears the ban.
Never strand the player behind disabled buttons or hide unavoidable damage.

Hold flags are not score bonuses. kept[i] becomes true only if that die survives
an actual reroll. All-held rerolls are invalid and cannot farm kept/consume RNG.
Scoring order: pattern base -> per-die chips -> finite ribbon echo with candy/
pillow triggers -> unused/spent reroll bonuses -> final rubber multiplication.
Pillow adds .5 mult per kept trigger; ribbon echoes exactly once, never recurses.
Previews and the sampled diagnostic policy are read-only and consume no RNG.
Roll and loot RNG states are independent. Damage applies once at release+travel,
then one displayed counter only if the enemy survived. Menus freeze all clocks.

Source Butter idle/shoot/high cells are unchanged, one original view, uniform80px
scale and anchor(190,220) in1000x300. Do not auto-fit high frames or crop limbs.
Monster source cells fit using one fixed per-role scale. No new character art.
Run dice52 unit/browser, original art checks and ALL archived required checks.
The expected-value sampled bot is NOT a human test, global optimum or proof of
fun. Separate its genuine resource run from explicit browser fixtures. See
docs/dice52.md. Preserve unrelated untracked chibi release WebP.

## v51 pointer correction: NO mouse/touch inertia

The user explicitly rejected v50 mouse aiming as wobbling. Pointer coordinates
must now update g.aim immediately through setPointerAim(), synchronizing the
controller target/applied reference so RAF cannot keep trailing or recentering.
When the pointer stops, both actual angle AND reflection path must stay fixed.
Mouse release fires immediately, with no alignment queue. Touch aims immediately
but still waits for the Fire button. Preserve Shift20% mouse gain and keyboard
fine controls; angular easing/buffered alignment below are KEYBOARD-ONLY now.
Do not restore pointer smoothing under the label of polish. v50 pointer rules
below are historical and superseded. Keep combat, RNG and original art unchanged.
Run test/bonk-pointer51.test.js and the updated check-bonk50-browser.mjs (legacy
filename), plus existing unit/art/browser checks. See docs/pointer51.md.

## v50 aim feel (input only; v48 combat and v49 GUI preserved)

The user reported that aim angles move too fast and feel unfinished. bonk-aim.js
owns angular rate limiting and easing, not a separate cosmetic aim. Preview,
launcher and actual shot all use g.aim. Pointer events update an intended target;
RAF advances the actual angle without overshoot or event-count dependence.
Quick fire requests lock ONE target, align exactly, then fire once. Pause, help,
blur, visibility loss, restart and pointer cancellation discard pending requests.
Never silently fire on resume or let mouse/keyboard E retarget a committed shot.
Arrow taps are .45 degrees (.1 with Shift); held arrows are18 degrees/s (4 fine)
after a .18s hold delay. Shift mouse movement uses20% delta gain. Touch still aims
without firing until the separate Fire button. Direct engine diagnostic aimAt
calls must remain compatible. Do not modify combat physics, RNG, art or anchor.
Run bonk-aim50 unit tests and check-bonk50-browser plus v48/v49 and archive checks.
See docs/aim50.md. Technical checks are not subjective approval of control feel.

## v49 pinball GUI (v48 engine and source art unchanged)

The user requested a GUI improvement, not another genre change. Keep v48 rules,
physics, XP queue and original art untouched. bonk-ui.js is read-only: no game
state or RNG writes. Card comparisons must match actual emitted-ball stats;
fusion tracks cap each ingredient instead of counting irrelevant extra copies.
Enemy intent includes BOTH shooting and danger-line contact when applicable.
During the enemy animation, predict from fromY, not the already moving y.
Help freezes and restores the exact aim/flight/enemy phase; opening help from
an already paused game must NOT resume it on close. Disable header pause while
help is open. Keep all six 400-XP choices reachable on small screens. Mobile
build details start collapsed; touch aiming must never fire until Fire is tapped.
Run test/bonk-ui49.test.js and tools/check-bonk49-browser.mjs as well as all v48
and archived required checks. See docs/gui49.md. GUI tests are not fun validation.

## ACTIVE v48: slingshot pinball prototype (user-approved genre change)

The user explicitly accepted the proposed small Butter pinball roguelike after
rejecting repeated side-scroller improvements. `index.html` now loads bonk.js,
bonk-engine.js and bonk-renderer.js. The unchanged side-scroller entry is archived
at side-scroll47.html; all platformer browser checks now target that URL. Earlier
side-scroller campaign/physics/build requirements below still protect the archive,
not a demand to force21 rooms or real-time platform movement into the new game.

Current scope: three seeded encounters then one ghost boss,3 normal monster roles,
8 stackable run upgrades and2 explicit fusion goals. No meta growth. Aiming is
free; one committed volley resolves before ONE enemy turn. No damage during aim.
Excess XP queues every level choice; all choices finish before enemy/next phase.
Walls, round bumpers and enemies use shared reflection equations with <=1/240s
physics substeps. Low chains use finite level-scaled hops, clear target on impact,
allow A-B-A and exclude only the immediate victim. All balls expire by6s; recall
still pays the normal enemy turn. First returning ball sets the next launcher X.
Split children never split again (64 ball cap). Explosions pay kill XP once.
King is earned on hits, costs100 at firing, pierces enemies/pegs and scales with
upper upgrades. Fusion conditions/effects are in bonk-engine.js, not UI-only claims.

Keep original Butter/monster files and the one original camera view unchanged.
The procedural table launcher shows aim; do not fabricate a rear/up-facing rig.
HERO_PRESENTATION uses one uniform scale/anchor for idle/shoot/high; full source
cells must fit. First queue release follows butterReleasePoint. Do not fake
moving source hands or auto-fit frames. Canon and source bounds still apply.
Run bonk48 tests/browser plus ALL archived required checks. The aiming solver is
full-information diagnostic automation, NOT a human playtest or proof of fun.
See docs/bonk48.md. Preserve the unrelated untracked chibi release WebP.

## v47 combat spaces and committed attacks (supersedes v45/46 geometry)

The user rejected v46 as boring. Do not equate extra build choices, tests or a
bot win with fun. The reported barrage seed is 1793686699326: formerly holding
J for20s killed2 enemies at full HP on isolated platforms. WORLD_VERSION=47:
combat/elite rooms now have a1450..1940px connected floor and four randomized
optional-ledge arrangements. At least4 enemies share the floor; mixed rosters,
safe spawns, reachable raised support enemies and the existing21-depth DAG stay.
Events/bosses keep their earlier geometry; player physics and art are unchanged.
`platformer-threats.js` owns shared windups, attack reservations and committed
aim. Arena tells start on screen, >=.28s apart, max2 concurrent windups. Do not
cancel an already-started tell when the player leaves. Melee facing and archer
aim lock when their tell starts; front-only melee must miss a player behind.
Rusher exposes after landing, fan/guard/archer after release, drone in recovery.
An exposed primary hit deals150% damage; skills do not get this bonus. Keep the
green label/guard shield and actual window consistent. Drone detection/flight
lane/locked muzzle rules remain. Initial first-room drones start outside780px.
Run encounters47 unit/browser plus ALL previous checks. The new browser separates
the real-input skirmish from its explicit guard fixture; neither proves fun.
See docs/encounters47.md. Preserve the unrelated untracked chibi release source.

## v46 coherent run paths

Product runs select one immutable ricochet/barrage/boulder path before starting.
`platformer-paths.js` owns definitions. Keep style and awakening outside inventory
and preserve them through rebuildStats, sales and room transitions. No meta growth.
Focus is earned only by combat: primary hit +4 (charged +4..12), kill +5,
real perfect evade +14, clean clear +12. It never refills with time. E costs
ceil((awakening overload ? 45 : 60) * (1 - cooldownReduction*.5)); minimum cast
interval 1.8*(1-CDR). Skill/echo hits cannot generate hit focus or predator healing.
Barrage: +18 heat per release, locked at 100 until <=30. After .18s, cooling is
35/s while held and 85/s while released. Heat60+ releases gain x1.35 damage and
+2 hit focus (orange shots); keep this visible risk/reward, not only a penalty.
Boulder charges while held, fires ONLY
on release; charge must retain lower-grade proc/pity/counter rules. Cancelling
input in menus discards the charge. First elite/boss gives one irreversible
awakening instead of an item. Block its reroll/cash alternative.
World stays v45; physics and source art unchanged. Neutral engine default is
kept for old regression fixtures ONLY (`?test=1&path=classic`), not a product path.
Run paths46 tests/browser as well as ALL earlier required checks. The input-only
pilot is a diagnostic, not proof of fun or a claim of human playtesting. Report
its limits and inspect the actual keyboard/touch playback. See docs/paths46.md.

## v45 core combat and pacing

User clarified: everything feels dull because holding forward attack clears the
game. Prioritize positioning and actual enemy pressure, not extra menus/stats.
WORLD_VERSION=45: 4–6 main combat platforms, 1 event platform, preserving physics
and 3-act progression. Ordinary fire has a 620px base path budget (speed/range
items scale it); initial homing acquisition respects remaining range. Ricochet
still has the approved level-scaled finite bounce budget and A-B-A revisits.
Both teams' bullets stop at platform bodies; boulders keep their existing floor
bounce physics. A projectile already inside a platform may exit it (source
muzzle overlap), but cannot enter other cover. Roaming drone/rusher knockback
uses room bounds: NEVER clamp them back to their original home platform.
Dash through a real attack grants one 3s counter charge per dash, spent by the
next normal attack to fire a 150%-damage low shot. Existing immunity and empty
dashes do not grant this. Counter is not permanent/inventory progression.
Short hit pauses affect enemies only; player inputs and clocks remain live.
Synthesized audio is user-gesture unlocked and optional; never affects RNG.
Run combat45 tests plus the existing world/build/chain/drone/art/browser checks.

## v44 drone correction

platformer-drone.js owns drone behavior: finite detection, a horizontal distance
band, acceleration limits, grounded flight lane, fixed-muzzle .7s aim and .45s
recovery. Never resume exact pixel-offset pursuit or copy player jump/fall Y.
Do not rotate or move the muzzle during an attack: aimTarget and telegraph must
match the two released shots. World generation stays v43 so the reported seed
1793682210169 is unchanged. Run drone44 tests and check-platformer-drone-browser.

## Active v43 enemy variety and difficulty

Use platformer-art.js to merge immutable v37 art with the four original v43
monster atlases. Keep source hashes and constant clip origins. Do not bake over
old art. Original caster/guard/rusher/drone roles are fan-game adaptations.
platformer-enemies.js owns enemy profiles and mixed encounter rosters. Every
combat room guarantees >=3 different types; elites add support enemies.
Rusher crosses platform edges with shared landBody; drone tracks outside home;
guard turns at intervals and blocks 75% frontal damage outside attacks. Behind,
attack windows, burns, boulders and damage-enabled dashes are counters. Caster
locks a visible 1s mark that dies with its owner; menus freeze marks.
High-skill immunity is now ONLY 1.1s of casting (supersedes older full-duration
immunity statements); boulder duration/scaling are unchanged. Keep UI accurate.
Run enemies43 tests/browser, required old checks and new sprite gutter checks.
WORLD_VERSION=43. New runs regenerate mixed formations; same-run stats persist.

## Active v42 campaign (supersedes v41 single-act topology)

WORLD_VERSION 42 has 3 acts, 7 route depths each (STAGES=21). Bosses at 6/13
lead onward; ONLY the exit at depth 20 wins. Keep ACTS biome pools coherent.
Map shows one act at a time and switches to the next act at a guardian gate.
Inventory, money, coupons and pending contracts persist across acts.
Each act keeps its own shop/rest choices. Bosses reuse existing source art with
new fan shockwave / archer spread / ghost radial patterns and half-HP pressure.
Preserve windup for an attack already in progress when crossing half HP.
Hazards warn for .9 seconds before .4 seconds of damage, stop in menus and
after clearing, and can be avoided by jumping/dashing. Do not change physics.
Boss rewards guarantee three epic choices even on reroll; no cash alternative.
Normal rewards allow a once-only cash alternative, higher on gold-marked routes.
Run campaign42 tests, all existing required tests and the 21-room browser loop.
See docs/campaign42.md for scope and remaining limits.

## Active v41 economy and contracts (supersedes v39 remote shop access)

Shops are physical merchants: first-room exit and optional shop rooms at depths
1/3/5. F/B requires room completion, ground contact and merchant proximity.
Shop rooms start cleared/rewardTaken and can be skipped without spending or
accepting a contract. Validate merchant platform support and path reachability.
WORLD_VERSION is 41; the same input seed is reproducible within this version,
not promised to reproduce the v38 graph. Physics stays unchanged.

`platformer-economy.js` owns quotes, shop RNG rolls and contract definitions.
Purchases/removals must pass through engine functions to synchronize cooldowns
and shields. Sell one inventory copy, rebuild stats and clamp HP; never heal on
removal or double-apply inscriptions. Show sale consequences before confirmation.
Sale value is less than the combined discount/coupon buy price: no arbitrage.
Service purchases don't earn stamps or consume coupons; stock rerolls don't
reset once-per-market service flags. Use only shopRandom for market randomness.

Contracts activate on the next combat, wait through safe rooms, settle once,
and pause timers in all menu phases. Flawless tracks actual HP damage, not shield
loss; frenzy affects enemy HP and incoming damage only while active in its room.
Everything resets on a fresh run. No permanent progression has been authorized.
Run economy41 unit tests and `tools/check-platformer-market-browser.mjs` alongside
the build/chain/world/art/browser checks. The merchant is friendly reuse of the
existing fan Idle pose with a procedural stall, not an original merchant NPC.
See `docs/market41.md`. Butter and all source sprite files are unchanged.

## v40 lower-grade ricochet rule

Lower grade adds one bounce per level, plus inscription/item chain bonuses.
The user explicitly requested repeat hits on a nearby previous target: A -> B -> A
is legal. Do not restore the lifetime hit blacklist for homing shots; only the
immediately previous victim is excluded. Select the nearest living target within
480 world pixels of the hit enemy, with >=80ms between impacts and a finite bounce
budget. Normal piercing projectiles still use a lifetime hit blacklist. Run
`test/platformer-chain40.test.js` and `tools/check-platformer-chain-browser.mjs`.
The previous discussion of replacing the airborne low-skill source pose was only
a proposal, not approved/applied; do not conflate this ricochet change with art.

## Active v39 build rules

The user clarified that accumulation means **within the same run**, not permanent
meta-progression. `platformer-build.js` owns the side-scroller's 28 items, derived
stats and six 2/4 inscriptions. Inventory counts are the source of truth; rebuild
from base stats on acquisition, never overwrite earlier stacks. Duplicate copies
count for inscriptions; apply each threshold bonus once. Use engine `grantItem`
for acquisitions so current cooldowns/shield stay consistent. Do not migrate the
archived top-down engine's rules. Shop, loot, combat and map RNG stay separate.
See `docs/build39.md` for formulas, caps and which Skul-inspired features are NOT
implemented. Keep low-grade level bonuses connected to real projectile behavior,
not only descriptions. Changes must pass the build/combat39 unit tests and
`tools/check-platformer-build-browser.mjs` in addition to the existing checks.
I opens build/inventory; B opens the shop only after room/event completion. These
panels freeze combat. Fresh runs reset items; room transitions preserve them.

## Butter artwork: persistent source of truth

**Latest genre / mirroring decision, 2026-11-03:** the user requested a Skul-like
side-scrolling platform action game (NOT a belt-scroller), Butter as the default,
and original Trickcal monsters/backgrounds. They explicitly answered
**"좌우 반전 허용"**, including the weapon and bag changing sides on a whole-frame
flip. This supersedes the historical no-mirroring/physical-hand rules BELOW for
the active side-scroller only. Do not change or regenerate the source artwork.
`index.html` now runs `platformer.js`; `topdown36.html` preserves the old game.
`platformer-renderer.js` flips the WHOLE original pose, and `heroMuzzle` in
`platformer-engine.js` applies the same transform to the source muzzle marker.
Jump poses are samples of source Move, not a newly discovered Jump animation.
As of v38, room topology/geometry comes from `platformer-world.js`, not preset
platform arrays. Keep map, per-node geometry, loot and combat RNG streams separate.
`platformer-physics.js` is shared by actual movement and navigation validation;
changing jump/gravity/speed requires regenerating and retesting reachability.
Run `test/platformer-world.test.js`: seed reproducibility, graph connectivity,
all-platform/exit navigation, live jump witnesses, events and route gating.
Never silently reintroduce fixed four-room progression or assume an exit is at
the global FLOOR height. Preserve Butter artwork during world-generation changes.
Run the v36 preview/archive browser check AND `tools/check-platformer-browser.mjs`.
Keep source provenance in `assets/trickcal-stage37/CREDITS.md` / `sources.json`.

**Latest user decision, 2026-11-03:** v35 was explicitly rejected as unnatural
and grotesque. Asked whether the original game's art/motion should take priority
over the fixed 2D template (with only one source view available), the user chose
**"원작 그림·모션 우선"**. This supersedes v32-as-active-game-template below.

The ACTIVE renderer is now `butter-original-motion.js`, using whole baked poses
from `assets/butter-original36/`. Read its `CREDITS.md`, inspect `poster.png` and
actual animated poses, and read the motion reference before changing it. The
game must not load the rejected v35 limb/cleanplate assets or restore that rig as
a fallback. Missing animation images fall back to the ORIGINAL idle/poster.

Idle/Move/Attack1_1/Skill1_1/Ultimate1_1 are source clips. WalkShoot is explicitly
our original-rig composition (Move lower body + Attack1_1 upper body), NOT a
discovered original clip. Only ONE three-quarter source view exists in this
implementation: no fake four-direction claim. The v36 archived top-down game
does not mirror; the v37 side-scroller mirrors as explicitly authorized above.

Run `npm test`, `npm run check:butter-canon`, `npm run check:butter-original`,
and the current `tools/check-butter-original-browser.mjs` browser test. Inspect
real playback: technical success is not aesthetic approval. Every source-frame
cell has a constant clip origin and shared world scale, never per-frame auto-fit.
The baker must apply local rig/constraint overrides BEFORE Spine updates meshes.
The metadata lowerChecks must stay identical across shot phases at one gait phase.

The following v28–35 rules/documentation are HISTORICAL preservation rules, not
instructions to force those rejected pixels back into the active game.

Before changing Butter's images, sprites, animation, model, proportions, colors,
outfit, handedness, or the rendering of those assets:

1. Read `docs/art/BUTTER_CANON.md` and `docs/art/butter-canon.json` completely.
2. Open and visually inspect the actual approved image
   `assets/butter-2d-study.png`. Do not reconstruct her appearance from memory,
   prose alone, the currently deployed sprite, or the newest generated model.
3. Run `npm run check:butter-canon` before and after the work. A passing check
   protects file identity and atlas geometry; likeness still needs visual review.
4. For image generation, pass the approved image as an actual reference input.
   For later animation, also pass the relevant existing directional artwork.
5. Preserve the approved source. Save iterations at new versioned paths, show
   the source beside the candidate, and record differences and unresolved issues.
   Generated output is a candidate until the user explicitly accepts it.
6. Use one shared scale/foot anchor and check complete silhouettes at game size.
   Do not clip hair, swap physical hands by mirroring, darken the palette through
   repeated regenerations, or call static direction switching a walk animation.

The 3D studies in versions 26–31 were criticized by the user and are **not**
approved visual references. The user approved the v32 four-direction sheet as
the fixed sprite template and requested integration. The v35 game uses that
UNCHANGED PNG through `butter-motion.js` and the v33 source layout, with
`assets/butter-2d35/rig.js` and `motion.js` for independent limbs/tail/band.
New animations remain reviewable candidates: do not regenerate the face/body
to add motion. The two-hand motion is implemented; a dedicated giant-slingshot
pose is NOT. `assets/butter-2d35/cleanplate.png` may only fill old arm/weapon
occlusion masks, never replace the entire approved character. Two source hand
attachments and their provenance are recorded in that directory's CREDITS.md.
`butter-2d-motion.html` compares the source and the actual game renderer.
The user rejected v33's barely visible motion. v34 is preserved as
`butter-motion-cutout34.js` for optional-image failure fallback. Check foot travel at 96px AND real preview
playback (including reduced-motion opt-in), not only sampled frame differences.
Existing 3D assets and their archived renderer are preserved, not used in-game.

For animation work, also read `docs/art/BUTTER_MOTION_REFERENCE.md` and its linked
JSON. They record actual playback/pose inspection of the user-supplied Trickcal
viewer (`battle/butter`, Normal) on 2026-11-03, not guessed motion from static art.
The original has separate Move/Attack/Skill clips, but four-direction coverage
and combined moving fire were NOT established. Keep the approved artwork and
handedness rules; source motion is a reference, not an approved replacement.
Distinguish the original reference survey from the subsequent v35 implementation.
Browser checks must load all three images and assert `layered35`, not silently
exercise the fallback. Keep rear-view arms behind hair/body, and clear the full
old silhouettes (including antialiasing) when moving arms or tail.

Carry forward explicit user corrections in `BUTTER_CANON.md`. If the user changes
an approved rule or approves a new master, update the record and checksum together
and explain the change. A newer file or successful technical check is not approval.
