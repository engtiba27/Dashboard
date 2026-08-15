const loading = document.getElementById("loading");
const searchInput = document.getElementById("searchInput");
const usersContainer = document.getElementById("usersContainer");
const sortSelect = document.getElementById("sortSelect");
const errorMessage = document.getElementById("errorMessage");
const totalStats = document.getElementById("totalStats");
const mostActiveUser = document.getElementById("mostActiveUser");
const refreshBtn = document.getElementById("refreshBtn");

let usersWithStats = [];

refreshBtn.addEventListener("click", () => {
    loadDashboard();
});

async function getUsers() {
    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch users");
        }
        const users = await response.json();
        return users;
    }
    catch (error) {
        console.error("error: ", error.message);
        throw error;
    }
}

async function getPosts() {
    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/posts"
        );
        if (!response.ok) {
            throw new Error("Failed to fetch posts");
        }
        const posts = await response.json();
        return posts;
    }
    catch (error) {
        console.error("error: ", error.message);
        throw error;
    }
}

async function getComments() {
    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/comments"
        );
        if (!response.ok) {
            throw new Error("Failed to fetch comments");
        }
        const comments = await response.json();
        return comments;
    }
    catch (error) {
        console.error("error: ", error.message);
        throw error;
    }
}

async function loadDashboard() {
    loading.style.display = "block";
    errorMessage.textContent = "";
    try {
        const [users, posts, comments] = await Promise.all([
            getUsers(),
            getPosts(),
            getComments()
        ]);
        totalStats.innerHTML = `
            <p>Total Users: ${users.length}</p>
            <p>Total Posts: ${posts.length}</p>
            <p>Total Comments: ${comments.length}</p>
        `;
        usersWithStats = users.map(currentUser => {
            const userPosts = posts.filter(
                post => post.userId === currentUser.id);
            
            const postsCount = userPosts.length;
            const userComments = comments.filter(
                comment => userPosts.some(
                    post => post.id === comment.postId)
            );

            const commentsCount = userComments.length;

            return {
                ...currentUser,
                postsCount: postsCount,
                commentsCount: commentsCount
            };
        });

        const activeUser = usersWithStats.reduce(
            (mostActive, currentUser) => {
                const mostActiveScore =
                    mostActive.postsCount +
                    mostActive.commentsCount;
                const currentUserScore =
                    currentUser.postsCount +
                    currentUser.commentsCount;
                return currentUserScore > mostActiveScore
                    ? currentUser
                    : mostActive;
            }
        );
        mostActiveUser.innerHTML = `
            <h2>Most Active User</h2>
            <p>${activeUser.name}</p>
            <p>Posts: ${activeUser.postsCount}</p>
            <p>Comments: ${activeUser.commentsCount}</p>
        `;
        console.log(usersWithStats);
        updateUsersView();
    }
    catch (error) {
        console.error("error: ", error.message);
        errorMessage.textContent =
            "Failed to load dashboard data. Please try again.";
    }
    finally {
        loading.style.display = "none";
    }
}
function renderUsers(users) {
    if (users.length === 0) {
        usersContainer.innerHTML = "<p>No users found.</p>";
        return;
    }
    const userCards = users.map(user => {
        return `
            <div class="user-card" data-id="${user.id}">
                <h3>${user.name}</h3>
                <p class="user-email">${user.email}</p>
                <p>Posts: ${user.postsCount}</p>
                <p>Comments: ${user.commentsCount}</p>
                <div class="user-details" style="display: none;">
                    <p>Username: ${user.username}</p>
                    <p>Phone: ${user.phone}</p>
                    <p>Website: ${user.website}</p>
                    <p>City: ${user.address.city}</p>
                    <p>Company: ${user.company.name}</p>
                </div>
                <button class="details-btn" data-id="${user.id}">More Details</button>
                </div>
        `;
    });
    usersContainer.innerHTML = userCards.join("");
}

function updateUsersView() {
    const searchText =
        searchInput.value.toLowerCase();
    let usersToDisplay =
        usersWithStats.filter(user =>
            user.name.toLowerCase().includes(searchText) ||
            user.email.toLowerCase().includes(searchText)
        );
    const sortValue = sortSelect.value;
    if (sortValue === "posts") {

        usersToDisplay.sort(
            (a, b) => b.postsCount - a.postsCount
        );
    }
    if (sortValue === "comments") {

        usersToDisplay.sort(
            (a, b) => b.commentsCount - a.commentsCount
        );
    }
    if (sortValue === "nameAZ") {

        usersToDisplay.sort(
            (a, b) => a.name.localeCompare(b.name)
        );
    }
    renderUsers(usersToDisplay);
}

usersContainer.addEventListener("click", (event) => {
    if (event.target.classList.contains("details-btn")) {
        const card =
            event.target.closest(".user-card");
        const details =
            card.querySelector(".user-details");
        if (details.style.display === "none") {
            details.style.display = "block";
            event.target.textContent =
                "Hide Details";
        }
        else {
            details.style.display = "none";
            event.target.textContent =
                "More Details";
        }
    }
});

searchInput.addEventListener("input", () => {
    updateUsersView();
});

sortSelect.addEventListener("change", () => {
    updateUsersView();
});

loadDashboard();