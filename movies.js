// Get a free key from https://www.omdbapi.com/apikey.aspx
// Paste your key between the quotation marks below.
const API_KEY = "PASTE_YOUR_OMDB_API_KEY_HERE";

const movieForm = document.getElementById("movieForm");
const movieInput = document.getElementById("movieInput");
const movieMessage = document.getElementById("movieMessage");
const movieResults = document.getElementById("movieResults");

movieForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const searchText = movieInput.value.trim();
  if (searchText === "") {
    movieMessage.textContent = "Please enter a movie name.";
    return;
  }

  if (API_KEY === "PASTE_YOUR_OMDB_API_KEY_HERE") {
    movieMessage.textContent = "Add your free OMDb API key in movies.js before searching.";
    return;
  }

  movieMessage.textContent = "Searching movies...";
  movieResults.innerHTML = "";

  try {
    const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(searchText)}&type=movie`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Unable to contact the movie service.");

    const data = await response.json();
    if (data.Response === "False") throw new Error(data.Error || "No movies found.");

    // Get extra details for each movie, including its IMDb rating and release date.
    const detailedMovies = await Promise.all(data.Search.map(async function(movie) {
      const detailUrl = `https://www.omdbapi.com/?apikey=${API_KEY}&i=${movie.imdbID}`;
      const detailResponse = await fetch(detailUrl);
      if (!detailResponse.ok) throw new Error("Could not load movie details.");
      return await detailResponse.json();
    }));

    movieMessage.textContent = `Search results for "${searchText}"`;

    detailedMovies.forEach(function(movie) {
      const poster = movie.Poster !== "N/A"
        ? movie.Poster
        : "https://placehold.co/300x450?text=No+Poster";

      const card = document.createElement("article");
      card.className = "movie-card";
      card.innerHTML = `
        <img src="${poster}" alt="Poster of ${movie.Title}">
        <h3>${movie.Title}</h3>
        <p>Release: ${movie.Released || movie.Year}</p>
        <p>IMDb rating: ${movie.imdbRating || "Not available"}</p>
        <p>Genre: ${movie.Genre || "Not available"}</p>
      `;
      movieResults.appendChild(card);
    });
  } catch (error) {
    movieMessage.textContent = error.message;
  }
});
