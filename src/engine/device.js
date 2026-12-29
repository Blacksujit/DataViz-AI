// Phones and tablets, from the browser's own description of itself.
export const isPhone = (agent) => /Android|iPhone|iPad|iPod|Mobile/i.test(agent ?? "");
