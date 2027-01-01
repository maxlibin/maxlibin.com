const choices =
  "📝 🚀 💻 🛠️ 🤖 📚 📰 🎨 🎮 🌡️ 🥵 💧 🌙 ☕ 🇸🇬 💡 👋 😊 🧐 🐦".split(" ")

export const emojiPrompt = `Choose one emoji that matches the topic or mood from: ${choices.join(" ")}. Put it in the emoji field, not the text.`

export const badge = (value: unknown): string =>
  typeof value === "string" && choices.includes(value) ? value : "💡"
