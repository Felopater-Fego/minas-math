export const practiceProtocol = ["Touch", "Draw", "Numbers"];
export default function getLesson(lesson) { return { ...lesson, protocol: practiceProtocol }; }
