// Temporary stand-in for the AI assistant during the UI phase.
// It matches keywords; it does not understand the message like a real AI model.
// Future: POST /api/ai/chat (Express + Gemini) returns the same AssistantReply shape,
// so only askAssistant() needs to change.

import { allDoctors, departments } from "@/data/sample-data";
import type { AssistantReply } from "@/types";

export const suggestedQuestions = [
  "I get bad headaches a few times a week",
  "My child has had a fever since yesterday",
  "My lower back hurts when I sit",
  "I have an itchy rash on my arm",
];

const SELF_HARM =
  /\b(suicid\w*|kill(ing)? myself|end(ing)? my life|want to die|hurt(ing)? myself|self[- ]?harm\w*)\b/;

// Checked before anything else. It's better to be too careful here than to miss one.
const EMERGENCY: RegExp[] = [
  /\b(can'?t|cannot|can not|hard to|trouble|difficulty|struggling to)\s+breath\w*/,
  /\bshort(ness)? of breath\b/,
  /\b(shash|shas|nishash|nishas)\b.*\b(kosto|parchi na|parche na|parsi na)\b/,
  /\bchest\b.*\b(arm|jaw|sweat\w*|crushing|severe|pressure|tight\w*)\b/,
  /\b(arm|jaw|sweat\w*|crushing|severe|pressure|tight\w*)\b.*\bchest\b/,
  /\bheart attack\b|\bstroke\b/,
  /\b(face|mouth)\b.*\bdroop\w*|\bslurr\w*\b|\b(weak\w*|numb\w*|paraly\w*)\b.*\bone side\b/,
  /\bworst headache\b/,
  /\bunconscious\b|\bpassed out\b|\bfainted\b|\bnot waking\b|\bwon'?t wake\b/,
  /\bseizure\b|\bconvulsion\w*\b/,
  /\bbleeding\b.*\b(heavily|a lot|won'?t stop|not stopping)\b|\b(heavy|severe) bleeding\b/,
  /\b(cough\w*|vomit\w*|throwing) (up )?blood\b/,
  /\boverdos\w*\b|\bpoison\w*\b/,
];

const CHILD = /\b(child|children|baby|babies|infant|newborn|toddler|kid|kids|son|daughter|baccha|bacchar)\b/g;

type Topic = { slug: string; keywords: RegExp; text: string; watchFor: string };

const topics: Topic[] = [
  {
    slug: "cardiology",
    keywords: /\b(chest|heart|palpitations?|heartbeat|blood pressure|hypertension|buke? b[ae]tha)\b/g,
    text: "Based on what you've described, consulting a cardiologist is a good next step. Note when it happens, how long it lasts, and whether activity makes it worse.",
    watchFor:
      "chest pain lasts more than a few minutes, spreads to your arm or jaw, or comes with sweating or breathlessness",
  },
  {
    slug: "neurology",
    keywords:
      /\b(headaches?|migraines?|dizz\w*|vertigo|numb\w*|tingling|tremors?|memory|epilepsy|matha b[ae]tha)\b/g,
    text: "Symptoms like this are usually checked by a neurologist. Keep a short diary of when it happens, how long it lasts, and what you were doing before it started.",
    watchFor:
      "you get a sudden, very severe headache, weakness on one side, confusion, or trouble speaking or seeing",
  },
  {
    slug: "dermatology",
    keywords:
      /\b(rash\w*|itch\w*|skin|acne|pimples?|eczema|psoriasis|hair (loss|fall)|dandruff|nails?|moles?|chulkani)\b/g,
    text: "A dermatologist can look at this, and many skin problems can be checked online. Take clear photos in daylight and avoid new creams or soaps until you've been seen.",
    watchFor: "a rash comes with swelling of the face or throat, trouble breathing, or a high fever",
  },
  {
    slug: "orthopedics",
    keywords:
      /\b(back (pain|hurts?|ache)|lower back|knees?|joints?|shoulders?|neck|hips?|ankles?|wrists?|fractur\w*|sprain\w*|bones?|arthritis|komor)\b/g,
    text: "An orthopedic specialist can help with this. Rest the area, avoid heavy lifting, and note which movements make it worse.",
    watchFor:
      "you can't put weight on it, the area looks out of shape, or back pain comes with leg weakness or loss of bladder control",
  },
  {
    slug: "general-medicine",
    keywords:
      /\b(fevers?|cough\w*|cold|flu|sore throat|stomach|diarrh?o?ea|vomit\w*|nausea|tired\w*|fatigue|weak\w*|diabetes|sugar|thyroid|infection|weight|jor|kashi)\b/g,
    text: "A general medicine doctor is the right place to start. They can examine you, order tests if needed, and refer you to a specialist. Rest and drink plenty of water in the meantime.",
    watchFor: "you have a very high fever, confusion, a stiff neck, or can't keep fluids down",
  },
];

const pediatrics = {
  slug: "pediatrics",
  text: "For a child, a pediatrician is the best choice. Before the visit, note their temperature, how much they're drinking, and any medicine they've already had.",
  watchFor:
    "your child is hard to wake, has trouble breathing, has a seizure, or is under 3 months old with a fever",
};

function departmentReply(topic: { slug: string; text: string; watchFor: string }): AssistantReply {
  const department = departments.find((d) => d.slug === topic.slug);
  return {
    text: topic.text,
    watchFor: topic.watchFor,
    isEmergency: false,
    department: department && {
      name: department.name,
      slug: department.slug,
      icon: department.icon,
    },
    doctors: allDoctors
      .filter((doctor) => doctor.department.slug === topic.slug)
      .sort((a, b) => b.avgRating - a.avgRating)
      .slice(0, 2),
  };
}

export function getSampleReply(message: string): AssistantReply {
  const text = message.toLowerCase().replace(/[’‘]/g, "'");
  const count = (pattern: RegExp) => text.match(pattern)?.length ?? 0;

  if (SELF_HARM.test(text)) {
    return {
      isEmergency: true,
      text: "I'm really sorry you're feeling this way. You don't have to go through it alone. Please call 999 now or go to the nearest hospital, and stay with someone you trust until you get help.",
    };
  }
  if (EMERGENCY.some((pattern) => pattern.test(text))) {
    return {
      isEmergency: true,
      text: "What you describe could be an emergency. Don't wait for an appointment. Call 999 now or go to the nearest hospital, and don't drive yourself.",
    };
  }

  const best = topics
    .map((topic) => ({ topic, score: count(topic.keywords) }))
    .sort((a, b) => b.score - a.score)[0];

  if (count(CHILD) > 0) return departmentReply(pediatrics);
  if (best.score > 0) return departmentReply(best.topic);

  if (/\b(book|booking|appointment|slot)\b/.test(text)) {
    return {
      isEmergency: false,
      text: "To book, open a doctor's profile, choose a day and an open time, then pay online. If you're not sure which doctor you need, tell me your symptoms and I'll suggest a department.",
    };
  }
  if (/^\s*(hi|hello|hey|salam|assalamu? ?alaikum)\b/.test(text)) {
    return {
      isEmergency: false,
      text: "Hello! Tell me what you're feeling, where it is, and how long it's been going on. I'll suggest which department to see.",
    };
  }
  return {
    isEmergency: false,
    text: "I need a little more detail to suggest a department. Where do you feel it, when did it start, and how strong is it? If it's severe or getting worse quickly, call 999 or go to the nearest hospital.",
  };
}

/** Sends a message to the assistant. The short wait stands in for the real request. */
export async function askAssistant(message: string): Promise<AssistantReply> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  return getSampleReply(message);
}
