/* =====================================================================
   MATRIX REASONING: ITEMS
   "List 1" from Matzen et al. (2010), in the order they are shown.
   pattern = the matrix picture; options = the start of the 8 answer
   pictures' names (..._01.png to ..._08.png); answer = the correct
   option (1 to 8); type = how many relations the item uses
   (1, 2 or 3) or "logic" (logic-based items).
   ===================================================================== */

const MATRIX_ITEMS = [
  { item: "MAT-01", pattern: "one/B1_1.png", options: "one/B1_1_Answers", type: "1-relation", answer: 3 },
  { item: "MAT-02", pattern: "one/C2_1.png", options: "one/C2_1_Answers", type: "1-relation", answer: 5 },
  { item: "MAT-03", pattern: "one/D3_1.png", options: "one/D3_1_Answers", type: "1-relation", answer: 7 },
  { item: "MAT-04", pattern: "one/E4_1.png", options: "one/E4_1_Answers", type: "1-relation", answer: 8 },
  { item: "MAT-05", pattern: "two/A1B2.png", options: "two/A1B2_Answers", type: "2-relation", answer: 5 },
  { item: "MAT-06", pattern: "two/A2C3.png", options: "two/A2C3_Answers", type: "2-relation", answer: 7 },
  { item: "MAT-07", pattern: "two/A3D4.png", options: "two/A3D4_Answers", type: "2-relation", answer: 2 },
  { item: "MAT-08", pattern: "two/A4E5.png", options: "two/A4E5_Answers", type: "2-relation", answer: 8 },
  { item: "MAT-09", pattern: "two/B5C1.png", options: "two/B5C1_Answers", type: "2-relation", answer: 5 },
  { item: "MAT-10", pattern: "two/B1D2.png", options: "two/B1D2_Answers", type: "2-relation", answer: 4 },
  { item: "MAT-11", pattern: "two/B2E3.png", options: "two/B2E3_Answers", type: "2-relation", answer: 8 },
  { item: "MAT-12", pattern: "two/C3D4.png", options: "two/C3D4_Answers", type: "2-relation", answer: 2 },
  { item: "MAT-13", pattern: "two/C4E5.png", options: "two/C4E5_Answers", type: "2-relation", answer: 7 },
  { item: "MAT-14", pattern: "two/D5E1.png", options: "two/D5E1_Answers", type: "2-relation", answer: 5 },
  { item: "MAT-15", pattern: "logic/X_1.png", options: "logic/X_1_Answers", type: "logic", answer: 5 },
  { item: "MAT-16", pattern: "logic/Y_1.png", options: "logic/Y_1_Answers", type: "logic", answer: 6 },
  { item: "MAT-17", pattern: "logic/Z_1.png", options: "logic/Z_1_Answers", type: "logic", answer: 7 },
  { item: "MAT-18", pattern: "three/A3B1C2_1.png", options: "three/A3B1C2_1_Answers", type: "3-relation", answer: 4 },
  { item: "MAT-19", pattern: "three/A2B4E1.png", options: "three/A2B4E1_Answers", type: "3-relation", answer: 3 },
  { item: "MAT-20", pattern: "three/B1C5E2.png", options: "three/B1C5E2_Answers", type: "3-relation", answer: 6 },
  { item: "MAT-21", pattern: "three/A1D3E2.png", options: "three/A1D3E2_Answers", type: "3-relation", answer: 1 },
  { item: "MAT-22", pattern: "three/B2C1E4.png", options: "three/B2C1E4_Answers", type: "3-relation", answer: 6 },
  { item: "MAT-23", pattern: "three/A3B4C1.png", options: "three/A3B4C1_Answers", type: "3-relation", answer: 6 },
  { item: "MAT-24", pattern: "three/A3B2C5.png", options: "three/A3B2C5_Answers", type: "3-relation", answer: 2 },
  { item: "MAT-25", pattern: "three/A4B1D3.png", options: "three/A4B1D3_Answers", type: "3-relation", answer: 1 },
  { item: "MAT-26", pattern: "three/A4B2E5.png", options: "three/A4B2E5_Answers", type: "3-relation", answer: 6 },
  { item: "MAT-27", pattern: "three/B5C3D1.png", options: "three/B5C3D1_Answers", type: "3-relation", answer: 4 },
  { item: "MAT-28", pattern: "three/B5C2D4.png", options: "three/B5C2D4_Answers", type: "3-relation", answer: 7 },
  { item: "MAT-29", pattern: "three/A2B3E4.png", options: "three/A2B3E4_Answers", type: "3-relation", answer: 2 },
  { item: "MAT-30", pattern: "three/C3D5E1.png", options: "three/C3D5E1_Answers", type: "3-relation", answer: 3 },
  { item: "MAT-31", pattern: "three/B2C4E3.png", options: "three/B2C4E3_Answers", type: "3-relation", answer: 1 },
  { item: "MAT-32", pattern: "three/A2D4E5.png", options: "three/A2D4E5_Answers", type: "3-relation", answer: 3 },
  { item: "MAT-33", pattern: "three/A3B4C5_1.png", options: "three/A3B4C5_1_Answers", type: "3-relation", answer: 1 },
  { item: "MAT-34", pattern: "three/A3B5D4_1.png", options: "three/A3B5D4_1_Answers", type: "3-relation", answer: 7 },
  { item: "MAT-35", pattern: "three/A4B3E5_1.png", options: "three/A4B3E5_1_Answers", type: "3-relation", answer: 4 },
  { item: "MAT-36", pattern: "three/A4C5D3_1.png", options: "three/A4C5D3_1_Answers", type: "3-relation", answer: 1 },
  { item: "MAT-37", pattern: "three/A3C4E5_1.png", options: "three/A3C4E5_1_Answers", type: "3-relation", answer: 3 },
  { item: "MAT-38", pattern: "three/A3D5E4_1.png", options: "three/A3D5E4_1_Answers", type: "3-relation", answer: 4 },
  { item: "MAT-39", pattern: "three/B3C4D5_1.png", options: "three/B3C4D5_1_Answers", type: "3-relation", answer: 5 },
  { item: "MAT-40", pattern: "three/B3C5E4_1.png", options: "three/B3C5E4_1_Answers", type: "3-relation", answer: 7 },
  { item: "MAT-41", pattern: "three/B4D3E5_1.png", options: "three/B4D3E5_1_Answers", type: "3-relation", answer: 8 },
  { item: "MAT-42", pattern: "three/C4D5E3_1.png", options: "three/C4D5E3_1_Answers", type: "3-relation", answer: 6 },
];
