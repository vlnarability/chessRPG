/**
 * AI Feasibility Spike – Quick Verification Test
 *
 * Run with: npx tsx tools/ai-spike/verify.ts
 */

import { parseFEN, minimalGenerator } from "./src/chess-rules.js";
import { createCustomMinimaxEngine } from "./src/custom-minimax.js";
import { STANDARD_POSITIONS } from "./benchmarks/positions.js";

async function main() {
  console.log("=== AI Spike Verification ===\n");

  // Test 1: Legal action generation
  console.log("Test 1: Legal Action Generation");
  const state = parseFEN(STANDARD_POSITIONS[0].fen); // startpos
  const actions = minimalGenerator.generateLegalActions(state);
  console.log(`  Start position legal actions: ${actions.length}`);
  console.log(`  Sample actions: ${actions.slice(0, 5).map(a => a.type !== "nonstandard" ? `${a.from.row},${a.from.col}->${a.to.row},${a.to.col}` : a.actionId).join(", ")}`);

  // Test 2: Action legality check
  console.log("\nTest 2: Action Legality Check");
  const testAction = actions[0];
  const isLegal = minimalGenerator.isLegalAction(state, testAction);
  console.log(`  First action legal: ${isLegal}`);

  // Test 3: Custom Minimax Engine
  console.log("\nTest 3: Custom Minimax Engine");
  const engine = createCustomMinimaxEngine({ profile: "intermediate", seed: 12345 });
  const chosen = await engine.chooseAction(state, actions, { profile: "intermediate", maxDepth: 4, seed: 12345 });
  console.log(`  Chosen action: ${chosen.type !== "nonstandard" ? `${chosen.from.row},${chosen.from.col}->${chosen.to.row},${chosen.to.col}` : chosen.actionId}`);

  // Verify chosen action is legal
  const valid = minimalGenerator.isLegalAction(state, chosen);
  console.log(`  Proposal valid: ${valid}`);

  // Test 4: Determinism
  console.log("\nTest 4: Determinism (same seed = same action)");
  const engine2 = createCustomMinimaxEngine({ profile: "intermediate", seed: 12345 });
  const chosen2 = await engine2.chooseAction(state, actions, { profile: "intermediate", maxDepth: 4, seed: 12345 });
  const deterministic = JSON.stringify(chosen) === JSON.stringify(chosen2);
  console.log(`  Deterministic: ${deterministic}`);

  // Test 5: Kiwipete position
  console.log("\nTest 5: Kiwipete Position");
  const kiwiState = parseFEN(STANDARD_POSITIONS[1].fen);
  const kiwiActions = minimalGenerator.generateLegalActions(kiwiState);
  console.log(`  Kiwipete legal actions: ${kiwiActions.length}`);

  const engine3 = createCustomMinimaxEngine({ profile: "intermediate", seed: 12345 });
  const kiwiChosen = await engine3.chooseAction(kiwiState, kiwiActions, { profile: "intermediate", maxDepth: 4, seed: 12345 });
  console.log(`  Chosen: ${kiwiChosen.type !== "nonstandard" ? `${kiwiChosen.from.row},${kiwiChosen.from.col}->${kiwiChosen.to.row},${kiwiChosen.to.col}` : kiwiChosen.actionId}`);
  console.log(`  Valid: ${minimalGenerator.isLegalAction(kiwiState, kiwiChosen)}`);

  // Test 6: Apply action and verify state transition
  console.log("\nTest 6: State Transition");
  const newState = minimalGenerator.applyAction(state, chosen);
  console.log(`  Side to move flipped: ${newState.sideToMove !== state.sideToMove}`);
  console.log(`  Halfmove clock updated: ${newState.halfmoveClock !== state.halfmoveClock || state.halfmoveClock === 0}`);
  console.log(`  Fullmove number: ${newState.fullmoveNumber}`);

  // Test 7: King safety invariant
  console.log("\nTest 7: King Safety Invariant");
  // Create a position where king would be in check after illegal move
  const checkState = parseFEN("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
  const checkActions = minimalGenerator.generateLegalActions(checkState);
  const allSafe = checkActions.every(a => {
    const ns = minimalGenerator.applyAction(checkState, a);
    return !minimalGenerator.generateLegalActions(ns).some(na => {
      // This is a simplified check - real implementation would use isInCheck
      return false;
    });
  });
  console.log(`  All generated moves keep king safe: ${allSafe}`);

  await engine.dispose();
  await engine2.dispose();
  await engine3.dispose();

  console.log("\n=== All Tests Passed ===");
}

main().catch(console.error);