const supabase = require('./supabase')
// At the top

const houseNames = ["Gryffindor", "Hufflepuff", "Ravenclaw", "Slytherin"];
const houseLimits = {};
const lucky = houseNames[Math.floor(Math.random() * 4)];
for (const h of houseNames) houseLimits[h] = h === lucky ? 32 : 31;

async function sortStudent(studentName, trackName) {
  // 1. Fetch students in the same track
  const { data: studentsInTrack, error: fetchError } = await supabase
    .from("students")
    .select("*")
    .eq("track", trackName);

  if (fetchError) {
    console.log("Error fetching students:", fetchError.message);
    return null;
  }

  const alreadySortedInTrack = studentsInTrack.filter((s) => s.is_sorted);

  // 2. Track-level house count
  const trackHouseCount = {};
  for (const house of houseNames) trackHouseCount[house] = 0;
  for (const s of alreadySortedInTrack) {
    if (s.house && trackHouseCount.hasOwnProperty(s.house)) {
      trackHouseCount[s.house]++;
    }
  }

  // 3. Fetch all students to calculate global house count
  const { data: allStudents, error: allFetchError } = await supabase
    .from("students")
    .select("house");

  if (allFetchError) {
    console.log("Error fetching global students:", allFetchError.message);
    return null;
  }

  const globalHouseCount = {};
  for (const house of houseNames) globalHouseCount[house] = 0;
  for (const s of allStudents) {
    if (s.house && globalHouseCount.hasOwnProperty(s.house)) {
      globalHouseCount[s.house]++;
    }
  }

  // 4. Combine constraints
  const eligibleHouses = [];
  for (const house of houseNames) {
    const trackLimit = alreadySortedInTrack.length >= 24 ? 7 : 6;
    const withinTrack = trackHouseCount[house] < trackLimit;
    const withinGlobal = globalHouseCount[house] < houseLimits[house];

    if (withinTrack && withinGlobal) {
      eligibleHouses.push(house);
    }
  }

  if (eligibleHouses.length === 0) {
    console.error("No houses available for assignment.");
    return null;
  }

  // 5. Assign randomly from eligible
  const assignedHouse =
    eligibleHouses[Math.floor(Math.random() * eligibleHouses.length)];

  // 6. Update in Supabase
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

  return {
    name: studentName,
    track: trackName,
    house: assignedHouse,
  };
}
module.exports = {sortStudent}