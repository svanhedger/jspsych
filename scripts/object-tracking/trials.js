/* =====================================================================
   MULTIPLE OBJECT TRACKING: VIDEOS AND ANSWERS
   Each video shows 8 dots; the targets flash green, then all dots move
   for about 30 s. The response picture is the last frame, with each dot
   numbered 1 to 8. "targets" are the correct numbers.
   ===================================================================== */

const MOT_PRACTICE = [
  { video: "practice/P04.mp4", picture: "practice/P05.jpg", targets: [2, 8], guided: true },
  { video: "practice/P07.mp4", picture: "practice/P08.jpg", targets: [4, 7] },
  { video: "practice/P09.mp4", picture: "practice/P10.jpg", targets: [2, 3] },
];

const MOT_TWO_TARGETS = [
  { video: "videos/MOT_02_01.mp4", picture: "response/MOT_02_01.jpg", targets: [2, 8] },
  { video: "videos/MOT_02_02.mp4", picture: "response/MOT_02_02.jpg", targets: [1, 8] },
  { video: "videos/MOT_02_03.mp4", picture: "response/MOT_02_03.jpg", targets: [4, 8] },
  { video: "videos/MOT_02_04.mp4", picture: "response/MOT_02_04.jpg", targets: [7, 8] },
  { video: "videos/MOT_02_05.mp4", picture: "response/MOT_02_05.jpg", targets: [6, 7] },
  { video: "videos/MOT_02_06.mp4", picture: "response/MOT_02_06.jpg", targets: [2, 5] },
  { video: "videos/MOT_02_08.mp4", picture: "response/MOT_02_08.jpg", targets: [4, 7] },
  { video: "videos/MOT_02_09.mp4", picture: "response/MOT_02_09.jpg", targets: [6, 7] },
  { video: "videos/MOT_02_10.mp4", picture: "response/MOT_02_10.jpg", targets: [1, 4] },
  { video: "videos/MOT_02_11.mp4", picture: "response/MOT_02_11.jpg", targets: [7, 8] },
];

const MOT_THREE_TARGETS = [
  { video: "videos/MOT_03_01.mp4", picture: "response/MOT_03_01.jpg", targets: [1, 5, 7] },
  { video: "videos/MOT_03_02.mp4", picture: "response/MOT_03_02.jpg", targets: [2, 5, 6] },
  { video: "videos/MOT_03_03.mp4", picture: "response/MOT_03_03.jpg", targets: [1, 2, 7] },
  { video: "videos/MOT_03_05.mp4", picture: "response/MOT_03_05.jpg", targets: [2, 5, 6] },
  { video: "videos/MOT_03_06.mp4", picture: "response/MOT_03_06.jpg", targets: [2, 4, 7] },
  { video: "videos/MOT_03_07.mp4", picture: "response/MOT_03_07.jpg", targets: [2, 5, 8] },
  { video: "videos/MOT_03_08.mp4", picture: "response/MOT_03_08.jpg", targets: [2, 4, 7] },
  { video: "videos/MOT_03_09.mp4", picture: "response/MOT_03_09.jpg", targets: [5, 6, 8] },
  { video: "videos/MOT_03_10.mp4", picture: "response/MOT_03_10.jpg", targets: [1, 3, 7] },
  { video: "videos/MOT_03_11.mp4", picture: "response/MOT_03_11.jpg", targets: [2, 4, 8] },
];
