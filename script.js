"use strict";

const form = document.querySelector(".form");
const containerWorkouts = document.querySelector(".workouts");
const inputType = document.querySelector(".form__input--type");
const inputDistance = document.querySelector(".form__input--distance");
const inputDuration = document.querySelector(".form__input--duration");
const inputCadence = document.querySelector(".form__input--cadence");
const inputElevation = document.querySelector(".form__input--elevation");
// prettier-ignore
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

let latitude,
  longitude,
  coord,
  workouts = [];
var map;

function calculateSpeed({ type, distance, duration }) {
  let speed;

  if (type === "running") {
    speed = duration / distance;
  } else {
    speed = distance / (duration / 60);
  }

  return speed;
}

function getWorkoutsFromLocalStorage() {
  const data = localStorage.getItem("workouts");
  const workouts = JSON.parse(data);

  return workouts ?? [];
}

function setWorkoutsInLocalStorage(workouts) {
  localStorage.setItem("workouts", JSON.stringify(workouts));
}

function addWorkout(workoutdata = {}) {
  workouts.push(workoutdata);
  setWorkoutsInLocalStorage(workouts);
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

function showMarker(coords, description, type) {
  L?.marker(coords)
    ?.addTo(map)
    .bindPopup(
      L?.popup({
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

function moveToPopup(e) {
  if (!map) return;

  const workoutEl = e.target.closest(".workout");
  if (!workoutEl) return;

  const workout = workouts.find((work) => work.id === workoutEl.dataset.id);
  if (!workout) return;

  const { coord } = workout;
  if (!coord) return;

  map.setView(coord, 13, {
    animate: true,
    pan: {
      duration: 1,
    },
  });
}

function showWorkoutData(workoutdata = {}) {
  const {
    id,
    type,
    distance,
    description,
    duration,
    cadence,
    elevation,
    coord,
  } = workoutdata;

  const speed = calculateSpeed({ type, distance, duration });

  let html = `<li class="workout workout--${type}" data-id="${id}">
        <div class="header"> 
          <h2 class="workout__title">${description}</h2>
          <button class="delete">x</button>
        </div>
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
          <span class="workout__value">${speed.toFixed(1)}</span>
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
}

function toggleElevationField() {
  inputElevation.closest(".form__row").classList.toggle("form__row--hidden");
  inputCadence.closest(".form__row").classList.toggle("form__row--hidden");
}

function onMapClick(e) {
  form.classList.remove("hidden");
  coord = e.latlng;
  inputDistance.focus();
  //   showMarker(coord);
}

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

  let cadence, elevation;

  if (type === "running") {
    cadence = +inputCadence.value;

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

    if (
      !validInputs(distance, duration, elevation) ||
      !allPositive(distance, duration)
    ) {
      hideForm();
      return alert("Inputs have to be positive numbers!");
    }
  }

  const workoutdata = {
    description,
    distance,
    duration,
    type,
    id,
    elevation,
    cadence,
    coord,
  };

  // Hide form + clear input fields
  showWorkoutData(workoutdata);

  hideForm();
  addWorkout(workoutdata);
}

function init() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(loadMapAndData, function () {
      return alert("Could not get your location");
    });
  }
}

function loadMapAndData(position) {
  longitude = position.coords.longitude;
  latitude = position.coords.latitude;
  const coords = [latitude, longitude];

  map = L.map("map").setView(coords, 13);

  L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  map.on("click", onMapClick);

  loadStoredWorkouts();
}

function loadStoredWorkouts() {
  workouts = getWorkoutsFromLocalStorage();

  workouts?.forEach((workout) => {
    showWorkoutData(workout);
  });
}

form.addEventListener("submit", newWorkout);
inputType.addEventListener("change", toggleElevationField);
containerWorkouts.addEventListener("click", moveToPopup);

init();
