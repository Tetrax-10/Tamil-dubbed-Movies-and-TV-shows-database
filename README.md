# Tamil dubbed Movies and TV shows database

A automated script that extracts Tamil dubbed Movies and TV shows information from IsaiDub website.

</br>

### This database is available as list in [IMDb](https://www.imdb.com/list/ls523475654/), [TMDB](https://www.themoviedb.org/list/8301936), [Letterboxd](https://letterboxd.com/raghavan_rave/list/all-tamil-dubbed-movies-and-tv-shows/)

> [!IMPORTANT]
> IMDb list contains all the titles, TMDB list lacks ~3% of the titles, Letterboxd list lacks ~5% of the titles.

</br>

# Usage

## 1. Update Shared Variables

-   Make sure all variables in `src/shared/shared.js` are up to date and correct. You will need basic understanding of JavaScript and OS paths.

## 2. Update Source Databases

Run the following commands in order:

```bash
npm run update-isaiDub
npm run update-imdb
npm run update-imdb-cache
```

## 3. Resolve IMDb Mismatched Titles

1. Check `out/user/IMDB Mismatched Titles.json` for the latest mismatches.
2. If mismatches are found, edit the file accordingly.

    **Important:**

    - If a movie is **not available on IMDb**, set its value to:
        ```json
        [null, null, null]
        ```
    - If you want to **remove a title** because it might be a duplicate, set its value to:
        ```json
        ["", "", ""]
        ```

3. Run the following commands:

    ```bash
    npm run mergeMismatched-imdb
    npm run process-isaiDub
    npm run process-imdb
    npm run createMismatched-imdb
    ```

4. Check `IMDB Mismatched Titles.json` again.

5. If mismatches are still found, repeat this step until there are no remaining mismatches.

6. Once all mismatches are resolved, run:

    ```bash
    npm run update-imdb-cache
    ```

## 4. Resolve IMDB Duplicate Titles

1. Just follow [Resolve IMDb Mismatched Titles](#3-resolve-imdb-mismatched-titles) instructions but instead of running `npm run mergeMismatched-imdb`. Run:

    ```
    npm run mergeDuplicate-imdb
    ```

## 5. Remove Unwanted Titles (Optional)

If you need to remove duplicate titles or unwanted content (e.g. Indian content, episodes, etc.):

-   **Do not remove titles directly from `out/imdb/db.json`.**
-   Instead, add their keys to the `public/isaiDub/removeTitles.json` array.

After making the changes, run:

```bash
npm run process-isaiDub
npm run update-imdb-cache
```

## 6. Edit Cached Movie Information (Optional)

If you want to modify the IMDb ID, movie name, or release year of an already-cached movie:

-   **Do not edit `out/imdb/db.json` directly.**
-   Instead, make the changes in `public/imdb/cache.json`.

Then run:

```bash
npm run process-imdb
```

## 7. Sort the Public Folder

Run:

```bash
npm run sort-public-folder
```

## 8. Generate the IMDb CSV

Run:

```bash
npm run createCsv-imdb
```

## 9. Import into IMDb List Importer

1. Copy the latest generated CSV data.
2. Paste it into the [IMDb List Importer userscript](https://greasyfork.org/en/scripts/23584-imdb-list-importer).
3. Select **Insert in the Beginning**.

## 10. Update Letterboxd

1. Export your IMDb list as a CSV file.
2. Delete the old titles from your Letterboxd list.
3. Import the downloaded CSV into Letterboxd.

## 11. Cleanup

1. Delete all JSON files inside `./out/user/` folder.
