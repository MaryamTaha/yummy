// Variables
let sideNav = document.querySelector(".side-nav");
let navToggle = document.querySelector(".nav-header i");
let homeSection = document.querySelector(".home");
let detailsSection = document.querySelector(".details");
let categorySection = document.querySelector(".category");
let areaSection = document.querySelector(".area");
let ingredientSection = document.querySelector(".ingredients");
let contactSection = document.querySelector(".contact");
let categoriesRow = document.getElementById("categoriesRow");

// Utility functions
function hideAllSections() {
  homeSection.classList.add("d-none");
  detailsSection.classList.add("d-none");
  categorySection.classList.add("d-none");
  areaSection.classList.add("d-none");
  ingredientSection.classList.add("d-none");
  contactSection.classList.add("d-none");
}

function showSpinner() {
  document.getElementById("spinner").classList.remove("d-none");
}

function hideSpinner() {
  document.getElementById("spinner").classList.add("d-none");
}

// Navbar toggle
navToggle.addEventListener("click", function () {
  sideNav.classList.toggle("open");
  if (navToggle.classList.contains("fa-bars")) {
    navToggle.classList.remove("fa-bars");
    navToggle.classList.add("fa-x");
  } else {
    navToggle.classList.remove("fa-x");
    navToggle.classList.add("fa-bars");
  }
});

// Fixed Meals
const fixedMealIDs = [
  "52772",
  "52768",
  "52785",
  "52804",
  "52802",
  "52814",
  "52819",
  "52844",
  "52820",
  "52803",
  "52977",
  "52978",
  "52980",
  "52982",
  "52887",
  "52992",
  "52996",
  "53013",
  "53028",
  "53049",
];
async function getFixedMeals() {
  showSpinner();
  let meals = [];
  for (let i = 0; i < Math.min(20, fixedMealIDs.length); i++) {
    let id = fixedMealIDs[i];
    let res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
    );
    let data = await res.json();
    meals.push(data.meals[0]);
  }
  displayMeals(meals);
  homeSection.classList.remove("d-none");
  hideSpinner();
}

function displayMeals(meals) {
  let row = document.querySelector("main .row");
  row.innerHTML = "";
  meals.forEach((meal) => {
    row.innerHTML += `
      <div class="col-md-3 cursor-pointer">
        <div class="main-img position-relative overflow-hidden rounded-3 meal-card" data-id="${meal.idMeal}">
          <img class="w-100" src="${meal.strMealThumb}" alt="${meal.strMeal}">
          <div class="layer position-absolute w-100 h-100 d-flex align-items-center">
            <h3 class="ps-2 text-black">${meal.strMeal}</h3>
          </div>
        </div>
      </div>
    `;
  });
  document.querySelectorAll(".meal-card").forEach((card) => {
    card.addEventListener("click", () =>
      getMealDetails(card.getAttribute("data-id"))
    );
  });
}

// Meal Details
async function getMealDetails(id) {
  showSpinner();
  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
  );
  let data = await res.json();
  displayMealDetails(data.meals[0]);
  hideSpinner();
}

function displayMealDetails(meal) {
  hideAllSections();
  detailsSection.classList.remove("d-none");
  document.querySelector(".det-img img").src = meal.strMealThumb;
  document.querySelector(".det-img h3").textContent = meal.strMeal;
  document.querySelector(".details p").textContent = meal.strInstructions;
  document.querySelector("h2:nth-of-type(1) span").textContent = meal.strArea;
  document.querySelector("h2:nth-of-type(2) span").textContent =
    meal.strCategory;

  let ul = document.querySelector(".details ul");
  ul.innerHTML = "";
  for (let i = 1; i <= 20; i++) {
    let ing = meal[`strIngredient${i}`];
    let measure = meal[`strMeasure${i}`];
    if (ing && ing.trim() !== "")
      ul.innerHTML += `<li class="alert alert-info m-2 p-1">${measure} ${ing}</li>`;
  }

  let tags = meal.strTags ? meal.strTags.split(",") : [];
  let tagsContainer = document.querySelector(".details .tags");
  tagsContainer.innerHTML = "";
  tags.forEach((tag) => {
    tagsContainer.innerHTML += `<span class="alert alert-warning m-2 p-2">${tag}</span>`;
  });

  let btns = document.querySelector(".details .btns");
  btns.innerHTML = `
    <a href="${meal.strSource}" target="_blank" class="btn btn-success">Source</a>
    <a href="${meal.strYoutube}" target="_blank" class="btn btn-danger">YouTube</a>
  `;
}

// Search Section
let searchSection = document.querySelector(".search");
let searchNameInput = document.querySelector(
  '.search input[placeholder="Search By Name"]'
);
let searchLetterInput = document.querySelector(
  '.search input[placeholder="Search By First Letter"]'
);
function displaySearchMeals(meals) {
  let row = document.getElementById("searchResults");
  row.innerHTML = "";

  meals.forEach((meal) => {
    row.innerHTML += `
      <div class="col-md-3 cursor-pointer">
        <div class="main-img position-relative overflow-hidden rounded-3 meal-card" data-id="${meal.idMeal}">
          <img class="w-100" src="${meal.strMealThumb}" alt="${meal.strMeal}">
          <div class="layer position-absolute w-100 h-100 d-flex align-items-center">
            <h3 class="ps-2 text-black">${meal.strMeal}</h3>
          </div>
        </div>
      </div>
    `;
  });

  document.querySelectorAll("#searchResults .meal-card").forEach((card) => {
    card.addEventListener("click", () => {
      hideAllSections();
      searchSection.classList.add("d-none");

      getMealDetails(card.getAttribute("data-id"));
    });
  });
}

// Search by Name
searchNameInput.addEventListener("input", async function () {
  let value = searchNameInput.value.trim();
  if (value === "") {
    document.getElementById("searchResults").innerHTML = "";
    return;
  }

  showSpinner();
  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${value}`
  );
  let data = await res.json();
  hideSpinner();

  if (data.meals) {
    displaySearchMeals(data.meals.slice(0, 20));
  } else {
    document.getElementById("searchResults").innerHTML =
      "<h3 class='text-center text-white'>No Results Found</h3>";
  }
});

// Search by First Letter
searchLetterInput.addEventListener("input", async function () {
  let value = searchLetterInput.value.trim();
  if (value === "") {
    document.getElementById("searchResults").innerHTML = "";
    return;
  }

  value = value[0];

  showSpinner();
  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?f=${value}`
  );
  let data = await res.json();
  hideSpinner();

  if (data.meals) {
    displaySearchMeals(data.meals.slice(0, 20));
  } else {
    document.getElementById("searchResults").innerHTML =
      "<h3 class='text-center text-white'>No Results Found</h3>";
  }
});

// Categories
async function getAllCategories() {
  showSpinner();
  let res = await fetch(
    "https://www.themealdb.com/api/json/v1/1/categories.php"
  );
  let data = await res.json();
  let categories = data.categories.slice(0, 20);
  categoriesRow.innerHTML = "";
  categories.forEach((cat) => {
    categoriesRow.innerHTML += `
      <div class="col-md-3 mb-4 cursor-pointer">
        <div class="main-img position-relative overflow-hidden rounded-3 category-card" data-category="${
          cat.strCategory
        }">
          <img class="w-100" src="${cat.strCategoryThumb}" alt="${
      cat.strCategory
    }">
          <div class="layer position-absolute w-100 h-100 d-flex flex-column justify-content-center align-items-center">
            <h3 class="text-black">${cat.strCategory}</h3>
            <p class="text-black text-center">${cat.strCategoryDescription.substring(
              0,
              100
            )}...</p>
          </div>
        </div>
      </div>
    `;
  });
  document.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => {
      getMealsByCategory(card.getAttribute("data-category"));
    });
  });
  hideSpinner();
}

async function getMealsByCategory(category) {
  showSpinner();
  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`
  );
  let data = await res.json();
  displayMeals(data.meals.slice(0, 20));
  hideSpinner();
  hideAllSections();
  homeSection.classList.remove("d-none");
}

// Areas
async function getAllAreas() {
  showSpinner();
  let res = await fetch(
    "https://www.themealdb.com/api/json/v1/1/list.php?a=list"
  );
  let data = await res.json();
  let areas = data.meals.slice(0, 20);
  let areaRow = document.querySelector(".area .row");
  areaRow.innerHTML = "";
  areas.forEach((area) => {
    areaRow.innerHTML += `
      <div class="col-md-3 mb-4">
        <div class="area-item d-flex flex-column align-items-center cursor-pointer p-3] rounded-3">
          <i class="fa-solid fa-house-laptop fa-4x mb-2"></i>
          <h3>${area.strArea}</h3>
        </div>
      </div>
    `;
  });
  document.querySelectorAll(".area-item").forEach((item) => {
    item.addEventListener("click", () => {
      getMealsByArea(item.querySelector("h3").textContent);
    });
  });
  hideSpinner();
}

async function getMealsByArea(area) {
  showSpinner();
  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`
  );
  let data = await res.json();
  displayMeals(data.meals.slice(0, 20));
  hideSpinner();
  hideAllSections();
  homeSection.classList.remove("d-none");
}

// Ingredients
async function getAllIngredients() {
  showSpinner();
  let res = await fetch(
    "https://www.themealdb.com/api/json/v1/1/list.php?i=list"
  );
  let data = await res.json();
  let ingredients = data.meals.slice(0, 20);
  let row = document.querySelector(".ingredients .row");
  row.innerHTML = "";
  ingredients.forEach((ing) => {
    row.innerHTML += `
      <div class="col-md-3 mb-4">
        <div class="ingredient-item d-flex flex-column align-items-center cursor-pointer p-3 rounded-3">
          <i class="fa-solid fa-drumstick-bite fa-4x mb-2"></i>
          <h3>${ing.strIngredient}</h3>
          <p class="text-center">${
            ing.strDescription
              ? ing.strDescription.substring(0, 50) + "..."
              : ""
          }</p>
        </div>
      </div>
    `;
  });
  document.querySelectorAll(".ingredient-item").forEach((item) => {
    item.addEventListener("click", () => {
      getMealsByIngredient(item.querySelector("h3").textContent);
    });
  });
  hideSpinner();
}

async function getMealsByIngredient(ingredient) {
  showSpinner();
  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
  );
  let data = await res.json();
  displayMeals(data.meals.slice(0, 20));
  hideSpinner();
  hideAllSections();
  homeSection.classList.remove("d-none");
}

// Navbar links
document.querySelectorAll(".side-nav .links li").forEach((link) => {
  link.addEventListener("click", function () {
    hideAllSections();
    let text = this.textContent.trim();
    if (text === "Search") {
      hideAllSections();
      searchSection.classList.remove("d-none");
    } else if (text === "Categories") {
      categorySection.classList.remove("d-none");
      getAllCategories();
    } else if (text === "Area") {
      areaSection.classList.remove("d-none");
      getAllAreas();
    } else if (text === "Ingredients") {
      ingredientSection.classList.remove("d-none");
      getAllIngredients();
    } else if (text === "Contact Us") {
      contactSection.classList.remove("d-none");
    }
    sideNav.classList.remove("open");
    if (navToggle.classList.contains("fa-x")) {
      navToggle.classList.remove("fa-x");
      navToggle.classList.add("fa-bars");
    }
  });
});

// Contact form validation
let inputs = document.querySelectorAll(".contact input");
let submitBtn = document.querySelector(".contact button");

function validateContact() {
  let nameRegex = /^[A-Za-z ]{3,20}$/;
  let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let phoneRegex = /^[0-9]{10,15}$/;
  let ageRegex = /^[1-9][0-9]?$/;
  let passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
  let valid = true;

  let name = inputs[0].value.trim();
  let email = inputs[1].value.trim();
  let phone = inputs[2].value.trim();
  let age = inputs[3].value.trim();
  let password = inputs[4].value.trim();
  let repassword = inputs[5].value.trim();

  if (nameRegex.test(name)) {
    inputs[0].nextElementSibling.classList.add("d-none");
  } else {
    inputs[0].nextElementSibling.classList.remove("d-none");
    valid = false;
  }

  if (emailRegex.test(email)) {
    inputs[1].nextElementSibling.classList.add("d-none");
  } else {
    inputs[1].nextElementSibling.classList.remove("d-none");
    valid = false;
  }

  if (phoneRegex.test(phone)) {
    inputs[2].nextElementSibling.classList.add("d-none");
  } else {
    inputs[2].nextElementSibling.classList.remove("d-none");
    valid = false;
  }

  if (ageRegex.test(age)) {
    inputs[3].nextElementSibling.classList.add("d-none");
  } else {
    inputs[3].nextElementSibling.classList.remove("d-none");
    valid = false;
  }

  if (passwordRegex.test(password)) {
    inputs[4].nextElementSibling.classList.add("d-none");
  } else {
    inputs[4].nextElementSibling.classList.remove("d-none");
    valid = false;
  }

  if (repassword === password && password !== "") {
    inputs[5].nextElementSibling.classList.add("d-none");
  } else {
    inputs[5].nextElementSibling.classList.remove("d-none");
    valid = false;
  }

  submitBtn.disabled = !valid;
  if (valid) {
    submitBtn.classList.remove("btn-outline-danger");
    submitBtn.classList.add("btn-danger");
  } else {
    submitBtn.classList.remove("btn-danger");
    submitBtn.classList.add("btn-outline-danger");
  }
}

inputs.forEach((input) => input.addEventListener("input", validateContact));

getFixedMeals();
