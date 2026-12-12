type DirectionAnswer = "forward" | "backward";
type RotationAnswer = "left" | "right";
export type QuestionAnswer = DirectionAnswer | RotationAnswer;

export type Question = {
	key: "w" | "a" | "s" | "d";
	prompt: string;
	options: QuestionAnswer[];
	correct: QuestionAnswer;
};

export const drivingQuestions: Question[] = [
	{
		key: "w",
		prompt: "Which direction does your robot move when you hold W?",
		options: ["forward", "backward"],
		correct: "forward",
	},
	{
		key: "a",
		prompt: "Which way does your robot rotate when you hold A?",
		options: ["left", "right"],
		correct: "left",
	},
	{
		key: "s",
		prompt: "Which direction does your robot move when you hold S?",
		options: ["forward", "backward"],
		correct: "backward",
	},
	{
		key: "d",
		prompt: "Which way does your robot rotate when you hold D?",
		options: ["left", "right"],
		correct: "right",
	},
];
