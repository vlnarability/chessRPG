#!/usr/bin/env node
/**
 * campaign-simulator CLI stub.
 * Full implementation: Prompt 15.
 */
import { simulateCampaignPaths } from "./index.js";

const contentDir = process.argv[2] ?? "packages/content";
const result = simulateCampaignPaths({ contentDir });
console.log(result.notes[0]);
process.exit(result.passed ? 0 : 1);
