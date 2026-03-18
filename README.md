# Author
Name: Shubham Mehra
Email ID: sh588301@dal.ca
Banner Id: B00904185

# Lab
lab5: Recipe Recommender App
Date Created: 11/03/2026
Last Modification Date: 17/03/2026

# Description
This project is a Recipe Recommender App that suggests recipes based on ingredients entered by the user, along with optional dietary preferences, intolerances, cuisine, meal type, and maximum cooking time. The goal of the application is to provide a more personalized recipe search experience by filtering recipe results according to user needs and available ingredients.

# API Used
- Spoonacular API
Used to fetch recipe recommendations and recipe details based on the user’s selected ingredients and filters.

# Technologies Being Used
- HTML5
- CSS3
- Node.js
- JavaScript
- Netlify Functions
- Vitest for unit testing
- Spoonacular API for recipe data
- Netlify for deployment

# Unit Testing
I used unit testing to verify that important components of the application worked as expected.

The following components were tested:
- Client helper functions in `app.js`
  - building the payload from form data
  - rendering an empty state when no recipes are returned
  - building a recipe card correctly
- Shared utility functions in `filters.js`
  - ingredient normalization
  - request validation
  - query-string generation
  - summary cleaning
- Server function in `recommend.js`
  - rejecting invalid HTTP methods
  - rejecting invalid payloads
  - returning fallback behavior when the API key is missing
  - returning mapped live recipe data when the external API call succeeds

# Gitlab 
GitLab URL: https://git.cs.dal.ca/mehra/csci-3172.git
