# Test Cases: Recipe Box

| # | Test | Steps | Expected result | Result | Bug found by |
| --- | --- | --- | --- | --- | --- |
| 1 | Normal input (Add recipe) | Fill in all 5 recipe fields (Title, Category, Cooking time, Ingredients, Steps) and click Save. | Recipe is added to the grid with an on-page success message. | Pass | Agent |
| 2 | Empty input | Leave one or more required fields blank and click Save. | Friendly error message is shown on the page; no `alert()` pop-up. | Pass | Me |
| 3 | Wrong input | Enter `0` or a negative number (e.g., `-5`) for cooking time and click Save. | Friendly error message asks for a valid positive number. | Pass | Me |
| 4 | Delete recipe | Click the Delete button on a recipe card. | Recipe is removed from the grid and `localStorage`. | Pass | Agent |

## Bugs found and fixed
| Bug | Found by (me / agent) | How it was fixed |
| --- | --- | --- |
| Entering `0` or `-5` for cooking time still saved the recipe. | Me | Added a validation check (`cookingTime <= 0`) in `saveRecipe()` to show an error message instead of saving. |
| Empty input showed a browser `alert()` instead of an on-page message. | Me | Removed `alert()` and updated the HTML status banner text directly in `script.js`. |
| App crashed on first load when `localStorage` was empty (`null`). | Agent | Added an empty array fallback (`|| []`) in `renderRecipes()`. |
| Recipe card layout broke on narrow phone screens. | Agent | Adjusted the CSS Grid `minmax()` column width in `style.css`. |