# Chess RPG --- Game Design Document

**Version:** 1.1\
**Status:** Consolidated design baseline\
**Production engine:** Godot 4.x\
**Playable prototype:** Next.js / TypeScript\
**Genre:** Chess Strategy RPG / Fantasy Adventure\
**Scope:** Single-player, premium game; Windows first, Linux/Steam Deck
compatibility, macOS if practical

> This document consolidates the original GDD and all resolved design
> phases and follow-up decisions. Confirmed rules are normative.
> Numerical values explicitly marked **Tuning TBD** remain configurable
> and must be established through playtesting.

## 1. Vision

A fantasy RPG in which chess is the actual tactical combat system. The
player reclaims and secures a kingdom through a story-driven campaign
spanning ten regions. The player explores a branching node map, recruits
and develops persistent chess-piece characters, manages a kingdom, makes
political decisions, and fights increasingly complex encounters.

Each piece is an individual character with identity, level, XP, traits,
abilities, equipment, relationships, battle history, and potentially
authored story content. Three campaign modes provide different
consequences for loss: Regular, Semi-Permadeath, and Permadeath.

The game is a premium single-player title. No microtransactions or
pay-to-win systems. Cosmetic DLC may be considered later. Multiplayer is
future/stretch scope, not part of the initial release.

## 2. Design pillars

1.  **Chess is the foundation.** Chess remains recognizable,
    strategically meaningful, and authoritative unless an explicit game
    rule overrides ordinary chess legality.
2.  **Progression creates strategic choices.** New pieces,
    specializations, abilities, traits, and equipment expand tactical
    options rather than only increasing numbers.
3.  **Pieces are characters.** Individual pieces have identities,
    histories, relationships, and persistent consequences.
4.  **Loss has meaning, without unnecessary frustration.** Regular mode
    is forgiving; Semi-Permadeath and Permadeath make roster loss
    consequential. Full retreat is an escape mechanism.
5.  **Encounters are varied.** Objectives, formations, boards, terrain,
    factions, modifiers, and boss mechanics create distinct tactical
    problems.
6.  **Player freedom.** Campaign, Classic Chess, and Custom Battle are
    separate modes. Puzzle & Training is a future mode.
7.  **Depth without arbitrary complexity.** Every system must create a
    meaningful decision and remain testable.
8.  **Data-driven content.** Content definitions and configuration
    should be reusable between the web prototype and Godot.

## 3. Platforms and release model

-   Windows is the first platform.
-   Linux and Steam Deck compatibility are required.
-   macOS is desirable if practical.
-   No initial mobile or console release.
-   Steam is the primary distribution platform.
-   Offline single-player functionality is required.
-   Steam Cloud, achievements, and platform statistics are secondary
    integrations.
-   Steam Workshop is Stretch initially; local custom-campaign import is
    supported first.
-   English is the launch language. Localization keys are used from the
    beginning. Startup language defaults to the system language when
    supported, with a language selector.
-   Controller support may follow; mouse and keyboard are first. Steam
    Deck layout/readability must be considered early.

## 4. Game modes

### 4.1 Campaign

Story-driven exploration, recruitment, quests, battles, progression,
economy, political outcomes, kingdom management, and regional
advancement. Mode is selected at campaign creation and locked for that
campaign.

### 4.2 Regular

-   No permanent loss of ordinary units.
-   Captured or defeated units may suffer the defined XP and equipment
    consequences, but are not permanently removed.
-   Retreat allows players to abandon a battle without spending the
    remainder of a losing encounter.
-   Financial/political overthrow can be recovered from, with escalating
    penalties and continued recovery opportunities.

### 4.3 Semi-Permadeath

-   Captured units suffer a grave injury with a default recovery
    duration of ten matches, reducible through healing.
-   Permanent death applies according to the established battle and
    campaign rules.
-   Roster capacity and deployment limits apply.
-   Full retreat preserves evacuated survivors; earlier casualties still
    follow the mode's injury/death rules.
-   Overthrow ends the generation.

### 4.4 Permadeath

-   Unit death is permanent.
-   King death ends the generation.
-   Immediate durable persistence is required for irreversible events.
-   No rollback of committed deaths or other irreversible outcomes.
-   Crash/corruption recovery must not reverse committed outcomes.
-   External manual save copying is not prevented; the game is not an
    anti-cheat arms race.
-   Overthrow ends the generation.

### 4.5 Classic Chess

Standard chess against AI opponents with configurable difficulty,
side/color, time controls, starting position, and optional supported
variants. No campaign progression. Campaign modifiers never silently
affect Classic Chess.

### 4.6 Custom Battle

Player-defined battle configuration: army composition, starting
positions, board layout, objectives, AI difficulty, rule modifiers,
terrain, and handicaps.

### 4.7 Puzzle & Training

Future mode for tactical puzzles, checkmate challenges, lessons, special
objectives, and training encounters.

## 5. Story and world

### 5.1 Campaign structure

-   One authored main campaign, approximately 10--20 hours as an initial
    target.
-   Ten playable campaign regions, with other world regions potentially
    named or visible but inaccessible in the initial game.
-   A linear main story with branching node exploration, optional
    content, political choices, and multiple endings.
-   Postgame supports revisiting regions, rematches, missed
    quests/recruits/content, continued kingdom management, and
    repeatable encounters.

### 5.2 Opening premise

The heir returns from the border. Their father has been poisoned and is
believed to be sick; the coup occurs during the heir's journey. The
Dethroner publicly claims to have overthrown a sick tyrant, knowingly
using a fabricated account. The Dethroner did not poison the father and
initially does not know the truth. The Dethroner collaborated with an
empire for power and self-preservation.

The empire seeks continental conquest. Kingdoms have joined it
voluntarily, under coercion, through deception, or after being
overthrown. The first region culminates in defeating the Dethroner, who
is interrogated but escapes. The Dethroner later disappears and returns
as a political/military leader serving the empire.

The second region concerns a foreign-backed rebellion/civil war. Its
factions include Dethroner supporters and groups that simply want the
existing ruler removed. Neighboring powers fund competing factions.

### 5.3 Main characters

-   **King/player character:** Devastated, protective, steadfast,
    compassionate, diplomatic, socially competent, witty, trusting and
    idealistic. The character can miss manipulation, refuse help, and
    self-sacrifice. The arc develops judgment and boundaries without
    abandoning compassion. Chess-literalism supports humor.
-   **Childhood Knight companion:** Similar age or slightly older;
    initially stoic and cautious, later blunt, loyal, and comedic.
    Honest and willing to call the King an idiot. Learns at the Region 1
    confrontation that their father orchestrated the coup, but not the
    assassination. Loyalty remains, though the revelation causes hurt.
-   **Starting Pawn:** Cheerful, kind, clever, perceptive, emotionally
    supportive, and practical. A "Queen hidden under dirt." The original
    Pawn can become a unique Queen through journey interactions before
    the Region 1 boss. The transformation is not standard promotion. The
    player chooses progression at each level; the character has unique
    progression, no normal specialization/mastery, and a higher cap.
    Romance is exclusive to the original Pawn.
-   **Substitute Queen:** If the original Pawn dies in Semi/Permadeath,
    the substitute does not inherit the romance. A northern heir can
    become a Queen through a mission involving an imperial spy and
    alliance-building. If the original Queen is alive, the player
    chooses Bishop/Knight/Rook instead. The heir remains a unique
    recruit regardless of piece type.
-   A standard promoted Queen consort is separate from the unique Queen:
    normal specialization/mastery and lower cap.

Character sprite gender is independent of pronouns. He/she/they can be
selected and changed. The title may be Crown Prince, Crown Princess, or
Heir Apparent. Queen title is independent of gender.

### 5.4 Story delivery and choices

Story is delivered through dialogue, portraits, map events, simple
sprite/cutscene presentation, and environmental storytelling. Optional
investigations gradually reveal the truth. Main authored character
personalities remain consistent. Most choices are flavor; a smaller set
affects Alignment, relationships, politics, recruitment, and outcomes.
Boss dialogue and capture interrogation are supported, with fallback
speakers if characters are dead. Fluff can be skipped.

Missing unique recruits can alter later scenes and character presence.
Death scenes and required dialogue use declared fallbacks.

## 6. Campaign map and regional progression

### 6.1 World map

-   2D illustrated map with zoom and pan, borders, roads, castles,
    nodes, terrain, and fog of war.
-   Regional map is the same map zoomed in.
-   The initial map presents the central kingdom. After the Dethroner is
    defeated, the view zooms out to reveal the wider world beneath
    translucent fog.
-   Fog reveals physical geography, kingdom names, borders, and terrain,
    but hides nodes and internal detail.
-   Region 1 remains visible throughout. Region 2 is the outskirts.
    Other regions connect to neighboring kingdoms.
-   Story unlocks routes. A newly unlocked region reveals its boss and
    major nodes; paths remain fogged until connected nodes are reached.
-   Geography is fixed. Hidden shortcuts can be unlocked through
    choices, Reputation, abilities, or secrets; shortcut persistence may
    depend on political arrangements.
-   Travel along accessible paths is free. Entering a new node or taking
    a campaign-day action advances time. Revisiting a completed node is
    free unless it requires an action.
-   The King is represented by a chess-piece marker. Marker style can be
    customized. Movement may be instant or animated, selectable in
    settings.
-   There are no independent enemy armies roaming the map.

### 6.2 Nodes and encounters

Node types include standard, elite, boss, miniboss, recruit, shop,
event, treasure, rest, training, and special nodes. Completed nodes
remain visible. Bosses are visible; upcoming paths are partially fogged.

Before a boss, only connected nodes are accessible. After a boss,
accessible non-hidden nodes can be revisited with route animation.
Region buildings may provide teleport hubs. A region is complete when
its boss is defeated; full node clearing is not required.

-   Standard encounters can be retried indefinitely after failure.
-   Retreated encounters remain available and are not marked complete.
-   Optional encounters remain available unless independently governed
    by an expiration timer.
-   Boss rematches become harder; boss level/Elo, units, terrain, and
    other parameters scale with roster strength, including depleted
    rosters. Rematch Elo is preserved.
-   Boss rematch gold/XP rewards halve per rematch (50%, 25%, 12.5%,
    etc.). Political outcome rewards are not halved. Unique rewards are
    one-time.
-   Non-battle nodes are generally one-time except shops/training;
    training repeat costs increase.
-   Optional objectives can grant XP, gold, recruits, unique rewards, or
    hidden paths.
-   Hidden paths arise through objectives, events, abilities, and
    secrets, not automatically after boss completion.

### 6.3 Random encounter nodes

-   Each unlocked region's random nodes roll independently each campaign
    day. Locked regions do not roll.
-   At least one random node per region is planned. Each node has at
    most one active encounter.
-   Encounter pools may be regional or universal. Scaling uses King
    level, region, roster, and progression.
-   Rarity categories: Common, Uncommon, Rare, Legendary. Exact
    probabilities are Tuning TBD.
-   Encounter timers use campaign-day countdown semantics. A three-day
    encounter displays two days remaining after its first day has elapsed;
    its final active day displays "Last day." After that day is processed,
    the encounter disappears. The node then remains empty for one full
    campaign day before becoming eligible to roll another encounter.
-   Each node has at most one active encounter. Repeated encounter types
    are permitted; encounter rarity is intrinsic to the encounter, while
    regional and campaign modifiers alter its roll probability.
-   Inspecting is free. A node action/purchase advances one day,
    processes other timers/spawns, and removes the node. One action per
    node; browsing a shop is free, but only one purchase/action is
    permitted.
-   Encounters may be guaranteed or uncertain. Deception is possible
    (for example, a merchant ambush; victory grants the offer).
-   Alignment and Reputation affect encounter chance, prices, and
    offers.
-   Unique characters stop appearing after recruitment.
-   Permanent unlock encounters can unlock services, buildings,
    characters, or dedicated nodes.
-   All encounters are journaled.

### 6.4 Random events and journal

Random events are separate from encounter nodes. They may trigger after
any campaign-day action, including map and kingdom management actions.
Events have rarity/severity and modifiers from policies, buildings,
regional conditions, and other factors.

Every event is recorded in the journal. Choices display all effects
before confirmation. Events without choices provide a report.
Significant events may damage buildings; upgrades persist, while
benefits may be disabled until repairs. Rebellion events are distinct
but can include battles.

Journal coverage: story, regional history/politics, characters, quests,
events, encounters, battles, decisions, dialogue, notifications, and
full effect history. Categories are configurable. Major events pause for
acknowledgement; minor notifications fade after approximately 30
seconds. Multiple same-day events are grouped into a "Day's Events"
summary. Node-spawn notifications are clickable and focus the map.

## 7. Chess and battle rules

### 7.1 Board and chess foundation

-   Standard board is 8×8.
-   Board dimensions are data-driven and can vary for special battles.
-   Chess pieces retain their recognizable movement as the baseline.
-   Standard rules include castling, en passant, promotion, check,
    checkmate, stalemate, and draw conditions.
-   Campaign battles can use incomplete armies, custom starting
    positions, terrain, blocked/forbidden squares, hazards, objectives,
    and special boards.
-   Campaign mechanics never affect Classic Chess unless explicitly
    selected as a supported variant.

### 7.2 Board environments

Supported environmental concepts include blockers, forbidden squares,
hazards (including instant-death hazards), movement terrain,
forts/ramparts/forest that can block checks or attacks, disappearing
squares, temporary obstacles, and boss-specific board mechanics. These
are used primarily to create distinct encounters and boss fights.

### 7.3 Action economy

Standard chess is the default action economy:

-   A normal side turn permits one chess move by one eligible unit.
-   A unit cannot ordinarily move more than once during that side turn.
-   Abilities explicitly define exceptions and precisely specify whether
    they grant movement, attack, a general unit action, or another
    permission.
-   Extra actions may chain. Per-unit action caps and total chain caps
    are configurable and must be balanced through testing.
-   Bosses use the same action system, with configurable action budgets.
-   Active abilities, triggered abilities, extra actions, and extra
    moves are distinct concepts.
-   One active ability use per side/player turn globally. Rally is an
    exception only in the sense that it can grant extra actions to other
    units; it consumes the active-ability allowance and does not permit
    another active ability that turn.
-   Triggered abilities use their own charges, normally resetting at the
    start of each side's turn. Default is one activation per trigger per
    turn unless upgraded.
-   Active ability charges refresh at battle start regardless of win,
    loss, or retreat.
-   Passive abilities do not consume the active-ability allowance.

### 7.4 Rule precedence and overrides

Rules are represented by explicit categories and priorities rather than
relying only on a fixed pipeline. Categories include additive,
restrictive, overriding, negating, and immunity effects.

Resolution order distinguishes: 1. Absolute invariants, including King
safety. 2. Explicit immunity and negation effects. 3. Explicit ability
overrides. 4. Status restrictions. 5. Terrain/environment restrictions.
6. Ordinary chess legality.

Ordinary chess legality may be overridden only by an explicit rule. King
safety cannot be overridden: a King cannot move into check or remain in
check when the rules require it to resolve check. Conflicts use explicit
priority values and deterministic tie-breaking.

### 7.5 Trigger resolution

-   Central trigger dispatcher: event → eligible triggers → conditions →
    ordering → charges → effects → emitted events/chains → safeguards →
    state revalidation.
-   Triggers resolve sequentially against the latest authoritative
    state.
-   Every pending trigger is revalidated immediately before activation.
    Invalid triggers are skipped without consuming a charge.
-   Automatic resolution is the default. Player choice is available only
    when an ability explicitly requires it.
-   Trigger chains are permitted, including explicit self-triggering
    where configured.
-   Both maximum chain depth and maximum trigger activations per action
    are enforced. Limits are configurable and warnings are logged.
-   Charges are consumed on activation, even if a subsequent effect is
    prevented, unless the ability definition specifies otherwise.
-   Multiple eligible triggers use context-sensitive ordering; ties use
    explicit priority and deterministic ordering.
-   Trigger effects may be immediate or queued for a defined future
    point. Temporary queued benefits expire at turn end unless upgraded.
-   Triggered effects and chains are tested against the authoritative
    current state.

### 7.6 Victory, defeat, draw, and retreat

Resolution precedence: 1. Immediate checkmate victory. 2. Explicit
mandatory victory conditions. 3. Explicit mandatory defeat conditions.
4. Draw/stalemate conditions. 5. Retreat conditions. 6. Continue battle.

Checkmate always overrides simultaneous defeat conditions and objective
completion. If the player's King is captured on the same action as an
objective is completed, defeat applies. Stalemate always produces a
draw, even if an objective is incomplete; mission-specific consequences
may vary. Objective-based missions may be won without checkmating the
enemy King.

Standard result classifications: - Victory - Objective victory -
Defeat - Draw - Full retreat - Partial retreat - King captured

Mission-specific details are metadata on standard result types, not
arbitrary new result classifications.

**Full retreat** is an escape mechanism and is available whenever battle
retreat rules permit it, even when objectives are incomplete. It is not
a conventional defeat. All eligible surviving units evacuate and retain
their equipment. Campaign consequences depend on mode, but: - No victory
gold/rewards or victory Prestige. - No survival XP bonus. - Apply normal
non-victory XP consequences. - Preserve progression changes already
committed. - Campaign day advances by one. - Mission is not completed. -
Casualties and irreversible effects that occurred before evacuation
remain. - No recovery of equipment carried by fallen/abandoned units;
already destroyed equipment remains destroyed. - Retreated encounters
remain available for unlimited retry, subject to normal campaign rules
and independent expiration rules.

**Partial retreat:** The King escapes while other units are abandoned.
It counts as defeat for mission completion. Abandoned units and
equipment follow mode-specific loss rules.

**King captured:** Explicit defeat result. King death ends a Permadeath
generation.

Mission restrictions may prevent retreat or add consequences, but cannot
silently redefine result classification.

### 7.7 Battle loss and XP

-   Captured King: Regular loses gold; all units lose XP toward next
    level but not levels, subject to mission overrides.
-   Shared XP is awarded to deployed units, including captured/dead
    units, according to existing award rules.
-   Survival XP is awarded to deployed survivors on victory.
-   Capture XP goes to the individual capturer.
-   Loss XP applies only to units that captured an enemy during the
    battle. Full retreat receives no survival XP or victory rewards, but
    retains capture XP already earned.
-   Repeating a battle reduces its XP reward by 50% for each repeat
    (first repeat: 50% of normal; second: 25%; then 12.5%, etc.). Boss
    rematches also reduce Gold by the same sequence. Boss political
    rewards are not reduced and unique rewards are one-time.
-   Difficulty and enemy levels scale XP.

### 7.8 Retreat zones

Retreat is available at any time when allowed. Boss retreat requires
evacuation from the enemy side. The retreat zone is two rows on the
player's side. Units evacuate by moving off-board through the zone. Full
retreat requires all eligible survivors to evacuate. King evacuation can
end the battle while abandoning remaining units; this is partial
retreat.

## 8. Roster and character progression

### 8.1 Roster

Starting roster: King, Knight, Pawn.

-   Regular effective roster cap: 999.
-   Semi/Permadeath roster cap begins at 5 and increases by 5 per King
    level, reaching 100 at King level 20.
-   Deployment cap in Semi/Permadeath: King L1=5, L2=6, L3=7, L4=8,
    L5=11, L6=12, L7=13, L8=14, L9=15, L10=16. No deployment limit after
    L10. Larger boards may allow more; exact mission constraints apply.
-   King and unique characters cannot be dismissed. Ordinary units can
    be dismissed.
-   Relationships do not block dismissal. Liked units cause a negative
    reaction; disliked units may cause a positive reaction. Dismissing
    injured units in Semi/Permadeath may have minor effects.
-   Regular mode has no composition constraints beyond mandatory King
    and mission-specific requirements. Duplicate piece types are
    allowed; consorts are unrestricted.

### 8.2 Piece identity

Each character instance includes unique ID, name, piece type, level, XP,
traits, abilities/loadout, equipment, status, history, captures, origin,
personality, biography, relationships, recruitment source, and
injury/death state.

Static character definitions are separate from runtime instances.

### 8.3 Leveling and specialization

-   Level cap 20.
-   Levels 2--9 and 11--19 offer two choices each.
-   Level 10 selects one of three specializations and grants a
    specialization perk.
-   Level 20 selects one of three mastery choices, adds an ability, and
    retains the specialization ability.
-   Standard respec resets perk choices from Level 2 but retains level.
-   Changing specialization at Training Grounds resets full progression,
    including specialization.
-   Level-up notifications can be deferred indefinitely; units glow in
    roster. A player may intentionally keep a unit at Level 1.
-   Progression is data-driven and configurable. Web demo cap is Level
    10 (first specialization); full game cap is Level 20.

### 8.4 Pawn specializations

-   Warrior: attacks any three spaces forward. Champion moves twice per
    turn but makes one attack; Berserker can make up to three attacks;
    Juggernaut moves three straight spaces, displaces passed units, and
    attacks the destination.
-   Archer: range 2; Marksman extends range to 3.
-   Mage: attacks up to two targets simultaneously; Archmage extends to
    three.

These mechanics must be represented as explicit rule/action permissions
and validated against King safety and other invariants.

### 8.5 Traits and relationships

Traits are randomly generated, positive or negative, and may be rerolled
for gold. A reroll cannot remove an existing trait. Traits have no
rarity tiers. Relationships are simple post-battle buffs/debuffs rather
than a full personality simulation.

### 8.6 Ability slots

Base slots by piece type: Pawn 0, Knight 1, Rook 2, Bishop/Queen/King 3.
Specializations may add slots.

## 9. Abilities and statuses

Ability types: active, passive, triggered/reaction, and
campaign/strategic.

-   Active abilities have charges per battle, no general
    cooldown/resource/gold/turn cost beyond their action/allowance
    rules.
-   Player and enemy use the same ability framework.
-   One active ability per side/player turn globally; Rally consumes
    that allowance.
-   Triggered charges reset at the start of each side's turn; default
    one per turn, upgrades may increase.
-   Chains are allowed with safeguards.
-   Abilities are learned permanently unless respec removes them;
    loadouts can be changed between encounters/map.
-   Active ability use normally consumes the unit's action/turn unless
    its definition specifies otherwise. Movement-style abilities use
    modified movement and end the relevant action unless specified.
-   Status effects do not use HP/damage/defense as a general system.
    Confirmed statuses include Stun, Disarmed, Silenced, and Empowered.
    Rooted, Shield, and Poison were rejected in the current design.
-   Effects define expiry, stacking, cancellation, override, and
    immunity behavior explicitly. Disabled effects remain unless
    explicitly countered.
-   Environmental durations may persist after their creator dies.
-   Late-game abilities may create persistent effects until canceled.
-   Global rule abilities are late-game. King abilities may affect
    team/board scale.
-   Ability target types include unit, occupied square, empty square,
    and area. Invalid targets are unclickable; preview and cancellation
    are supported.
-   Ability activation consumes charges/global allowance at execution
    start; effects and triggers then resolve and state is revalidated.
-   For multi-target effects, invalid targets are skipped; no
    replacement/reroll occurs.
-   Enemy abilities/charges are inspectable. Boss hidden phases remain
    unknown until seen; discovered phases can be replayed/identified.
    Easy/accessibility settings may reveal imminent triggers.

## 10. Equipment

Equipment matters more in Semi/Permadeath because it affects
survivability, status resistance, abilities, cooldowns, and charges.
Some equipment is character-specific.

-   Captured wearer's equipment may be damaged.
-   Weapons are repaired at the Blacksmith; armor at the Armourer, for
    gold.
-   Damaged equipment may break permanently if its wearer is captured
    again.
-   Semi/Permadeath victory retrieves nondestroyed equipment from fallen
    units.
-   Retreat recovers no equipment from fallen or abandoned units.
-   Regular mode recovers equipment unless it was already damaged going
    into the battle; capture may damage it.
-   Equipment upgrades cost gold, maximum Level 5, with linear bonus
    increases.
-   Unique equipment follows the same level cap but can have larger
    per-level bonuses.
-   Sources: shops, treasure, bosses, quests, and events.
-   Some powerful unique items cannot be obtained again if
    destroyed/lost.
-   No crafting or dismantling.

## 11. Factions, regions, bosses, and content

-   Ten playable regions.
-   At least one primary faction per region; multiple factions are
    permitted.
-   Each region differs in theme/terrain, enemy composition, encounter
    pools, recruitment/buildings/rewards, and may have unique battle
    mechanics.
-   Faction combat philosophies include aggressive, defensive, tactical,
    and opportunistic.
-   One major boss per region.
-   Each region has at least one required miniboss, up to three
    required, and at least one optional miniboss. Additional optional
    minibosses are permitted.
-   Every major boss has unique abilities/mechanics and a distinct
    board, visual presentation, and/or board size.
-   Regular enemies use reusable templates: patrol, defensive, elite,
    specialist, reinforced, etc.
-   Objectives include combat, gold, ability, region-, boss-, and
    faction-specific goals.
-   Recruitment pools may be restricted by kingdom, faction, building,
    event, or encounter.
-   Target 15–25 distinct ordinary building types in the overall catalogue, excluding Keep. Regional content may unlock only a subset of these types.
-   Regional rewards/political outcomes may permanently unlock building
    definitions, while builder access remains conditional. If a building
    is damaged/destroyed/sold and the player lacks access to its
    builder, it cannot be repaired/rebuilt.
-   Regional recruitment buildings may preserve access to
    basic/lower-level non-specialized recruits even when unique faction
    access is conditional.

## 12. Alignment, Reputation, Prestige, and politics

### 12.1 Alignment

Alignment is the King's ideological/moral conduct, not a simple
good/evil label. It affects faction/event/recruitment/diplomacy
opportunities and Reputation.

Range -100 to +100: - -100 to -76: Tyrannical - -75 to -51: Ruthless -
-50 to -26: Self-serving - -25 to +25: Neutral - +26 to +50:
Principled - +51 to +75: Benevolent - +76 to +100: Saintly

Meaningful choices affect Alignment: politics, quests, prisoner
treatment, military conduct, civilian protection, and honoring
surrender. Minor and major choices have different magnitudes; routine
actions do not. Context and consequences matter more than labels.
Restoring a rightful ruler is not automatically good; deposing a tyrant
is not automatically good.

Extreme negative Alignment unlocks final-region events and a possible
bonus ending allied with the emperor/grand villain. Mercenaries/rebels
can appear anywhere based on motives.

### 12.2 Reputation

Reputation is tracked per kingdom from -100 to +100. It affects
negotiation, investment, loans, recruitment, and other interactions.

### 12.3 Prestige

Prestige is primarily a campaign final score, with difficulty multiplier
and visible top-bar display. Breakdown includes victories/defeats, units
lost, difficulty, enemy level, bosses, optional objectives, retreat,
checkmate/objectives, etc. Other statistics do not directly affect final
score unless defined. Difficulty changes may affect Prestige; changing
to a higher AI Elo at the Keep removes the Prestige bonus for that
higher difficulty as already specified. Higher difficulties also
increase Gold/XP rewards.

### 12.4 Political outcomes

Region-specific outcomes include restoring a rightful ruler/allied
kingdom, annexing as a dukedom/vassal, establishing a faction/republic,
or supporting an alternative claimant. Not all options exist everywhere.
Negotiation/faction support can unlock outcomes and rewards; substantial
help is required for unique rewards. Every region is cleared in combat;
diplomacy changes available options, but the final boss must be fought.

Benefits vary: allied kingdom recruitment/reinforcements/unique units;
annex income; faction XP/recruitment; claimant-specific reward. Outcomes
are reversible without a fixed limit. Reversals can damage
infrastructure; upgrades persist but benefits depend on controller.
Annexing may damage buildings; repairs cost gold and days.

If a ruler is captured during reversal, the same political options
apply. If killed, a descendant appears on the third or later loop when
returning to the same option. Annex-to-restore removes governor/income
but retains recruited dukedom units. Restore-to-annex absorbs military
support, but low loyalty means fewer units than a loyal ruler.

## 13. Campaign economy and kingdom management

### 13.1 Time

-   Abstract campaign Day counter; no seasons.
-   Every completed match advances exactly one day, whether win, loss,
    draw, or retreat.
-   Certain story events may consume additional time.
-   Entering a new node or performing a campaign action can advance a
    day; revisiting completed nodes is free unless an action is taken.
-   Travel along accessible paths is free.

### 13.2 Income and prosperity

Regional income is a simple formula based on economic value, prosperity,
political arrangement, upgrades, and modifiers. Income is automatically
deposited after campaign-day processing, with per-region breakdown.
Allied kingdoms provide less direct income than annexed territories but
offer other benefits.

Prosperity recovers slowly and predictably. Upgrades/governance improve
it; it may exceed base value up to a cap. It primarily affects economy
but can influence recruitment, support, and events.

### 13.3 Investments and construction

Regional investment is available according to political arrangement.
Vassal/player controls spending; independent rulers may refuse based on
Reputation, Alignment, situation, and interests. Spending priorities
include public services, military, and infrastructure.

Investment types: - Infrastructure: income, construction, repairs. -
Military infrastructure: allied reinforcements. - Public services:
prosperity and instability duration. - Recruitment facilities: unit type
and level access.

Construction is paid upfront and takes time. Benefits begin the day
after completion. No instant buildings. Infrastructure persists through
political changes, but benefits depend on controller. Damage may require
repair; upgrades persist.

### 13.4 Governance

After the Region 1 boss, the player sets tax and service funding. The
kingdom has ongoing costs and building upkeep. Tax depends on controlled
regional value, prosperity, and tax rate. Tax levels are discrete: low,
normal, high, oppressive.

Four broad spending categories: - Infrastructure: prosperity,
construction, repairs. - Welfare: instability, public satisfaction,
Alignment. - Military: recruitment, support, defense. - Administration:
collection and governance costs.

If the budget cannot sustain upkeep, buildings become inactive.
Continued shortfall impacts services/prosperity, then events/uprisings.
Tax increases, service cuts, and neglect can create instability
intentionally as well as through mismanagement.

### 13.5 Financial instability and rebellion

-   Five consecutive campaign days in deficit triggers financial
    instability.
-   Ten deficit days make rebellion events eligible.
-   Rebellion chance increases with deficit streak/severity.
-   Returning to a positive budget immediately resets the deficit streak
    and halts escalation, but existing events/instability must resolve.
    Elevated event risk continues until instability recovers. A new
    deficit before recovery preserves risk.
-   Financial instability and regional political instability are
    separate state machines with defined modifiers.
-   Financial state uses explicit states (Stable, Deficit, Financial
    Crisis, Rebellion) plus numerical severity.
-   Rebellion risk can continue increasing under positive budget if
    political unrest remains sufficiently severe, at a reduced rate.
-   Rebellion consequences are severity-weighted: regional income loss,
    building damage, recruitment/support loss, instability/additional
    battles, and eventually overthrow.
-   Personal gold, loans, and selling buildings can all improve budget,
    but have different costs and side effects.
-   Personal gold or tax reduction is a stopgap; positive budget is
    required to resolve the crisis.
-   Rebellion has campaign nodes and an additional boss. Defeating the
    leader and fixing finances/instability are both required; otherwise
    another leader may appear.
-   Regular mode allows repeated overthrow/recovery attempts with
    escalating penalties until recovered.
-   Semi/Permadeath generation ends immediately upon overthrow.

### 13.6 Loans

Multiple simultaneous loans are permitted subject to lender-specific
limits and an overall debt ceiling. Loan availability depends on lender
wealth, willingness, Reputation, and relationship.

Each loan has principal, repayment deadline, and total repayment amount.
Interest is a simple fixed percentage based on term. Early repayment
reduces total cost and proportionally returns some Prestige/Reputation
penalties associated with the loan, never the full amount. Failure to
repay causes Reputation and Prestige penalties and may have political
consequences. Exact rates/formulas are Tuning TBD.

### 13.7 Buildings and Keep

-   Buildings have individual cost, construction time, upkeep, and
    benefits.
-   Limited plots; plots can be upgraded. Categories: Unique, Limited,
    Repeatable. Limited buildings may share exclusive limits.
-   Capital-only kingdom buildings; regional investments are separate.
-   Castle/Keep is the hub and is upgradeable. Kingdom benefits may be
    disabled by damage but Keep is never destroyed.
-   Every building occupies one plot regardless of upgrades. Keep plot
    expansion supports a generous layout where each distinct building
    can generally exist once; repeatables compete for plots.
-   Keep upgrade tree has five branches: Fortification, Administration,
    Infrastructure, Military, Royal Authority. Maximum Keep level 10.
    Exclusive choices prevent maximizing all branches. Respec costs
    gold. Prerequisites include Keep level/buildings.
-   Ordinary buildings are passive or active; active services have
    additional costs. Most buildings upgrade linearly to Level 5; some
    to Level 3. Keep max Level 10.
-   Building levels unlock services. Example: Barracks Level 1 recruits
    Levels 1--4; Level 5 recruits up to Level 20.
-   Construction queue can be reordered. Simultaneous construction cap
    can be increased by Construction Office. Queued cancellation gives
    full refund; active construction cancellation gives partial refund.
    Cost paid upfront. Acceleration costs gold. Construction Office
    improves cap/cost/speed. Construction progresses globally.
-   Capital visual appearance has five types based on building-count
    thresholds, each with stable/high/low stability variants (15
    variants total planned).
-   Region panels show political arrangement, ruler, Reputation,
    military support, recruitment, Alignment, prosperity, instability,
    income, infrastructure, investment, repair, and projects according
    to alliance/vassal/scouting access.

## 14. Battle AI and difficulty

AI must use the same authoritative battle rules and state validation as
the player. It knows player abilities. Difficulty changes search/time,
candidate selection, evaluation complexity, and strategic planning
rather than deliberately injecting scripted blunders.

-   Difficulty ladder: Novice (\<1000), Class E (1000--1200), D
    (1200--1400), C (1400--1600), B (1600--1800), A (1800--2000), Expert
    (2000--2200), Master (2200--2500), GM (2500+). These are internal
    Elo-like tiers, not Stockfish ratings.
-   Start with Novice through A. Completing story unlocks Expert; Expert
    unlocks Master; Master unlocks GM.
-   Thinking time increases by difficulty, up to 60 seconds.
-   Novice may omit en passant/castling and may choose among top five
    candidate moves; Class A top one or two. No scripted blunders.
-   Higher difficulty evaluates responses/abilities, plans combinations,
    and conserves charges.
-   Boss/miniboss AI is somewhat stronger. Faction profiles: aggressive,
    defensive, tactical, opportunistic.
-   Boss cards show known abilities/charges. Hidden phases are unknown
    until seen, then marked/replayable.
-   Objective AI priorities include checkmate, target objectives, and
    protecting valuable units. King is secondary to mission priorities
    where applicable. Exact objective evaluation is
    Tuning/implementation work.
-   AI thought process is hidden.
-   AI-vs-AI and simulations are used for balance.
-   Existing engine adaptation is not assumed feasible. A mandatory
    early proof of concept evaluates candidate engines against
    nonstandard mechanics. If no suitable engine can be adapted without
    major modification, build a custom minimax/alpha-beta engine with
    configurable evaluation functions.
-   AI decisions should be deterministic for the same state, seed, and
    difficulty profile, with explicit seeded variation.

## 15. UI, presentation, and accessibility

### 15.1 Visual direction

Stylized 2D fantasy. Readable chessboard, portraits/map illustrations,
restrained animations. Traditional piece silhouettes with fantasy
embellishment for specialization/mastery/regulars. Generic units share
type/class sprites; unique characters have individual presentation.
Medieval parchment, ornate framing, military map/tactical overlays;
clean rather than maximalist.

Animations cover movement, capture, check/checkmate, death, promotion,
status changes, environment, and boss phases. Chess readability takes
priority over spectacle.

### 15.2 Battle UI

Always display current side/turn, turn number, objective/progress, King
status, check status, retreat, and main battle log. Optional objectives
share the objective box under a divider.

Selected unit: level, XP, abilities/charges, status. Selected enemy:
abilities/charges. Detailed history is hidden in a panel and full
journal. Click and drag both supported.

Legal move/attack overlays are Assist Mode options. Assist can show
legal moves, attack squares, threats, King safety, checkmate/capture
warnings, enemy ability triggers, hazards, retreat warnings, ability
targets, threatened units, and enemy analysis. Amount is adjustable. No
possible-response preview.

Main log captures captures, injuries, deaths, promotions, and status
changes. Journal retains detailed log, full move history, trigger
details, and enemy AI move explanations. Battle entries remain
reviewable.

### 15.3 Campaign, roster, kingdom, and dialogue UI

-   Campaign map: 2D illustrated zoom/pan map; node previews show type,
    difficulty, enemy faction, level range, estimated composition, known
    boss/miniboss, objectives, rewards, special mechanics. Conceal
    unknown information until scouted/entered.
-   Roster: grid cards, filters for
    favorites/type/level/spec/traits/health/injury/equipment/availability,
    named groups/tabs, favorite and lock. Full profile shows
    portrait/sprite, piece, level/XP, specialization/mastery, traits,
    abilities, equipment, history, relationships, injury/death,
    promotion/respec, and progression tree.
-   Recruitment: dedicated screen, usually three recruits at a time.
    Inspect level, traits, progression, specialization, abilities;
    recruit any/all. Event choose-one requirements are explicit. Refresh
    after campaign day or paid refresh.
-   Kingdom top bar: gold, income, expenses, net, financial status,
    campaign day. Financial history in journal.
-   Policy screen: exact projections assuming no event, including
    income, satisfaction/stability, regional instability, service
    effectiveness, and budget impact.
-   Capital building screen: plot grid, catalogue, queue, upgrades,
    upkeep, active/inactive, damage, services, dependencies, category.
-   Dialogue: text and portraits; voice hooks may load optional assets.
    Choices show exact King's response and all Alignment/effect
    consequences. Major warnings and hover effect box. No hidden choice
    effects.
-   Main story objective always on world-map tracker; up to three side
    quests/objectives.
-   Journal: search/filter, chronology, region/character, decisions,
    dialogue replay, battle history, notifications, factual records.
-   Major events pause and require acknowledgement; same-day events
    grouped.

### 15.4 Settings and accessibility

-   Persistent global settings; campaign overrides only where needed.
-   No color-only communication. Icons, shapes, and text redundantly
    communicate state.
-   Color palettes, UI/text scaling, contrast, tooltip delay and
    persistent tooltips.
-   Full keyboard support for primary flow; essential actions have
    keyboard alternatives. Map editor may be mouse-based.
-   Reduced motion, disable nonessential animations, screen shake,
    flashing, battle/dialogue speed, separate audio volumes, visual
    alternatives for audio cues, avoid rapid flashing.
-   No forced time-limited text; optional dialogue auto-advance defaults
    off; dialogue history.
-   Steam Deck readability.
-   Settings include music/SFX/ambient/UI volume, piece/board styles,
    display/resolution/window/VSync, animation/battle/dialogue/game
    speed, map movement, text/UI scale, camera, shake/flashing,
    colorblind options, key/mouse, autosave, Assist, and tutorial
    controls.
-   Tutorial starts with chess and gradually introduces
    abilities/campaign systems; optional advanced lessons and glossary.
    Categories or entire tutorial can be skipped, enabled, or replayed.

### 15.5 Results and save UI

One comprehensive collapsible battle results screen includes outcomes,
rewards, XP, levels, promotions, captures, injuries, deaths, equipment,
campaign day, and events. Journal battle record includes board, move
history, abilities, objectives, rewards, XP, casualties, and enemy
composition.

Multiple save slots, autosaves, and five retained backup versions.
Autosave after battle/node/recruit/political changes/major
decisions/construction/campaign day and before battles/irreversible
actions. Permadeath uses immediate transaction commits and protected
crash recovery rather than rollback-capable backups.

## 16. Testing, quality, and Definition of Done

Testing includes unit, integration, regression, simulation, and
end-to-end tests. Tests must run from CLI/CI without opening the game.
All tests pass before merging to main. No arbitrary global coverage
target; critical functionality is explicitly enumerated and reported.

Bug severity: Critical, High, Medium, Low, with definitions maintained
in project QA documentation.

Release blockers: - Zero Critical bugs. - Zero High bugs affecting core
gameplay. - Tests pass. - Save/load/recovery verified. - Campaign
completion verified. - Permadeath integrity verified. - Performance
targets met. - Content validator clean. - No mandatory softlocks.

Testing includes fixed-seed and randomized campaign simulation,
AI-controlled runs, difficulties, modes, content completion/skipping,
varied strategies, and forced edge cases. Major systems are tested after
changes; broader simulations run when changing systems/balance. Maintain
a permanent regression scenario library.

Every feature's Definition of Done includes: requirements,
implementation, tests, passing results, content validation, UI feedback,
error handling, save behavior, debug support, documentation, and
regression coverage.

## 17. Prototype, Early Access, and full release scope

### 17.1 Web prototype

The Next.js prototype is a genuinely playable demo/design sandbox, not
the full game: - Regions 1--2 only. - Limited buildings/factions. -
Level cap at first specialization (Level 10). - Core chess/battle rules,
progression, traits/specialization, abilities/triggers, equipment, AI,
objectives, results, campaign nodes/regions, recruitment, basic
economy/kingdom, saves, basic story, debug/sandbox, automated tests. -
Same content JSON files/schema as Godot. - Feature flags: stable,
experimental, debug, disabled. - Web remains hosted for public demo,
testing, design sandbox, editor, accessibility, and experimental
features. - Shared save schemas where practical; not every web save must
migrate.

### 17.2 Steam Early Access

Early Access target: after the web prototype is ported and verified in
Godot, with Regions 1--2 as initial content. It must be a polished,
self-contained first installment, not merely a successful technical
port.

Required: - Regions 1--2 complete and playable. - All three campaign
modes functional. - Core chess/RPG mechanics complete. - Campaign
economy and kingdom management functional. - Save/load/recovery
verified. - AI difficulty settings functional. - Accessibility options
implemented. - Automated test suite passing. - No Critical or
core-gameplay High bugs. - No mandatory progression softlocks. -
Complete opening story arc with meaningful narrative stopping point. -
Public roadmap and known-issues list. - Campaign continuity across
updates wherever migration is feasible.

### 17.3 Full Steam release

-   Ten playable regions.
-   Complete main story and endings.
-   Postgame revisit/rematches/missed content/quests/recruits/continued
    kingdom management/repeatable content.
-   Steam Deck compatibility.
-   Offline single-player.
-   Localization-ready, English launch.
-   No mandatory placeholder assets unless intentionally stylistic.
-   Clear visual distinction between regions/factions, readable UI,
    portraits, boss presentation, functional SFX, and region/major-event
    music.
-   Voice acting optional; hooks support optional assets and multiple
    languages.

### 17.4 Modding and expansion

Data-driven modding. Initially no arbitrary custom scripts. Custom
campaigns selectable from campaign menu and imported by placing package
files in `/customCampaign`. CLI authoring is desirable from early
development. Player-facing editor is strongly desired after initial
Steam release; architecture must support it from the beginning. Campaign
export/import includes assets and metadata. Steam Workshop is Stretch.

Expansion geography may be foreshadowed, such as an ocean/island
campaign or inaccessible castle east of the mountains, but expansion is
not a dependency for the initial game.

## 18. Content validation requirements

A validator checks IDs, references, assets, boards, recruitment,
regional requirements, quests, rewards, dialogue, buildings,
progression, bosses, map connectivity, and impossible objectives.

It also builds dependency graphs and validates: - Unique characters have
fallback behavior or explicit missable declarations. - Mandatory
progression remains possible across supported player choices, character
deaths, political outcomes, and missed optional content. - Optional
content may be permanently missable if declared and if mandatory
progression remains viable. - Custom campaigns are rejected with
detailed reports if invalid; no partial silent loading. - Campaign
simulation validates paths and softlocks, not just static references.

## 19. Tuning and unresolved numerical parameters

These are intentionally not fixed by design questionnaires and remain
configurable: - Action cap per unit and total extra-action cap. -
Trigger chain depth and activations per action. - Rule priority defaults
and tie-breaker implementation details. - Encounter spawn probabilities
and rarity weights. - Financial instability severity/recovery curves. -
Loan percentages, terms, and Prestige/Reputation formulas. - Rebellion
risk curves and thresholds beyond established 5-/10-day triggers. - AI
engine choice, evaluation functions, search depth/time budgets. -
Balance coefficients for XP, gold, income, buildings, and difficulty. -
Performance budgets and content-scale thresholds where not yet measured.

No tuning value should be hardcoded into logic when it belongs in
data/configuration.

## 20. Design risks

-   Abilities undermine chess or create rule conflicts.
-   Action/trigger chains become unbalanced or unbounded.
-   AI cannot support nonstandard mechanics.
-   Permadeath save handling loses or reverses committed events.
-   XP farming or economy trivialization.
-   Financial systems create unrecoverable softlocks unintentionally.
-   Content dependencies make mandatory progression impossible.
-   Campaign scope and custom editor work expand before core loop
    validation.
-   Web-to-Godot divergence.

Mitigation: mandatory AI feasibility spike, authoritative domain state,
deterministic event/rule processing, configurable tuning, automated
validation/simulation, permanent regression scenarios, and milestone
gates.

## 21. Recovered questionnaire specifications and implementation clarifications

This section restores detailed answers from the original design-question
source files and the directly supplied answers for Questions 161–248.
It is normative where it clarifies an existing summary. It does not turn
unanswered tuning questions into fixed values.

### 21.1 Campaign structure, map generation, and replay

-   The main story route and story-critical nodes are handcrafted. The
    surrounding optional node layout should be randomized between
    campaign runs where practical, while preserving authored story
    progression and valid connectivity. This is a design goal, not a
    commitment to procedural generation of the entire world map.
-   Players may revisit completed nodes and regions. Optional encounters
    avoided through diplomacy, stealth, scouting, or campaign abilities
    remain available for later completion where the node's own rules
    permit it; avoiding an encounter is not an automatic permanent
    completion.
-   Each chapter corresponds to a region. The current chapter's goal is
    visible without fog; the player sees a limited preview of connected
    upcoming nodes, while unexplored paths remain concealed.
-   The world map may show inaccessible exterior regions as geographic
    foreshadowing after fog is lifted, including an ocean/island region
    and an inaccessible castle beyond eastern mountains. These are not
    playable base-game regions or dependencies for the ten-region story.
-   Minigames are small optional challenges for Gold, including examples
    such as checkmate-in-three. Puzzle challenges may also unlock secret
    areas.

### 21.2 Gold, recruitment, and services

-   Gold is the only campaign currency. It is spent on buildings,
    recruitment, trait rerolls, progression respecs, temporary
    mercenaries, bribery where supported, equipment, repairs, and other
    explicitly defined services.
-   Recruitment is regional and faction-specific. An Inn/recruitment
    facility presents a random pool whose size and quality depend on its
    upgrades and regional context. Recruits vary by type, level, rarity,
    and traits, with regional weighting. Unique characters require their
    own mission or event and are not ordinary random-pool results.
-   Recruitment pools refresh after a campaign day or through a paid
    refresh. The standard recruitment screen generally presents three
    candidates; players may inspect and recruit any or all. Event-based
    choose-one recruitment is explicitly identified.
-   Temporary mercenaries are a separate recruitment option: they serve
    for a configured number of matches, generally begin at higher
    levels, and are not permanent roster members.
-   Capturing an enemy King in Regular mode causes Gold loss and removes
    XP progress toward the next level without reducing attained levels.
    Other mode-specific capture/injury/death consequences remain as
    specified in the mode rules.
-   Repeated battles apply diminishing XP rewards: each repeat gives
    50% of the previous normal reward (50%, 25%, 12.5%, and so on).

### 21.3 Difficulty and enemy composition

-   The AI Elo ladder is the campaign difficulty selection; there is no
    separate default campaign-difficulty slider. Difficulty may be
    changed at the Keep during a campaign. Changing to a higher tier
    forfeits the Prestige bonus associated with that higher difficulty;
    higher difficulty also increases Gold and XP rewards.
-   A separate customizable difficulty configuration is supported as a
    design requirement. It may expose AI strength, enemy army size,
    progression/level speed, and board-condition intensity. The exact
    interface and supported combinations are implementation/tuning work.
-   Difficulty affects both AI quality and enemy composition, levels,
    abilities, and board conditions. The easiest setting may omit board
    conditions; the hardest may use frequent/powerful conditions, and
    particular enemy encounters may be immune to their effects where
    explicitly defined.
-   Enemy units may have levels, traits, abilities, and rarity. Ordinary
    enemy armies are generally disposable rather than persistent named
    rosters; authored villains and unique characters are exceptions.
-   Faction AI uses configurable behavioral identities. Difficulty
    controls capability/search quality; faction and boss profiles modify
    priorities rather than relying on hard-coded move scripts.

### 21.4 Battle rules, objectives, and results

-   The standard board is 8×8, but campaign boards may vary. Early
    encounters may use smaller boards such as 5×5; late bosses may use
    larger or alternate layouts inspired by Tamerlane chess, double
    chess, or shogi. These are inspirations and bespoke encounter rules,
    not a commitment to implement every complete historical variant.
-   The player's King is mandatory in campaign battles; the enemy King
    is optional. Some missions require eliminating all other pieces or
    completing a non-checkmate objective. Checkmate remains the primary
    win condition where the mission does not define another one.
-   Campaign objectives may include elimination, survival for a number
    of turns, reaching a square with the King, keeping units out of a
    zone, escort, defense, assassination, territory control, escape, and
    other mission-specific goals. The AI generally continues to threaten
    the player's King unless its mission priorities require otherwise.
-   Enemy formations are authored/predetermined for encounters rather
    than generated as unrestricted random armies. Difficulty may select
    stronger templates or alter defined parameters.
-   A retreat is a loss for mission completion. It provides no victory
    rewards or victory Prestige; units that captured enemies retain the
    capture XP already earned. Partial retreat abandons non-evacuated
    units and applies the relevant mode-specific loss rules.
-   Results are shown in one comprehensive, collapsible results screen,
    including result, base rewards, enemy-level and difficulty
    multipliers, optional-objective rewards, Prestige, Gold, per-unit XP,
    levels, promotions, captures, injuries, deaths, equipment damage or
    loss, campaign-day advancement, and events triggered afterward.

### 21.5 Building and Keep rules

-   Building unlocks may depend on King level, regional captures and
    political outcomes, faction relationships, campaign events/quests,
    and upgrades to existing buildings. Not every building uses every
    condition.
-   Building dependencies are intentionally shallow. They must not
    become large conventional technology trees. Unique buildings have
    one instance; Limited buildings have their own individual cap unless
    explicitly grouped under a shared exclusive limit; Repeatable
    buildings may have multiple instances.
-   All kingdom buildings occupy capital plots. Each building occupies
    exactly one plot regardless of size or upgrade level; upgrading does
    not consume another plot. Keep upgrades expand the plot limit. The
    maximum plot capacity should permit at least one of every distinct
    ordinary building type, with repeatable buildings competing for the
    remaining plots.
-   Keep upgrades have five branches: Fortification, Administration,
    Infrastructure, Military, and Royal Authority. Players can invest
    across branches, but mutually exclusive choices prevent acquiring
    every upgrade. Respecialization costs Gold. Keep damage can disable
    benefits and require repair, but the Keep cannot be destroyed and
    upgrades survive damage.
-   Ordinary buildings generally upgrade linearly. Most cap at Level 5;
    selected buildings cap at Level 3. Keep caps at Level 10.
-   Repeatable percentage bonuses apply sequentially to the current
    value, not additively to the original base value. Example: a 20%
    Workshop reduction changes 10 days to 8; a second 20% reduction
    changes 8 to 6.4, not 6. Construction time is rounded to the nearest
    whole day when committed and cannot fall below one day. The UI warns
    when another reduction cannot lower a project below one day.
-   Upkeep is modified by applicable policies, upgrades, instability,
    tax rate, and other explicitly defined campaign modifiers. A
    building's active service always has its own service cost in addition
    to ordinary upkeep where applicable.
-   Building services may unlock at specific building levels. Barracks
    Level 1 permits recruitment of Levels 1–4; Level 5 permits recruits
    up to Level 20. Exact intermediate level bands are data-driven.
-   Construction projects are paid upfront before entering the queue.
    Queued projects may be reordered or canceled for a full refund;
    active projects may be canceled for a partial refund. Projects
    progress globally with campaign days, including while the player is
    away from the capital. Gold acceleration displays its exact cost and
    time saved before confirmation. Construction Office upgrades may
    improve simultaneous capacity, cost, and speed.

### 21.6 Regional political access and infrastructure

-   Regional building blueprints and builder access are distinct.
    Unlocking a blueprint does not guarantee permanent access to a
    builder after a political outcome changes.
-   If a regional building remains intact after political access is
    lost, it continues to exist. A regional recruitment building may
    still provide basic lower-level, non-specialized recruits while it
    exists; unique faction units require the appropriate political
    arrangement.
-   If the building is damaged, destroyed, or sold after builder access
    is lost, it cannot be repaired or rebuilt until access is restored.
-   Infrastructure and upgrades persist through political changes;
    benefits depend on the current controller. Political reversals may
    damage infrastructure, but do not erase its upgrade levels.

### 21.7 Random encounter lifecycle and consequences

-   Random encounter nodes are rolled only in unlocked regions. Each
    node rolls independently. A node can host one active encounter at
    a time, and repeated encounter types are allowed.
-   Rarity belongs to the encounter definition. Regional and campaign
    conditions modify the probability of encountering that rarity/type;
    they do not redefine the encounter's intrinsic rarity.
-   Encounter level/difficulty scales with campaign progression.
    Rewards scale with progression as well.
-   A player may inspect or window-shop for free. One purchase or other
    action is allowed per encounter; after that action the node is
    consumed even if its displayed timer had time remaining. The action
    advances one campaign day and refreshes other eligible encounter
    timers/spawns.
-   Encounters may be guaranteed or uncertain. Some may disguise their
    nature and trigger an ambush after the player accepts/purchases an
    offer; winning that battle grants the offered goods. An encounter
    does not initially present itself as a battle node.
-   Refusing or failing an interaction has encounter-specific
    consequences. A recruited unique character does not respawn.
-   Permanent campaign changes are reserved for rare/very rare
    encounters. A rare encounter may convert its random node into a
    permanent dedicated node or otherwise alter the world permanently.
-   A newly spawned encounter produces a notification that can focus
    the relevant node. Active nodes visibly indicate their type and
    remaining timer. All outcomes are journaled.

### 21.8 Random events, journal, and campaign feedback

-   Diplomatic/random events may be influenced by Alignment, Reputation,
    story progression, and regional/campaign conditions. Events are
    distinct from encounter nodes and may occur while the player is
    managing the kingdom or viewing a regional map.
-   Events with decisions expose every known consequence before the
    player commits. Events without a decision are factual notifications.
    Major events pause for acknowledgement; minor notifications fade
    after approximately 30 seconds. Same-day events are grouped into one
    day's summary. Notification categories are configurable.
-   The journal is a factual record, not a narrative reconstruction. It
    supports search, category/region/character filters, chronological
    history, decision history, dialogue replay, battle history, and
    notification history. It records all random encounters and events,
    campaign changes, and dialogue history.
-   The main objective is always visible on the world map. Up to three
    side quests/objectives may be tracked below it. Other quest tracking
    and review is handled through the journal.
-   The player-facing statistics are organized in the journal's
    relevant sections. The ending statistics screen presents the full
    campaign summary, including battles, outcomes, checkmates, captures,
    losses, promotions, unit/ability usage, regions, bosses, optional
    objectives, Gold earned/spent, loans, prosperity, Alignment,
    Reputation, and final Prestige.
-   Major milestones focus the map on the relevant location and use
    dialogue/notifications, with special music and illustrations where
    appropriate.

### 21.9 UI, input, and accessibility details

-   Overall UI styling remains consistent across regions/factions for
    usability, using a restrained medieval parchment/ornate-frame and
    military-map/tactical-overlay visual language.
-   Generic units of the same piece/class share sprites. Unique
    characters receive individual sprites/presentation. Traditional
    chess silhouettes remain readable on the board; selected-unit UI
    exposes its portrait/sprite and detailed information.
-   Both click-to-move and drag interaction are supported. Legal moves,
    attacks, threats, King-safety warnings, ability targets, hazards,
    retreat warnings, and enemy analysis are shown only when the
    corresponding Assist Mode/accessibility options are enabled. The
    player can configure the amount of assistance. Possible enemy
    response trees are not previewed.
-   Selection, target selection, and movement can be canceled before
    execution. Executed chess moves cannot be undone by default. An
    explicit Assist Mode undo option may permit undo according to its
    configured scope; this is an accessibility exception, not the
    default tactical rule.
-   Battle history is reviewable after any battle, including losses,
    through a journal entry with the detailed move/trigger log.
-   Campaign map and regional map use the same 2D illustrated map with
    zoom/pan. Node previews expose known information and conceal
    unknown information until scouting or prior exploration.
-   The full progression tree, including locked choices, is inspectable.
    Level-up choices may be deferred indefinitely, including through a
    full campaign at Level 1.
-   The player can favorite/lock units and organize named roster groups.
    Recruitment generally presents three candidates; players can inspect
    and recruit any/all. Pools refresh after a campaign day or paid
    refresh.
-   Economy policy projections are exact assuming no intervening event.
    The financial history is available in the journal.
-   Tutorial categories can be skipped individually or all at once,
    re-enabled, and replayed through settings. The tutorial begins with
    chess and gradually introduces abilities and campaign systems.
-   Primary gameplay actions have keyboard equivalents. The map/editor
    may initially remain mouse-oriented. Controller support follows
    mouse/keyboard-first development, but Steam Deck compatibility and
    readable handheld layouts are required from the beginning.

### 21.10 Content planning and balance assumptions

-   Each of the ten playable regions has one major boss. The major boss
    count is a hard requirement. Exact node counts, encounter counts,
    recruit counts, quest counts, and event counts per region are left
    to content planning and should not be fixed prematurely.
-   Regional systems and encounter structures may be reused with
    different combinations, templates, art, and narrative, but regions
    must remain meaningfully distinct. Reuse systems; avoid obvious
    repeated encounters.
-   Campaign progression and economy should be balanced around a player
    completing approximately 50% of optional content, not full optional
    completion. Optional-content completion/skip scenarios belong in
    automated campaign simulation.
-   Main campaign remains ten playable regions with its complete story
    and ending. All specified postgame functions are intended to exist:
    revisiting regions, stronger rematches, missed content/quests/
    recruits/unique rewards, continued kingdom management, and
    repeatable encounters.
-   The full map may foreshadow expansion geography, but the base game
    stands alone. Premium purchase; no microtransactions, pay-to-win,
    or gameplay-affecting paid content. Cosmetic DLC may be considered.


### 21.11 Additional foundational rules recovered from Questions 1–160

-   Chess is literal in the setting: chess terminology and movement are
    part of the world's reality and may be used for humor. The tone is an
    adventurous fantasy story with humorous undertones.
-   There are no HP, attack, defense, or damage statistics. Captures are
    normally decisive. Levels do not make units harder to capture or
    improve their base chess movement. Progression expands tactical
    choices through abilities, traits, specialization, equipment, and
    unlocked piece types.
-   The player's King always participates in campaign battles and uses
    standard King movement. The opposing King is optional. Capturing the
    player's King is mission defeat; in Permadeath, King death ends the
    generation.
-   Pawn promotion is limited to unlocked piece identities and is a
    progression choice, not a conventional stat increase. The player may
    keep a Pawn in its current identity/progression or promote it. The
    finalized promotion flow resets the promoted unit to Level 1 while
    retaining traits/history and replacing abilities with those valid for
    the new identity. The original early questionnaire also expressed a
    desire to be able to revert a promoted unit; the precise availability
    and cost of reverting after promotion must be treated as unresolved
    unless a later decision explicitly defines it.
-   King progression unlocks additional piece types and additional
    relic/equipment capacity. King progression is therefore a campaign
    unlock track, not merely another combat specialization tree.
-   Unit leveling should be relatively frequent early and slower/more
    consequential late. There is no artificial catch-up multiplier for
    new recruits; participation and higher-level opponents naturally
    produce more XP, and some recruits may arrive at predetermined
    levels.
-   The main story must remain substantially linear. Optional abilities,
    specializations, hidden paths, and side content may unlock shortcuts
    or optional opportunities, but mandatory story progression must not
    require a specific optional ability or optional character beyond
    explicit roster-size requirements.
-   Enemy formations are generally disposable pieces rather than a
    persistent named enemy roster. Named villains/unique story characters
    are exceptions. Enemy units can nevertheless have levels, traits,
    abilities, and encounter-defined rarity/quality.
-   Regional conquest unlocks additional capital-building options and
    building upgrades. Regional unlocks feed the capital catalogue as
    well as local political/investment systems.
-   Difficulty affects enemy army strength and composition as well as
    AI capability. Easier settings may omit environmental board
    conditions; harder settings may use more frequent/powerful
    conditions. An encounter may explicitly make its enemy units immune
    to selected environmental effects.
-   A mission that ends in stalemate is a draw: it grants partial rewards
    but does not complete the node or permit campaign progression past
    that mission.
-   The campaign's initial target is 10–20 hours for the main story,
    despite the original brainstorming preference for a longer 30+ hour
    game. The later, explicit 10–20 hour planning decision is the current
    target.

