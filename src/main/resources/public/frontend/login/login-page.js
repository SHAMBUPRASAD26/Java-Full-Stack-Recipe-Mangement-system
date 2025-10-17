// const { use } = require("react");

/**
 * This script handles the login functionality for the Recipe Management Application.
 * It manages user authentication by sending login requests to the server and handling responses.
*/
//const BASE_URL = "http://localhost:8081"; // backend URL
const BASE_URL = (window.location.protocol === 'file:' || !window.location.origin || window.location.origin === 'null')
    ? 'http://localhost:8081'
    : window.location.origin;

/* 
 * TODO: Get references to DOM elements
 * - username input
 * - password input
 * - login button
 * - logout button (optional, for token testing)
 */
document.addEventListener('DOMContentLoaded', () => {
const usernameInput = document.getElementById("login-input");
const passwordInput = document.getElementById("password-input");
const loginBtn = document.getElementById("login-button");

/* 
 * TODO: Add click event listener to login button
 * - Call processLogin on click
 */
loginBtn.addEventListener("click", async(event)=>{
    event.preventDefault();
    await processLogin();
})

/**
 * TODO: Process Login Function
 * 
 * Requirements:
 * - Retrieve values from username and password input fields
 * - Construct a request body with { username, password }
 * - Configure request options for fetch (POST, JSON headers)
 * - Send request to /login endpoint
 * - Handle responses:
 *    - If 200: extract token and isAdmin from response text
 *      - Store both in sessionStorage
 *      - Redirect to recipe-page.html
 *    - If 401: alert user about incorrect login
 *    - For others: show generic alert
 * - Add try/catch to handle fetch/network errors
 * 
 * Hints:
 * - Use fetch with POST method and JSON body
 * - Use sessionStorage.setItem("key", value) to store auth token and admin flag
 * - Use `window.location.href` for redirection
 */
async function processLogin() {
    // TODO: Retrieve username and password from input fields
    // - Trim input and validate that neither is empty

      const username = usernameInput.value.trim();
      const password = passwordInput.value.trim();

       if (!username || !password ) {
            alert("Please fill in all fields!");
            return;
         }
        console.log(username,password)

    // TODO: Create a requestBody object with username and password

    const requestBody = {
        username: username,
        password: password
    }

    const requestOptions = {
        method: "POST",
        mode: "cors",
        cache: "no-cache",
        credentials: "same-origin",
        headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "*"
        },
        redirect: "follow",
        referrerPolicy: "no-referrer",
        body: JSON.stringify(requestBody)
    };

    try {
        // TODO: Send POST request to http://localhost:8081/login using fetch with requestOptions

        const response = await fetch(`${BASE_URL}/login`,requestOptions);

        if(response.status ===200){
            const textResponse = await response.text();
            const [token,isAdmin]= textResponse.split(" ");

            sessionStorage.setItem("auth-token",token);
            sessionStorage.setItem("is-admin", isAdmin=== "true" ? "true" : "false");

            window.location.href = "../recipe/recipe-page.html"
        }
        else if(response.status === 401){
            alert("Incorrect login!");
        }else{
            alert("Unknown issue!");
        }

        // TODO: If response status is 200
        // - Read the response as text
        // - Response will be a space-separated string: "token123 true"
        // - Split the string into token and isAdmin flag
        // - Store both in sessionStorage using sessionStorage.setItem()

        // TODO: Optionally show the logout button if applicable

        // TODO: Add a small delay (e.g., 500ms) using setTimeout before redirecting
        // - Use window.location.href to redirect to the recipe page

        // TODO: If response status is 401
        // - Alert the user with "Incorrect login!"

        // TODO: For any other status code
        // - Alert the user with a generic error like "Unknown issue!"

    } catch (error) {
        // TODO: Handle any network or unexpected errors
        // - Log the error and alert the user
        console.log(error);
        alert("An unexpected error occurred.")
    }
}
});
