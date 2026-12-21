# Tamil dubbed Movies and TV shows database

A script that extracts Tamil dubbed Movies and TV show names from isaiDub website and creates a IMDb csv which can be imported into any supported platforms.

</br>

## This database is available as list in [IMDb](https://www.imdb.com/list/ls523475654/), [TMDB](https://www.themoviedb.org/list/8301936), [Letterboxd](https://letterboxd.com/raghavan_rave/list/all-tamil-dubbed-movies-and-tv-shows/)

> IMDb list contains all titles. TMDB list is missing **~0.78%** of titles, mostly obscure Chinese titles, while Letterboxd list is missing **~4.68%**, primarily TV shows.

</br>

## How to use this with Stremio/Nuvio?

If you use a metadata addon that supports importing external lists from IMDb, TMDB, or Letterboxd, simply import one of the lists into the addon.

**My recommendation:** Use the [TMDB list](https://www.themoviedb.org/list/8301936) with [AIOMetadata](https://github.com/cedya77/aiometadata).

</br>

## How to integrate this into an addon you've developed?

I recommend fetching the [TMDB list](https://www.themoviedb.org/list/8301936) directly using the [TMDB API](https://developer.themoviedb.org/v4/reference/list-details) and provide it as a catalog.

</br>

# How to update the list?

## 1. Update Shared Variables

-   Make sure all variables in `src/shared/shared.js` are up to date and correct. You will need basic understanding of JavaScript and OS paths.

## 2. Update Source Databases

Run the following commands in order:

```bash
npm run update-isaiDub
npm run update-imdb
npm run update-imdb-cache
```

If IMDb asks for captcha, solve it so the script will automatically continue where it left off.

## 3. Resolve IMDb Mismatched Titles (If any present)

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
    npm run createDuplicatesDB-imdb
    npm run createMismatched-imdb
    ```

4. Check `IMDB Mismatched Titles.json` again.

5. If mismatches are still found, repeat this step until there are no remaining mismatches.

6. Once all mismatches are resolved, run:

    ```bash
    npm run update-imdb-cache
    ```

## 4. Resolve IMDB Duplicate Titles (If any present)

1. Just follow [Resolve IMDb Mismatched Titles](#3-resolve-imdb-mismatched-titles) instructions but instead of running `npm run mergeMismatched-imdb`. Run:

    ```
    npm run mergeDuplicate-imdb
    ```

## 5. Remove Unwanted Titles (If you want to)

If you need to remove duplicate titles or unwanted content (e.g. Indian content, episodes, etc.):

-   **Do not remove titles directly from `out/imdb/db.json`.**
-   Instead, add their keys to the `public/isaiDub/removeTitles.json` array.

After making the changes, run:

```bash
npm run process-isaiDub
npm run update-imdb-cache
```

## 6. Edit Cached Movie Information (If you want to)

If you want to modify the IMDb ID, movie name, or release year of an already-cached movie:

-   **Do not edit `out/imdb/db.json` directly.**
-   Instead, make the changes in `public/imdb/cache.json`.

Then run:

```bash
npm run process-imdb
```

## 7. Add a missing title (If you found any)

If you found a title that has Tamil dubbed audio but not available in the database and isaiDub website:

-   Add that title to `public/imdb/addTitles.json` in the specified format

```js
{
    ...
    "title|year" : ["title", "year", "imdbId"]
}
```

Then run:

```bash
npm run update-imdb-cache
```

## 8. Sort the Public Folder

Run:

```bash
npm run sort-folders
```

## 9. Generate the IMDb CSV

Run:

```bash
npm run createCsv-imdb
```

## 10. Import CSV Data into IMDb

1. Install [IMDB List Importer](https://greasyfork.org/en/scripts/610335-imdb-list-importer) userscript.
2. Choose the import method based on how you want to update your IMDb list.

### Import Methods

| Scenario                                                 | What to do                                                                | Select Import Option on the userscript |
| -------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------- |
| **Full update (drastic changes in no particular order)** | Clear the existing list and import the entire `./out/user/imdb.csv` file. | Insert in the Beginning                |
| **Add only latest dubbed titles**                        | Copy only the latest titles from the top of `imdb.csv`.                   | Insert in the Beginning                |
| **Insert titles at a specific position**                 | Import the new title(s) and specify where they should appear.             | Insert in Other Position               |

### While Inserting Titles at a Specific Position

For example, suppose your IMDb list currently looks like this:

**Before:**

```csv
position,Const
99,tt0277555
100,tt1057500
101,tt37267166
102,tt21254710
103,tt34383465
104,tt30850718
```

You want to insert `tt36823912` at position **102**.

1. Enter the following in the userscript's text field:

```text
Const
tt36823912
```

2. Select **Insert in Other Position**.
3. Enter `102` as the target position.
4. Start the import.

**Result:**

| Position | IMDb ID              |
| -------: | -------------------- |
|      101 | tt37267166           |
|  **102** | **tt36823912 (New)** |
|      103 | tt21254710           |
|      104 | tt34383465           |
|      105 | tt30850718           |

All existing titles from position 102 onward will automatically shift down by one position.

**Tip:** To easily find a title's position in `imdb.csv`, remove the first line (`Const`) and open the file in VS Code. The editor's line numbers will then match the corresponding title positions.

## 11. Cleanup

1. Delete all files inside `./out/user/` folder.
