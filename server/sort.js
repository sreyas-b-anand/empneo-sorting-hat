const XLSX = require("xlsx");

const houseNames = ["Gryffindor", "Hufflepuff", "Ravenclaw", "Slytherin"];

/**
 * Sort a student into a house based on track constraints.
 * @param {string} studentName - The name of the student to sort.
 * @param {string} trackName - The track the student belongs to.
 * @param {string} filePath - Path to the Excel file.
 * @returns {object|null} - The sorted student info or null if not found.
 */
function sortStudent(studentName, trackName, filePath = "./data/book1.xlsx") {
  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const students = XLSX.utils.sheet_to_json(sheet);

  // Filter by track
  const studentsInTrack = students.filter((s) => s.Track === trackName);

  const alreadySorted = studentsInTrack.filter((s) => s.Sorted === "TRUE");

  // Count house allocations
  const houseCount = {};
  for (const house of houseNames) houseCount[house] = 0;
  for (const s of alreadySorted) {
    houseCount[s.House]++;
  }

  // Determine capacity
  const currentTotal = alreadySorted.length;
  const eligibleHouses = [];
  for (const house of houseNames) {
    const limit = currentTotal >= 24 ? 7 : 6;
    if (houseCount[house] < limit) eligibleHouses.push(house);
  }

  // Pick a house randomly
  const assignedHouse =
    eligibleHouses[Math.floor(Math.random() * eligibleHouses.length)];

  // Update the target student
  const studentIndex = students.findIndex(
    (s) => s.Name === studentName && s.Track === trackName
  );
  if (studentIndex === -1) return null;

  students[studentIndex].House = assignedHouse;
  students[studentIndex].Sorted = "TRUE";

  // Write back to Excel
  const newSheet = XLSX.utils.json_to_sheet(students);
  workbook.Sheets[workbook.SheetNames[0]] = newSheet;
  try {
    XLSX.writeFile(workbook, filePath);
  } catch (err) {
    console.error("Failed to write to Excel:", err.message);
  }

  return {
    name: studentName,
    track: trackName,
    house: assignedHouse,
  };
}

module.exports = {
  sortStudent,
};
