import type { Question } from "./questions.js";

export const size = 5;
export const start = { x: 1, y: 3, heading: 0 };
export const goal = { x: 3, y: 1 };
export const directions = ["north", "east", "south", "west"];
const steps = [
	[0, -1],
	[1, 0],
	[0, 1],
	[-1, 0],
];

export const motion = {
	w: { name: "Forward", left: "forward", right: "forward" },
	a: { name: "Turn left", left: "backward", right: "forward" },
	s: { name: "Backward", left: "backward", right: "backward" },
	d: { name: "Turn right", left: "forward", right: "backward" },
};

export function move(pose: typeof start, key: Question["key"]) {
	if (key === "a" || key === "d") {
		return { ...pose, heading: (pose.heading + (key === "a" ? 3 : 1)) % 4 };
	}
	const [dx, dy] = steps[pose.heading];
	const sign = key === "w" ? 1 : -1;
	const x = pose.x + dx * sign;
	const y = pose.y + dy * sign;
	if (x < 0 || x >= size || y < 0 || y >= size) return pose;
	return { ...pose, x, y };
}
