const supabase = require("./supabase");

// Houses + global distribution (one lucky house gets 32, others 31)
const houseNames = ["Gryffindor", "Hufflepuff", "Ravenclaw", "Slytherin"];
const houseLimits = {};
const lucky = houseNames[Math.floor(Math.random() * houseNames.length)];
for (const h of houseNames) houseLimits[h] = h === lucky ? 32 : 31;

// Utility to pick random element
function sample(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Sort a student into a house based on per-track and global constraints.
 * @param {string} studentName
 * @param {string} trackName
 * @returns {object|null}
 */
async function sortStudent(studentName, trackName) {
  // 1. Fetch students in the same track
  const { data: studentsInTrack, error: fetchError } = await supabase
    .from("students")
    .select("*")
    .eq("track", trackName);

  if (fetchError) {
    console.log("Error fetching students in track:", fetchError.message);
    return null;
  }

  const alreadySortedInTrack = studentsInTrack.filter((s) => s.is_sorted);

  // Track-level house count
  const trackHouseCount = {};
  for (const house of houseNames) trackHouseCount[house] = 0;
  for (const s of alreadySortedInTrack) {
    if (s.house && trackHouseCount.hasOwnProperty(s.house)) {
      trackHouseCount[s.house]++;
    }
  }

  // 2. Fetch all students for global house counts
  const { data: allStudents, error: allFetchError } = await supabase
    .from("students")
    .select("house");

  if (allFetchError) {
    console.log("Error fetching all students:", allFetchError.message);
    return null;
  }

  const globalHouseCount = {};
  for (const house of houseNames) globalHouseCount[house] = 0;
  for (const s of allStudents) {
    if (s.house && globalHouseCount.hasOwnProperty(s.house)) {
      globalHouseCount[s.house]++;
    }
  }

  console.log("house limits:", houseLimits);

  // 3. Determine track-level eligible houses
  let trackEligible = [];
  if (alreadySortedInTrack.length < 24) {
    // Normal case: each house max 6
    trackEligible = houseNames.filter((h) => trackHouseCount[h] < 6);
  } else if (alreadySortedInTrack.length === 24) {
    // Last slot: only houses that currently have exactly 6 can take the 7th
    trackEligible = houseNames.filter((h) => trackHouseCount[h] === 6);
  } else {
    // Shouldn't happen theoretically; fallback to any house with <7
    trackEligible = houseNames.filter((h) => trackHouseCount[h] < 7);
  }

  // 4. Determine global eligible houses
  const globalEligible = houseNames.filter(
    (h) => globalHouseCount[h] < houseLimits[h]
  );

  // 5. Intersection
  let eligibleHouses = trackEligible.filter((h) => globalEligible.includes(h));

  // Fallback logic if intersection is empty
  if (eligibleHouses.length === 0) {
    // Prefer track eligible but pick the one most under global usage
    if (trackEligible.length > 0 && globalEligible.length > 0) {
      // Among trackEligible, choose the one with the smallest global usage ratio
      eligibleHouses = [...trackEligible].sort((a, b) => {
        const ratioA = globalHouseCount[a] / houseLimits[a];
        const ratioB = globalHouseCount[b] / houseLimits[b];
        return ratioA - ratioB;
      });
      eligibleHouses = [eligibleHouses[0]]; // best candidate
    } else if (globalEligible.length > 0) {
      // No track constraint match, relax to global
      eligibleHouses = [...globalEligible];
    } else if (trackEligible.length > 0) {
      // No global capacity left, but track allows (force it)
      eligibleHouses = [...trackEligible];
    } else {
      // Total fallback: choose house with lowest global usage ratio
      eligibleHouses = houseNames
        .slice()
        .sort((a, b) => {
          const ratioA = globalHouseCount[a] / houseLimits[a];
          const ratioB = globalHouseCount[b] / houseLimits[b];
          return ratioA - ratioB;
        })
        .slice(0, 1);
    }
  }

  if (eligibleHouses.length === 0) {
    console.error("No houses available for assignment after fallback.");
    return null;
  }

  const assignedHouse = sample(eligibleHouses);
  console.log("Assigned House:", assignedHouse);

  // 6. Update student in Supabase
  const { data: updateResult, error: updateError } = await supabase
    .from("students")
    .update({ house: assignedHouse, is_sorted: true })
    .eq("name", studentName)
    .eq("track", trackName)
    .select();

  if (updateError) {
    console.error("Error updating student:", updateError.message);
    return null;
  }

  if (!updateResult || updateResult.length === 0) {
    console.error("Student not found or update failed.");
    return null;
  }
  console.log("track house count:", trackHouseCount);
  console.log("global house count:", globalHouseCount);
  return {
    name: studentName,
    track: trackName,
    house: assignedHouse,
  };
}

module.exports = { sortStudent };
