/**
 * This script defines the CRUD operations for Recipe objects in the Recipe Management Application.
 */

const BASE_URL = (window.location.protocol === 'file:' || !window.location.origin || window.location.origin === 'null')
    ? 'http://localhost:8081'
    : window.location.origin; // backend URL

let recipes = [];

// Wait for DOM to fully load before accessing elements
window.addEventListener("DOMContentLoaded", () => {

    /* 
     * TODO: Get references to various DOM elements
     * - Recipe name and instructions fields (add, update, delete)
     * - Recipe list container
     * - Admin link and logout button
     * - Search input
    */
   const addNameInput = document.getElementById("add-recipe-name-input");
   const addDescriptionInput = document.getElementById("add-recipe-instructions-input");
   const addButton = document.getElementById("add-recipe-submit-input");

   const updateNameInput = document.getElementById("update-recipe-name-input");
   const updateDescriptionInput = document.getElementById("update-recipe-instructions-input");
   const updateButton = document.getElementById("update-recipe-submit-input");

   const deleteNameInput = document.getElementById("delete-recipe-name-input");
   const deleteButton = document.getElementById("delete-recipe-submit-input");

   const searchInput = document.getElementById("search-input");
   const searchButton = document.getElementById("search-button");
   
   const recipe = document.getElementById("recipe-list");
   
   const logoutButton = document.getElementById("logout-button");

    /*
     * TODO: Show logout button if auth-token exists in sessionStorage
     */
    const token = sessionStorage.getItem("auth-token");
    const isAdmin = sessionStorage.getItem("is-admin");

    /*
     * TODO: Show admin link if is-admin flag in sessionStorage is "true"
     */
     // get this dynamically
   if (isAdmin === "true") {
    const adminLink = document.getElementById("admin-link");
    if(adminLink) {
        adminLink.style.display = "inline"; // or block
        adminLink.textContent = "Ingredients Page"; // make link text visible
    }
}

    /*
     * TODO: Attach event handlers
     * - Add recipe button → addRecipe()
     * - Update recipe button → updateRecipe()
     * - Delete recipe button → deleteRecipe()
     * - Search button → searchRecipes()
     * - Logout button → processLogout()
     */
    addButton.addEventListener("click", addRecipe);
    updateButton.addEventListener("click", updateRecipe);
    deleteButton.addEventListener("click", deleteRecipe);
    searchButton.addEventListener("click", searchRecipes);
    logoutButton.addEventListener("click", processLogout);

    /*
     * TODO: On page load, call getRecipes() to populate the list
     */
    getRecipes();

    /**
     * TODO: Search Recipes Function
     * - Read search term from input field
     * - Send GET request with name query param
     * - Update the recipe list using refreshRecipeList()
     * - Handle fetch errors and alert user
     */
    async function searchRecipes() {
        // Implement search logic here
        const search = searchInput.value.trim();
        if(!search){
            getRecipes();
            return;
        }
        try {
            const response = await fetch(`${BASE_URL}/recipes?name=${encodeURIComponent(search)}`,{
                method: "GET",
                headers:{
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            })

            if(!response.ok){
                throw new Error("Search failed!")
            }

            const data = await response.json();
            recipes = data;
            refreshRecipeList();

        } catch (error) {
            alert("Error searching recipes:"+ error.message);
        }
    }

    /**
     * TODO: Add Recipe Function
     * - Get values from add form inputs
     * - Validate both name and instructions
     * - Send POST request to /recipes
     * - Use Bearer token from sessionStorage
     * - On success: clear inputs, fetch latest recipes, refresh the list
     */
    async function addRecipe() {
        // Implement add logic here
        const addName = addNameInput.value.trim();
        const addDescription = addDescriptionInput.value.trim();

        if(!addName || !addDescription){
            alert("Please enter all the fields!");
            return;
        }

        try{
            const response = await fetch(`${BASE_URL}/recipes`,{
                method:"POST",
                headers:{
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body:JSON.stringify({name:addName,instructions:addDescription})
            })

            if(!response.ok){
                throw new Error("Failed to Add Recipe.")
            }

            addNameInput.value = "";
            addDescriptionInput.value = "";
            const li = document.createElement("li");
        
            li.textContent = `${addName}: ${addDescription}`;
            recipe.appendChild(li);

            await getRecipes();
        }catch(error){
            alert("Something went wrong!"+ error.message);
        }
    }

    /**
     * TODO: Update Recipe Function
     * - Get values from update form inputs
     * - Validate both name and updated instructions
     * - Fetch current recipes to locate the recipe by name
     * - Send PUT request to update it by ID
     * - On success: clear inputs, fetch latest recipes, refresh the list
     */
    async function updateRecipe() {
        // Implement update logic here
        const updateName = updateNameInput.value.trim();
        const updateDescription = updateDescriptionInput.value.trim();

        if(!updateName || !updateDescription){
            alert("Please enter all the fields!");
            return;
        }

        try{
            await getRecipes();
            const recipe = recipes.find(r=> r.name.toLowerCase() === updateName.toLowerCase());
            if(!recipe){
                alert("Recipe not found!");
                return;
            }
            const response = await fetch(`${BASE_URL}/recipes/${recipe.id}`,{
                method:"PUT",
                headers:{
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body:JSON.stringify({name:updateName,instructions:updateDescription})
            })

            if(!response.ok){
                throw new Error("Failed to Update Recipe.")
            }

            updateNameInput.value = "";
            updateDescriptionInput.value = "";

            await getRecipes();
        }catch(error){
            alert("Something went wrong!"+ error.message);
        }
        
    }

    /**
     * TODO: Delete Recipe Function
     * - Get recipe name from delete input
     * - Find matching recipe in list to get its ID
     * - Send DELETE request using recipe ID
     * - On success: refresh the list
     */
    async function deleteRecipe() {
        // Implement delete logic here
        const deleteName = deleteNameInput.value.trim();

        if(!deleteName){
            alert("Please check the delete value!");
            return;
        }

        try{
            await getRecipes();
            const recipe = recipes.find(r=> r.name.toLowerCase() === deleteName.toLowerCase());
            if(!recipe){
                alert("Recipe not found!");
                return;
            }
            const response = await fetch(`${BASE_URL}/recipes/${recipe.id}`,{
                method:"DELETE",
                headers:{
                    "Authorization": `Bearer ${token}`
                },
            })

            if (response.status === 403) {
            alert("You are not authorized to delete recipes.");
            return;
        }

            if(!response.ok){
                throw new Error("Failed to Delete Recipe.")
            }

            deleteNameInput.value = "";

            await getRecipes();
        }catch(error){
            alert("Something went wrong!"+ error.message);
        }

    }

    /**
     * TODO: Get Recipes Function
     * - Fetch all recipes from backend
     * - Store in recipes array
     * - Call refreshRecipeList() to display
     */
    async function getRecipes() {
        // Implement get logic here
        try {
            const response = await fetch(`${BASE_URL}/recipes`,{
                method: "GET",
                headers:{
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            })

            if(!response.ok){
                throw new Error("Failed to fetech recipes!")
            }

            const data = await response.json();
            recipes = data;

            refreshRecipeList();

        } catch (error) {
            alert("Error while feteching recipes:"+ error.message);
        }

    }

    /**
     * TODO: Refresh Recipe List Function
     * - Clear current list in DOM
     * - Create <li> elements for each recipe with name + instructions
     * - Append to list container
     */
    function refreshRecipeList() {
        // Implement refresh logic here
        recipe.innerHTML = "";
        if(recipes.length === 0){
            recipe.innerHTML = "<li>No Recipes found!</li>";
            return;
        }
       recipes.forEach(r => {
        const li = document.createElement("li");
        li.textContent = `${r.name}: ${r.instructions}`;
        recipe.appendChild(li); 
    });

    }

    /**
     * TODO: Logout Function
     * - Send POST request to /logout
     * - Use Bearer token from sessionStorage
     * - On success: clear sessionStorage and redirect to login
     * - On failure: alert the user
     */
    async function processLogout() {
        // Implement logout logic here
        try {
            const response = await fetch(`${BASE_URL}/logout`,{
                method: "POST",
                headers:{
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            })

            if(!response.ok){
                throw new Error("Logout failed!")
            }

            sessionStorage.clear();
            window.location.href = "login.html"

        } catch (error) {
            alert("Error while logout:"+ error.message);
        }
    }

});
