// LS-485: where the library's airframes have their doors and cabin windows beside the real aircraft's. A detailed model's panes are geometry, and the
// library's do not stand where the photographs put them on the kit's body (tools/fleet/trace/flank.mjs): the 787's 0.4 m higher and up to 0.8 m further
// forward, the 777's doors a third of a metre further aft. A livery drawn for the detailed model (sibling.mjs's body-bare.png) is therefore the crowd's
// drawing laid along these, so that titles, doors and lines keep their places by the windows. Measured on the templates' own panes in the page (the middle
// of each door's window and each run's first and last) against the photographs' of ANA's, KLM's and Lufthansa's 787-9, United's and British Airways'
// 787-8, British Airways' 787-10, KLM's 777-200ER, Qatar's 777-300ER and Air France's A350-900.
const PLACES = {
  // `rows`: how many of the 256 rows from belly to crown the panes stand above the photographs'; `at`: [real station, the library's]
  'b787-9': { rows: 11, at: [[0, 0], [3, 2.8], [7.21, 6.73], [8.96, 8.27], [13.94, 13.21], [15.17, 14.52], [17.65, 16.99], [19.54, 18.99], [20.71, 20.07], [34.07, 33.66], [36.6, 36.22], [37.74, 37.27], [45.54, 45.29], [46.8, 46.5], [48.66, 48.36], [50.58, 50.33], [54, 54], [62, 62]] },
  'b787-8': { rows: 11, at: [[0, 0], [3, 2.8], [7.23, 6.7], [8.93, 8.23], [13.86, 13.15], [16.4, 15.66], [17.56, 16.73], [31.58, 30.86], [33.49, 32.8], [34.63, 34.11], [39.43, 39.02], [40.69, 40.22], [44.49, 44.31], [48, 48], [55.904, 55.904]] },
  'b787-10': { rows: 11, at: [[0, 0], [3, 2.8], [7.22, 6.73], [8.87, 8.27], [13.83, 13.2], [15.07, 14.43], [20.62, 19.98], [22.54, 21.99], [37.08, 36.63], [39.58, 39.2], [40.68, 40.27], [48.52, 48.28], [49.74, 49.49], [54.13, 53.81], [56.07, 55.81], [59.5, 59.5], [67.486, 67.486]] },
  'b777-200er': { rows: 4.3, at: [[0, 0], [3, 3], [7.07, 7.41], [17.36, 17.81], [36.62, 36.99], [49.86, 49.93], [54, 54], [62.945, 62.945]] },
  'b777-300er': { rows: 4.3, at: [[0, 0], [3, 3], [7.07, 7.4], [17.39, 17.8], [33.27, 33.16], [46.78, 47.14], [60, 60.08], [64, 64], [73.08, 73.08]] },
  'a350-900': { rows: 1, at: [[0, 0], [65.26, 65.26]] },
  // (LS-486, on Solaseed Air's JA811X and JA807X: its first window stands 0.3 m further forward than the library's, its exits 0.2 m further apart)
  'b737-800': { rows: 0.5, at: [[0, 0], [3, 3], [5.15, 5.21], [6.732, 7.04], [13.128, 13.13], [14.244, 14.15], [15.298, 15.17], [16.806, 16.85], [17.761, 17.59], [18.363, 18.22], [29.456, 28.89], [29.963, 29.4], [31.571, 31.506], [32.289, 32.224], [34, 34], [39.47, 39.47]] },
  // (AIRDO's JA11AN: the library's 737-700 has 34 windows in one even row but for the gap ahead of the wing, the real ones stand closer round the exits; and
  // StarFlyer's JA28MC on the library's A320neo, within 9 cm of it from end to end, which its A320 is drawn on too)
  'b737-700': { rows: 0.3, at: [[0, 0], [3, 3], [5.13, 5.09], [6.71, 6.84], [11.26, 11.28], [12.27, 12.27], [14.2, 14.25], [14.73, 14.65], [15.33, 15.07], [15.92, 15.56], [24.09, 23.46], [24.8, 24.17], [25.73, 26], [26.45, 26.72], [28.5, 28.5], [33.628, 33.628]] },
  ...Object.fromEntries(['a320neo', 'a320ceo'].map(kit => [kit, { rows: 0, at: [[0, 0], [3, 3], [5.037, 5.1], [6.16, 6.19], [13.62, 13.64], [14.415, 14.45], [15.258, 15.3], [15.866, 15.836], [27.54, 27.62], [29.54, 29.62], [32, 32.04], [35, 35], [37.57, 37.57]] }])),
  // (LS-464, by the template: JetBlue's A321 and A321neo beside Philippine Airlines' RP-C9914, RP-C9928, RP-C9934 and RP-C9935, up to 9 cm further aft behind the wing. The other airlines drawn on them keep the kit's places)
  'a321-jetblue': { rows: 0, at: [[0, 0], [3, 3], [5.03, 5.06], [6.16, 6.19], [12.555, 12.58], [14.683, 14.72], [17.885, 17.9], [18.68, 18.72], [19.523, 19.57], [20.128, 20.14], [23.85, 23.91], [25.975, 26.04], [34.485, 34.57], [36.47, 36.53], [39, 39], [44.51, 44.51]] }
};
/** the types whose templates have their windows in the paint, lit at night through a picture of them (the library's A330s and its 737 MAX 8), rather than as panes: a pair drawn
 * whole has its own windows there and lights them itself, where the airline's aircraft have them (reverse.mjs, "lights") */
export const PAINTED_WINDOWS = new Set(['a330-200', 'a330-300', 'b737-8']);
/** on a kit type's template: `s` and `v`, the real station and row a library station and row show; `lib`, the library's station of a real one */
export function onLibrary(kit) {
  const P = PLACES[kit]; if (!P) return null;
  const line = (a, b) => x => { let i = 1; while (i < P.at.length - 1 && P.at[i][a] < x) i++; const p = P.at[i - 1], q = P.at[i]; return p[b] + (q[b] - p[b]) * (x - p[a]) / (q[a] - p[a]); };
  return { s: line(1, 0), lib: line(0, 1), v: v => Math.max(0, v - P.rows) };
}
