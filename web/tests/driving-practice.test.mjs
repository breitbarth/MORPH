import assert from "node:assert/strict";
import test from "node:test";
import {
	move,
	start,
	goal,
	motion,
	size,
} from "../src/lib/lessons/driving/practice.ts";
import { drivingQuestions } from "../src/lib/lessons/driving/questions.ts";

const drive = (keys, pose = start) => [...keys].reduce(move, pose);

test("wheel directions match all four quiz answers", () => {
	const wheels = {
		forward: ["forward", "forward"],
		backward: ["backward", "backward"],
		left: ["backward", "forward"],
		right: ["forward", "backward"],
	};
	for (const { key, correct } of drivingQuestions) {
		const { left, right } = motion[key];
		assert.deepEqual([left, right], wheels[correct]);
	}
});

test("the robot moves relative to its heading and turns in place", () => {
	const center = { x: 2, y: 2, heading: 0 };
	for (const [heading, [x, y]] of [
		[2, 1],
		[3, 2],
		[2, 3],
		[1, 2],
	].entries()) {
		const facing = drive("d".repeat(heading), center);
		assert.deepEqual(facing, { ...center, heading });
		assert.deepEqual(move(facing, "w"), { x, y, heading });
		assert.deepEqual(drive("ws", facing), facing);
		assert.deepEqual(drive("ad", facing), facing);
	}
	assert.deepEqual(drive("aaaa"), start);
	assert.deepEqual(drive("dddd"), start);
});

test("the robot stops at every edge, including in reverse", () => {
	for (let heading = 0; heading < 4; heading++) {
		for (const key of ["w", "s"]) {
			const end = drive(key.repeat(size), { ...start, heading });
			assert.ok([end.x, end.y].every((v) => v >= 0 && v < size));
			assert.equal(move(end, key), end);
		}
	}
});

test("the suggested route reaches the flag and can be reversed", () => {
	const end = drive("wwdww");
	assert.deepEqual({ x: end.x, y: end.y }, goal);
	assert.deepEqual(drive("ssass", end), start);
});
