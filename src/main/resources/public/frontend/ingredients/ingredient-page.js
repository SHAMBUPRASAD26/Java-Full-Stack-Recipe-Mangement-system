/**
 * This script defines the add, view, and delete operations for Ingredient objects in the Recipe Management Application.
 */


//const BASE_URL = "http://localhost:8081"; // backend URL
const BASE_URL = (window.location.protocol === 'file:' || !window.location.origin || window.location.origin === 'null')
    ? 'http://localhost:8081'
    : window.location.origin;

/* 
 * TODO: Get references to various DOM elements
 * - addIngredientNameInput
 * - deleteIngredientNameInput
 * - ingredientListContainer
 * - searchInput (optional for future use)
 * - adminLink (if visible conditionally)
 */

const addIngredientNameInput = document.getElementById("add-ingredient-name-input");
const deleteIngredientNameInput = document.getElementById("delete-ingredient-name-input");
const ingredientListContainer = document.getElementById("ingredient-list");



/* 
 * TODO: Attach 'onclick' events to:
 * - "add-ingredient-submit-button" → addIngredient()
 * - "delete-ingredient-submit-button" → deleteIngredient()
 */

const addButton = document.getElementById("add-ingredient-submit-button");
const deleteButton = document.getElementById("delete-ingredient-submit-button");

addButton.addEventListener("click", addIngredient);
deleteButton.addEventListener("click", deleteIngredient);

/*
 * TODO: Create an array to keep track of ingredients
 */
let ingredients = [];
/* 
 * TODO: On page load, call getIngredients()
 */

window.onload = getIngredients();




/**
 * TODO: Add Ingredient Function
 * 
 * Requirements:
 * - Read and trim value from addIngredientNameInput
 * - Validate input is not empty
 * - Send POST request to /ingredients
 * - Include Authorization token from sessionStorage
 * - On success: clear input, call getIngredients() and refreshIngredientList()
 * - On failure: alert the user
 */
async function addIngredient() {
    // Implement add ingredient logic here
    const name = addIngredientNameInput.value.trim();
    
    if(!name){
        alert("Please enter an ingrediant name.")
        return;
    }

    try {
        const token = sessionStorage.getItem("token");
        const response = await fetch(`${BASE_URL}/ingredients`,{
            method: "POST",
            headers:{
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({name})
        })
        if(response.ok){
            addIngredientNameInput.value = "";
            await getIngredients();
            await refreshIngredientList();
        }
    } catch (error) {
        alert(error.message);
    }
}


/**
 * TODO: Get Ingredients Function
 * 
 * Requirements:
 * - Fetch all ingredients from backend
 * - Store result in `ingredients` array
 * - Call refreshIngredientList() to display them
 * - On error: alert the user
 */
async function getIngredients() {
    // Implement get ingredients logic here
    try{
        const token = sessionStorage.getItem("token");
         const response = await fetch(`${BASE_URL}/ingredients`,{
            method: "GET",
            headers:{
                "Authorization": `Bearer ${token}`
            },
        })
        if(response.ok){
            ingredients = await response.json();
            refreshIngredientList();
        }else{
            const err = await response.text();
            alert("Failed to fetch ingredients: "+err);
        }
    }catch(err){
        alert("Error: "+err.message);
    }
}


/**
 * TODO: Delete Ingredient Function
 * 
 * Requirements:
 * - Read and trim value from deleteIngredientNameInput
 * - Search ingredientListContainer's <li> elements for matching name
 * - Determine ID based on index (or other backend logic)
 * - Send DELETE request to /ingredients/{id}
 * - On success: call getIngredients() and refreshIngredientList(), clear input
 * - On failure or not found: alert the user
 */
async function deleteIngredient() {
    // Implement delete ingredient logic here
    const nameToDelete = deleteIngredientNameInput.value.trim();

    if(!nameToDelete){
        alert("Please enter the ingredient name to delete");
        return;
    }

    const ingredient = ingredients.find(
        (i)=> i.name.toLowerCase() === nameToDelete.toLowerCase()
    )
    if(!ingredient){
        alert("Ingredient not found.")
        return;
    }

    try {
        const token = sessionStorage.getItem("token");
        const response = await fetch(`${BASE_URL}/ingredients/${ingredient.id}`,{
            method: "DELETE",
            headers:{
                "Authorization": `Bearer ${token}`
            },
        })
        if(response.ok){
            deleteIngredientNameInput.value = "";
            await getIngredients();
            await refreshIngredientList();
        }else{
            const err = await response.text();
            alert(err);
        }
    } catch (error) {
        alert(error.message);
    }
    
}


/**
 * TODO: Refresh Ingredient List Function
 * 
 * Requirements:
 * - Clear ingredientListContainer
 * - Loop through `ingredients` array
 * - For each ingredient:
 *   - Create <li> and inner <p> with ingredient name
 *   - Append to container
 */
function refreshIngredientList() {
    // Implement ingredient list rendering logic here
    ingredientListContainer.innerHTML ="";

    if(ingredients.length === 0){
        ingredientListContainer.innerHTML = "<li>No Ingredients available</li>";
        return;
    }

    ingredients.forEach((i)=>{
        const li = document.createElement("li");
        const p = document.createElement("p");
        p.textContent = i.name;
        li.appendChild(p);
        ingredientListContainer.appendChild(li);
    })
}
