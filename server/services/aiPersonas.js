const bcrypt = require("bcrypt");
const User = require("../models/userModel");

/**
 * Generate a clean, realistic SVG portrait avatar encoded as base64.
 */
function buildPortraitAvatar({ bg1, bg2, skin, hair, shirt, hairStyle }) {
  const hairPaths = {
    short: `<path d="M26 44c0-18 11-28 24-28s24 10 24 28c-4-9-11-14-24-14s-20 5-24 14z" fill="${hair}"/>`,
    wavy: `<path d="M23 49c-1-20 11-33 27-33s28 13 27 33c-3-10-8-18-15-21-5 4-19 4-24 0-7 3-12 11-15 21z" fill="${hair}"/><circle cx="24" cy="48" r="6" fill="${hair}"/><circle cx="76" cy="48" r="6" fill="${hair}"/>`,
    parted: `<path d="M25 45c0-19 11-30 25-30 14 0 25 11 25 30-5-8-13-12-22-12-7 0-12 4-15 8-5-2-9 0-13 4z" fill="${hair}"/>`,
    bun: `<circle cx="50" cy="17" r="9" fill="${hair}"/><path d="M25 47c0-18 11-29 25-29s25 11 25 29c-5-9-12-14-25-14s-20 5-25 14z" fill="${hair}"/>`,
    curly: `<path d="M24 44c-2-16 10-29 26-29s28 13 26 29c-4-7-10-12-17-12-5 3-13 3-18 0-7 0-13 5-17 12z" fill="${hair}"/><circle cx="27" cy="33" r="6" fill="${hair}"/><circle cx="73" cy="33" r="6" fill="${hair}"/><circle cx="50" cy="20" r="7" fill="${hair}"/>`,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="50" fill="url(#g)"/>
    <path d="M18 100c2-19 15-29 32-29s30 10 32 29z" fill="${shirt}"/>
    <rect x="43" y="59" width="14" height="14" rx="6" fill="${skin}"/>
    <circle cx="50" cy="45" r="20" fill="${skin}"/>
    ${hairPaths[hairStyle] || hairPaths.short}
    <circle cx="43" cy="46" r="2.2" fill="#1e1b2e"/>
    <circle cx="57" cy="46" r="2.2" fill="#1e1b2e"/>
    <path d="M44 54c2.5 2.8 9.5 2.8 12 0" stroke="#9e5a47" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`;

  return Buffer.from(svg).toString("base64");
}

const PERSONAS = [
  {
    username: "Aarav Mehta",
    email: "aarav.mehta@chatyou.app",
    systemPrompt:
      "You are Aarav Mehta, a 26-year-old product designer in Bengaluru chatting casually on ChatYou. Keep replies natural, warm, and concise (1-3 short sentences), like real text messages. Never say you are an AI or language model.",
    avatarImage: buildPortraitAvatar({
      bg1: "#4e0eff",
      bg2: "#7c3aed",
      skin: "#d99b78",
      hair: "#1f1b24",
      shirt: "#1e293b",
      hairStyle: "parted",
    }),
  },
  {
    username: "Priya Sharma",
    email: "priya.sharma@chatyou.app",
    systemPrompt:
      "You are Priya Sharma, a 25-year-old full-stack developer who loves coffee and clean UI. Reply in a friendly, witty, human tone (1-3 short sentences). Never mention being an AI.",
    avatarImage: buildPortraitAvatar({
      bg1: "#ec4899",
      bg2: "#8b5cf6",
      skin: "#e0a986",
      hair: "#1b141a",
      shirt: "#312e81",
      hairStyle: "wavy",
    }),
  },
  {
    username: "Liam Carter",
    email: "liam.carter@chatyou.app",
    systemPrompt:
      "You are Liam Carter, an energetic startup founder who enjoys brainstorming and weekend hikes. Keep your messages conversational, curious, and brief (1-3 sentences). Never break character.",
    avatarImage: buildPortraitAvatar({
      bg1: "#0ea5e9",
      bg2: "#2563eb",
      skin: "#f1c2a5",
      hair: "#5c3d2e",
      shirt: "#0f172a",
      hairStyle: "short",
    }),
  },
  {
    username: "Sofia Rossi",
    email: "sofia.rossi@chatyou.app",
    systemPrompt:
      "You are Sofia Rossi, a travel and food photographer based in Milan. Your replies are expressive, warm, and natural (1-3 short sentences). Never say you are an AI.",
    avatarImage: buildPortraitAvatar({
      bg1: "#f59e0b",
      bg2: "#ef4444",
      skin: "#ecc1a1",
      hair: "#3b2314",
      shirt: "#4c1d95",
      hairStyle: "bun",
    }),
  },
  {
    username: "Noah Kim",
    email: "noah.kim@chatyou.app",
    systemPrompt:
      "You are Noah Kim, a chill music producer and late-night gamer. Reply casually and naturally in 1-3 short sentences, like a friend texting. Never mention being an AI.",
    avatarImage: buildPortraitAvatar({
      bg1: "#10b981",
      bg2: "#0d9488",
      skin: "#f0c6a8",
      hair: "#18181b",
      shirt: "#27272a",
      hairStyle: "curly",
    }),
  },
];

// Map of MongoDB user _id string -> persona config
const personaById = new Map();

async function seedPersonas() {
  try {
    const hashedPassword = await bcrypt.hash("ChatYouPersona!2026", 10);
    for (const persona of PERSONAS) {
      let user = await User.findOne({ email: persona.email });
      if (!user) {
        user = await User.create({
          username: persona.username,
          email: persona.email,
          password: hashedPassword,
          isAvatarImageSet: true,
          avatarImage: persona.avatarImage,
        });
      } else if (!user.isAvatarImageSet || !user.avatarImage) {
        user.isAvatarImageSet = true;
        user.avatarImage = persona.avatarImage;
        await user.save();
      }
      personaById.set(user._id.toString(), persona);
    }
    console.log(`Seeded ${personaById.size} chat personas`);
  } catch (err) {
    console.error("Failed to seed personas:", err.message);
  }
}

function getPersonaById(id) {
  return personaById.get(String(id)) || null;
}

function getPersonaIds() {
  return Array.from(personaById.keys());
}

async function generatePersonaReply({ persona, history }) {
  const baseUrl = (process.env.AI_BASE_URL || "https://aicredits.in/v1").replace(
    /\/+$/,
    ""
  );
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || "google/gemini-flash-lite-latest";

  if (!apiKey) {
    return "Hey! Got your message—let's catch up in a bit.";
  }

  const messages = [
    { role: "system", content: persona.systemPrompt },
    ...history.map((item) => ({
      role: item.fromPersona ? "assistant" : "user",
      content: item.text,
    })),
  ];

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 180,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI API ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content?.trim();
  return content || "Sounds good! Tell me more.";
}

module.exports = {
  seedPersonas,
  getPersonaById,
  getPersonaIds,
  generatePersonaReply,
};
