import type { Site } from "./types";

/** Tevanza Residence: a house in the palms with its own road, railway and station. Built from "Home in 3d". */
const film = "/templates-preview/3d/tevanza-residence";
const doors = [
  ["House 1 · Lounge", "The lounge", "Room by room"],
  ["Entrance", "The front door", "Walk it yourself"],
  ["Car", "The car", "Get in and drive"],
  ["Station board", "Tevanza station", "Wait for the train"],
  ["Estate@night", "After dark", "Every lamp on"],
];

export const tevanzaResidence: Site = {
  shell: ({ html }) => html,
  pages: [
    {
      path: "",
      title: "Home",
      html: `
<section class="tr" data-stage aria-label="Tevanza Residence">
  <video muted loop playsinline preload="metadata" poster="${film}.webp" aria-hidden="true" tabindex="-1">
    <source media="(max-width: 767px)" src="${film}-s.mp4" type="video/mp4"><source src="${film}.mp4" type="video/mp4">
  </video>
  <div class="tr-in">
    <div>
      <h1>Tevanza Residence</h1>
      <p class="tr-lead">Two homes on the ground floor, six rooms above, and a whole neighbourhood outside the gate. Walk through it, sit on the sofa, take the car out or catch the bus to the station.</p>
      <button type="button" class="tr-enter" data-door="Estate">Enter the 3D tour</button>
      <p class="tr-size">Loads about 40 MB. Wi-Fi is best on a phone.</p>
    </div>
    <ul class="tr-doors" aria-label="Start somewhere else">${doors.map(([door, name, note]) => `<li><button type="button" data-door="${door}">${name}<span>${note}</span></button></li>`).join("")}</ul>
  </div>
  <div class="tr-load" data-loading hidden>
    <h2 data-load-title>Opening the tour</h2>
    <div class="tr-bar" role="progressbar" aria-label="Loading the 3D tour" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i data-load-bar></i></div>
    <p data-load-note role="status"></p>
    <button type="button" data-retry>Try again</button><button type="button" data-cancel>Back to the film</button>
  </div>
</section>`,
    },
  ],
};
