// seed.js
// Two exports:
//   seedDatabase()      — first-time setup, skips existing docs
//   reseedBroadcasts()  — force-overwrites g3 and g4 to fix their types.
//                         Run this once if you seeded before Step 6 changes.

import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const DEFAULT_GROUPS = [
  {
    id:          "g1",
    name:        "General Campus Chat",
    icon:        "🏛️",
    color:       "#1340a8",
    type:        "chat",
    description: "Open to all members. Introduce yourself!",
  },
  {
    id:          "g2",
    name:        "Events & Activities",
    icon:        "🎉",
    color:       "#db2777",
    type:        "chat",
    description: "Discuss campus events, clubs, and activities.",
  },
  {
    id:          "g3",
    name:        "Emergency Alerts",
    icon:        "🚨",
    color:       "#dc2626",
    type:        "alert",
    description: "Critical and emergency notices from administration.",
  },
  {
    id:          "g4",
    name:        "Announcements",
    icon:        "📢",
    color:       "#7c3aed",
    type:        "announcement",
    description: "Official announcements from administration.",
  },
];

// First-time seed — skips docs that already exist
export async function seedDatabase() {
  const results = { created: [], skipped: [] };
  for (const group of DEFAULT_GROUPS) {
    const ref  = doc(db, "groups", group.id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      results.skipped.push(group.name);
      console.log(`⏭️  Skipped "${group.name}" — already exists.`);
    } else {
      const { id, ...data } = group;
      await setDoc(ref, { ...data, createdAt: new Date().toISOString() });
      results.created.push(group.name);
      console.log(`✅  Created "${group.name}"`);
    }
  }
  console.log(`Seed complete. Created: ${results.created.length}, Skipped: ${results.skipped.length}`);
  return results;
}

// Force-overwrites g3 and g4 to fix types from the old "broadcast" value.
// Run this once from the admin panel if your broadcast channels aren't showing.
export async function reseedBroadcasts() {
  const broadcastGroups = DEFAULT_GROUPS.filter(g => g.id === "g3" || g.id === "g4");
  const results = [];
  for (const group of broadcastGroups) {
    const { id, ...data } = group;
    await setDoc(doc(db, "groups", id), { ...data, createdAt: new Date().toISOString() });
    results.push(group.name);
    console.log(`🔄 Fixed "${group.name}" → type: ${group.type}`);
  }
  return results;
}
