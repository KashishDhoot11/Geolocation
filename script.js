"use strict";

// class Workout {
//   date = new Date();
//   id = (Date.now() + "").slice(-10);
//   clicks = 0;

//   constructor(coords, distance, duration) {
//     // this.date = ...
//     // this.id = ...
//     this.coords = coords; // [lat, lng]
//     this.distance = distance; // in km
//     this.duration = duration; // in min
//   }

//   setDescription() {
//     // prettier-ignore
//     const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

//     this.description = `${this.type[0].toUpperCase()}${this.type.slice(1)} on ${
//       months[this.date.getMonth()]
//     } ${this.date.getDate()}`;
//   }
// }

// class Running extends Workout {
//   type = "running";

//   constructor(coords, distance, duration, cadence) {
//     super(coords, distance, duration);
//     this.cadence = cadence;
//     this.calcPace();
//     this.setDescription();
//   }

//   calcPace() {
//     // min/km
//     this.pace = this.duration / this.distance;
//     return this.pace;
//   }
// }

// class Cycling extends Workout {
//   type = "cycling";

//   constructor(coords, distance, duration, elevationGain) {
//     super(coords, distance, duration);
//     this.elevationGain = elevationGain;
//     // this.type = 'cycling';
//     this.calcSpeed();
//     this._setDescription();
//   }

//   calcSpeed() {
//     // km/h
//     this.speed = this.distance / (this.duration / 60);
//     return this.speed;
//   }
// }

const form = document.querySelector(".form");
const containerWorkouts = document.querySelector(".workouts");
const inputType = document.querySelector(".form__input--type");
const inputDistance = document.querySelector(".form__input--distance");
const inputDuration = document.querySelector(".form__input--duration");
const inputCadence = document.querySelector(".form__input--cadence");
const inputElevation = document.querySelector(".form__input--elevation");
// prettier-ignore
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

let latitude, longitude, coord;
var map;
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(loadMap, function () {
    alert("Could not get your location");
  });
}
function loadMap(position) {
  longitude = position.coords.longitude;
  latitude = position.coords.latitude;
  coord = [latitude, longitude];
  showMark(coord);
}

function showMark(coords) {
  map = L.map("map").setView(coords, 13);

  L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  map.on("click", onMapClick);
}
function showMarker(coords, description, type) {
  L.marker(coords)
    .addTo(map)
    .bindPopup(
      L.popup({
        maxWidth: 250,
        minWidth: 100,
        autoClose: false,
        closeOnClick: false,
        className: `${type}-popup`,
      }),
    )
    .setPopupContent(`${type === "running" ? "🏃‍♂️" : "🚴‍♀️"} ${description}`)
    .openPopup();
}

function onMapClick(e) {
  form.classList.remove("hidden");
  coord = e.latlng;
  inputDistance.focus();
  //   showMarker(coord);
}
form.addEventListener("submit", newWorkout);
inputType.addEventListener("change", toggleElevationField);
// containerWorkouts.addEventListener("click", moveToPopup);
function toggleElevationField() {
  inputElevation.closest(".form__row").classList.toggle("form__row--hidden");
  inputCadence.closest(".form__row").classList.toggle("form__row--hidden");
}
// function moveToPopup(e) {
//   if (!map) return;

//   const workoutEl = e.target.closest(".workout");

//   if (!workoutEl) return;

//   const workout = workouts.find((work) => work.id === workoutEl.dataset.id);

//   map.setView(coord, 13, {
//     animate: true,
//     pan: {
//       duration: 1,
//     },
//   });
// }
function newWorkout(e) {
  const validInputs = (...inputs) =>
    inputs.every((inp) => Number.isFinite(inp));
  const allPositive = (...inputs) => inputs.every((inp) => inp > 0);

  e.preventDefault();

  // Get data from form
  const date = new Date();
  const id = (Date.now() + "").slice(-10);
  const type = inputType.value;
  const distance = +inputDistance.value;
  const duration = +inputDuration.value;
  let description = `${type[0].toUpperCase()}${type.slice(1)} on ${
    months[date.getMonth()]
  } ${date.getDate()}`;
  console.log(coord);

  let pace, speed, cadence, elevation;
  // If workout running, create running object
  if (type === "running") {
    cadence = +inputCadence.value;
    pace = duration / distance;

    // Check if data is valid
    if (
      !validInputs(distance, duration, cadence) ||
      !allPositive(distance, duration, cadence)
    ) {
      hideForm();
      return alert("Inputs have to be positive numbers!");
    }
  }

  // If workout cycling, create cycling object
  if (type === "cycling") {
    elevation = +inputElevation.value;
    speed = distance / (duration / 60);

    if (
      !validInputs(distance, duration, elevation) ||
      !allPositive(distance, duration)
    ) {
      hideForm();
      return alert("Inputs have to be positive numbers!");
    }
  }
  // Hide form + clear input fields
  let html = `<li class="workout workout--${type}" data-id="${id}">
        <h2 class="workout__title">${description}</h2>
        <div class="workout__details">
          <span class="workout__icon">${type === "running" ? "🏃‍♂️" : "🚴‍♀️"}</span>
          <span class="workout__value">${distance}</span>
          <span class="workout__unit">km</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">⏱</span>
          <span class="workout__value">${duration}</span>
          <span class="workout__unit">min</span>
        </div>`;
  if (type === "running")
    html += `
        <div class="workout__details">
          <span class="workout__icon">⚡️</span>
          <span class="workout__value">${pace.toFixed(1)}</span>
          <span class="workout__unit">min/km</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">🦶🏼</span>
          <span class="workout__value">${cadence}</span>
          <span class="workout__unit">spm</span>
        </div>
      </li>
      `;

  if (type === "cycling")
    html += `
        <div class="workout__details">
          <span class="workout__icon">⚡️</span>
          <span class="workout__value">${speed.toFixed(1)}</span>
          <span class="workout__unit">km/h</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">⛰</span>
          <span class="workout__value">${elevation}</span>
          <span class="workout__unit">m</span>
        </div>
      </li>
      `;
  form.insertAdjacentHTML("afterend", html);

  showMarker(coord, description, type);

  hideForm();
  setLocalStorage();
}
function setLocalStorage() {
  localStorage.setItem("workouts", JSON.stringify());
}

function hideForm() {
  // Empty inputs
  inputDistance.value =
    inputDuration.value =
    inputCadence.value =
    inputElevation.value =
      "";

  form.style.display = "none";
  form.classList.add("hidden");
  setTimeout(() => (form.style.display = "grid"), 1000);
}
