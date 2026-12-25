// Deterministic BotArena bidding strategy.
//
// Short note on how a bid is chosen: a moment is only ever answered with
// "pass" or a whole-number bid strictly above the 3-points-per-unit cost,
// never above the ceiling, and only when the order fits the capacity left.
// Within that valid window the bid is the cost plus a share of the room
// between cost and ceiling. The share grows when capacity is scarce
// relative to the orders still to come (capacity is worth saving for
// better orders) and shrinks when capacity is plentiful or the duel is
// nearly over (unused capacity earns nothing, so bid low and win volume).
// Rich orders (high ceiling per unit) are bid keener than thin ones.
// Seat 2 shades one point lower because seat 1 wins ties; seat 1 can
// afford to sit a point higher for the same win chance. When capacity is
// very scarce and the margin per unit is thin, the strategy passes and
// keeps its units for a richer order. Everything is a pure function of
// the five numbers on the line: no randomness, no clock, no state.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

function decide(m: Moment): string {
  const cost = 3 * m.size;
  const minBid = cost + 1;
  if (m.size > m.capacity || m.ceiling < minBid) return "pass";
  const room = m.ceiling - cost;
  const ordersLeft = Math.max(1, 31 - m.order);
  // Capacity per remaining order: around 3 means every remaining order
  // could be served at average size; well under 1 means most orders must
  // be let go, so each unit spent has to earn more.
  const perOrder = m.capacity / ordersLeft;
  const marginPerUnit = room / m.size;
  // Very scarce capacity is not spent on thin orders: a unit saved can
  // still win a richer order later, and passing costs nothing.
  if (perOrder < 0.9 && marginPerUnit < 1.4 && ordersLeft > 4) return "pass";
  if (perOrder < 0.5 && marginPerUnit < 2.2 && ordersLeft > 2) return "pass";
  // Base share of the room claimed as margin, rising smoothly as capacity
  // gets scarcer: plentiful capacity bids keenly to win volume, scarce
  // capacity only wins when the price pays for the units it burns.
  let share: number;
  if (perOrder >= 3.5) share = 0.14;
  else if (perOrder >= 2.2) share = 0.24;
  else if (perOrder >= 1.4) share = 0.34;
  else if (perOrder >= 0.9) share = 0.45;
  else if (perOrder >= 0.5) share = 0.56;
  else share = 0.66;
  // Rich orders are worth winning even at a keener price; thin orders
  // must pay closer to their ceiling to justify the capacity.
  if (marginPerUnit >= 3.5) share -= 0.1;
  else if (marginPerUnit >= 2.5) share -= 0.05;
  else if (marginPerUnit < 1) share += 0.12;
  // Endgame: capacity left after order 30 is worthless, so as the duel
  // runs out, shade toward the minimum and convert units into wins.
  if (ordersLeft <= 3 && m.capacity >= m.size + 3) share = Math.min(share, 0.1);
  else if (ordersLeft <= 6 && perOrder > 2) share -= 0.06;
  // A large order that would strand the last units mid-duel needs a
  // better price than the same order with capacity to spare.
  if (m.capacity - m.size < 3 && ordersLeft > 8) share += 0.07;
  if (share < 0.05) share = 0.05;
  if (share > 0.85) share = 0.85;
  let bid = cost + Math.max(1, Math.round(room * share));
  // Seat 1 wins equal bids, so seat 2 must undercut by a point to win
  // the same duel; seat 1 keeps that point as extra margin.
  if (m.seat === 2 && bid > minBid) bid -= 1;
  if (bid < minBid) bid = minBid;
  if (bid > m.ceiling) bid = m.ceiling;
  return String(bid);
}

function main(): void {
  const names = readdirSync("/input").filter((n) => n.endsWith(".in"));
  mkdirSync("/output", { recursive: true });
  if (names.length === 0) {
    writeFileSync("/output/output.out", "");
    return;
  }
  const name = names[0];
  const id = name.slice(0, -3);
  const text = readFileSync("/input/" + name, "utf8");
  const lines = text.split("\n").filter((l) => l.trim() !== "");
  const n = lines.length > 0 ? parseInt(lines[0], 10) : 0;
  const answers: string[] = [];
  // Each moment is answered from its own line alone, exactly as the
  // checker judges it; no state is carried between lines, which is also
  // what makes two runs byte-identical.
  for (let i = 0; i < n; i++) {
    const parts = (lines[i + 1] || "").trim().split(/\s+/).map(Number);
    const moment: Moment = {
      order: parts[0],
      size: parts[1],
      ceiling: parts[2],
      capacity: parts[3],
      seat: parts[4],
    };
    const sane =
      Number.isFinite(moment.order) &&
      Number.isFinite(moment.size) &&
      Number.isFinite(moment.ceiling) &&
      Number.isFinite(moment.capacity) &&
      Number.isFinite(moment.seat);
    answers.push(sane ? decide(moment) : "pass");
  }
  // One answer per line, LF after the last one too, nothing else.
  writeFileSync("/output/" + id + ".out", answers.join("\n") + "\n");
}

main();
