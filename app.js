const RecipeApp = (() => {
    // ------------------ Data ------------------
    const recipes = [
        {
            id: 1,
            title: "Classic Spaghetti Carbonara",
            time: 25,
            difficulty: "easy",
            description: "A creamy Italian pasta dish.",
            ingredients: ["Spaghetti", "Eggs", "Parmesan", "Pancetta", "Black pepper"],
            steps: [
                "Boil pasta",
                "Cook pancetta",
                { text: "Prepare sauce", substeps: ["Beat eggs", "Mix with cheese"] },
                "Combine and serve"
            ]
        },
        {
            id: 2,
            title: "Chicken Tikka Masala",
            time: 45,
            difficulty: "medium",
            description: "Tender chicken in spiced sauce.",
            ingredients: ["Chicken", "Yogurt", "Spices"],
            steps: ["Marinate chicken", "Cook sauce", "Combine"]
        }
    ];

    // ------------------ State ------------------
    let state = {
        filter: "all",
        sort: "none",
        query: "",
        favorites: JSON.parse(localStorage.getItem("recipeFavorites")) || []
    };

    let debounceTimer;

    // ------------------ DOM Elements ------------------
    const els = {
        container: document.querySelector("#recipe-container"),
        searchInput: document.querySelector("#search-input"),
        clearBtn: document.querySelector("#clear-search"),
        count: document.querySelector("#recipe-count"),
        filterBtns: document.querySelectorAll("[data-filter]"),
        sortBtns: document.querySelectorAll("[data-sort]")
    };

    // ------------------ Logic ------------------
    const renderSteps = (steps) => `
        <ol>${steps.map(step => 
            typeof step === "string" 
                ? `<li>${step}</li>` 
                : `<li>${step.text}${renderSteps(step.substeps)}</li>`
        ).join("")}</ol>`;

    const createCard = (r) => `
        <article class="recipe-card">
            <button class="favorite-btn ${state.favorites.includes(r.id) ? 'is-favorite' : ''}" 
                    data-action="favorite" data-id="${r.id}" aria-label="Toggle Favorite">
                ${state.favorites.includes(r.id) ? "❤️" : "🤍"}
            </button>
            <h3>${r.title}</h3>
            <p class="meta"><strong>${r.time} min</strong> | ${r.difficulty.toUpperCase()}</p>
            <p>${r.description}</p>
            
            <div class="card-controls">
                <button class="toggle-btn" data-action="toggle" data-type="ingredients" data-id="${r.id}">Ingredients</button>
                <button class="toggle-btn" data-action="toggle" data-type="steps" data-id="${r.id}">Steps</button>
            </div>

            <div id="ingredients-${r.id}" class="ingredients-container" style="display:none">
                <ul>${r.ingredients.map(i => `<li>${i}</li>`).join("")}</ul>
            </div>
            <div id="steps-${r.id}" class="steps-container" style="display:none">
                ${renderSteps(r.steps)}
            </div>
        </article>
    `;

    const updateDisplay = () => {
        let list = recipes
            .filter(r => {
                const matchesSearch = r.title.toLowerCase().includes(state.query) || 
                                     r.ingredients.some(i => i.toLowerCase().includes(state.query));
                const matchesFilter = state.filter === "all" || 
                                     (state.filter === "favorites" ? state.favorites.includes(r.id) : 
                                      state.filter === "quick" ? r.time <= 30 : r.difficulty === state.filter);
                return matchesSearch && matchesFilter;
            });

        if (state.sort !== "none") {
            list.sort((a, b) => state.sort === "name" 
                ? a.title.localeCompare(b.title) 
                : a.time - b.time
            );
        }

        els.container.innerHTML = list.map(createCard).join("");
        els.count.textContent = `Showing ${list.length} of ${recipes.length} recipes`;
    };

    // ------------------ Event Handlers ------------------
    const initEvents = () => {
        // Universal click listener (Event Delegation)
        document.addEventListener("click", (e) => {
            const { action, id, type, filter, sort } = e.target.dataset;

            if (action === "favorite") {
                const rid = Number(id);
                state.favorites = state.favorites.includes(rid) 
                    ? state.favorites.filter(f => f !== rid) 
                    : [...state.favorites, rid];
                localStorage.setItem("recipeFavorites", JSON.stringify(state.favorites));
                updateDisplay();
            }

            if (action === "toggle") {
                const targetEl = document.getElementById(`${type}-${id}`);
                const isHidden = targetEl.style.display === "none";
                targetEl.style.display = isHidden ? "block" : "none";
                e.target.textContent = isHidden ? `Hide ${type}` : type.charAt(0).toUpperCase() + type.slice(1);
            }

            if (filter) {
                els.filterBtns.forEach(b => b.classList.toggle("active", b === e.target));
                state.filter = filter;
                updateDisplay();
            }

            if (sort) {
                els.sortBtns.forEach(b => b.classList.toggle("active", b === e.target));
                state.sort = sort;
                updateDisplay();
            }
        });

        // Search with Debounce
        els.searchInput.addEventListener("input", (e) => {
            clearTimeout(debounceTimer);
            els.clearBtn.hidden = !e.target.value;
            debounceTimer = setTimeout(() => {
                state.query = e.target.value.toLowerCase();
                updateDisplay();
            }, 300);
        });

        els.clearBtn.addEventListener("click", () => {
            els.searchInput.value = "";
            state.query = "";
            els.clearBtn.hidden = true;
            updateDisplay();
        });
    };

    return {
        start: () => {
            initEvents();
            updateDisplay();
        }
    };
})();

RecipeApp.start();