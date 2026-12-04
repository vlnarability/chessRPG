#!/usr/bin/env node
import { runBalanceSim } from "./index.js";
const result = runBalanceSim();
console.log(result.note);
process.exit(result.completed ? 0 : 1);
