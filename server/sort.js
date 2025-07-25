const supabase = require("./supabase");

const houseNames = ["Gryffindor", "Hufflepuff", "Ravenclaw", "Slytherin"];

/**

Sort a student into a house based on track constraints.

@param {string} studentName - Name of the student.

@param {string} trackName - Name of the track.

@returns {object|null}
*/
async function sortStudent(studentName, trackName) {
  // Get all students in the track
  const { data: studentsInTrack, error: fetchError } = await supabase
    .from("students")
    .select("")
    .eq("track", trackName);

    //console.log(studentsInTrack);
  if (fetchError) {
    console.log("Error fetching students:", fetchError.message);
    return null;
  }

  const alreadySorted = studentsInTrack.filter((s) => s.is_sorted);

  // Count current house assignments
  const houseCount = {};
  for (const house of houseNames) houseCount[house] = 0;
  for (const s of alreadySorted) {
    if (s.house && houseCount.hasOwnProperty(s.house)) {
      houseCount[s.house]++;
    }
  }

  // Determine house capacity
  const currentTotal = alreadySorted.length;
  const eligibleHouses = [];
  for (const house of houseNames) {
    const limit = currentTotal >= 24 ? 7 : 6;
    if (houseCount[house] < limit) eligibleHouses.push(house);
  }

  if (eligibleHouses.length === 0) {
    console.error("No houses available for assignment.");
    return null;
  }

  const assignedHouse =
    eligibleHouses[Math.floor(Math.random() * eligibleHouses.length)];

  // Update the student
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

module.exports = { sortStudent };
