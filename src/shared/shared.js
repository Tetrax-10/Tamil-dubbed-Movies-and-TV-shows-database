import path from "path"

const Shared = {
    args: {}, // auto generated program arguments
    puppeteer: {
        path: {
            executable: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
            data: path.join(process.env.LOCALAPPDATA, "/PuppeteerEdge"),
        },
    },
    isaiDub: {
        url: {
            main: "https://isaidub.green/",
            sub: {
                daily: "/movie/tamil-dubbed-movies-download",
                yearly: (year) => `/tamil-${year}-dubbed-movies`,
                alphabetical: "/tamil-atoz-dubbed-movies",
            },
        },
        selector: {
            titleName: "body > div > .folder > a",
            pageNum: "body .pagination a[title*='Page ']",
        },
        path: {
            folder: {
                raw: "./out/isaiDub/raw",
            },
            db: "./out/isaiDub/db.json",
            correctTitleNames: "./public/isaiDub/correctTitleNames.json",
            removeTitles: "./public/isaiDub/removeTitles.json",
            duplicateTitle: "./out/user/IsaiDub Duplicate Titles.json",
            raw: {
                daily: "./out/isaiDub/raw/dailyDb.json",
                yearly: "./out/isaiDub/raw/yearlyDb.json",
                alphabetical: "./out/isaiDub/raw/alphabeticalDb.json",
                concatedDb: "./out/isaiDub/raw/concatedDb.json",
            },
        },
    },
    imdb: {
        selector: {
            titleName: "section[data-testid='find-results-section-title'] div.ipc-title--title >  a[href*='/title/tt']",
            year: "section[data-testid='find-results-section-title'] div.cli-title-metadata > ul > li:first-child",
            list: {
                firstTitleElement: "section.ipc-page-section div.ipc-title--title >  a[href*='/title/tt'] > h3",
                positionInput: "input.element-position-input",
                saveListOrderButton: "a.lister-save-order",
                selectAllCheckbox: "input#list-edit-select-all-items",
                deleteButton: "button[data-testid='list-edit-delete-items']",
                confirmDeleteButton: "button[data-testid='dlp-delete-btn']",
            },
        },
        path: {
            folder: "./out/imdb",
            db: "./out/imdb/db.json",
            mismatched: "./out/user/IMDB Mismatched Titles.json",
            addTitles: "./public/imdb/addTitles.json",
            unavailableTitles: "./public/imdb/unavailableTitles.json",
            cache: "./public/imdb/cache.json",
            listIdCache: "./public/imdb/listIdCache.json",
            csv: path.join(process.env.USERPROFILE, "/Downloads/imdb.csv"),
            duplicateTitle: "./out/user/IMDB Duplicate Titles.json",
        },
        listId: "ls523475654",
    },
    tmdb: {
        path: {
            folder: "./out/tmdb",
            db: "./out/tmdb/db.json",
            cache: "./public/tmdb/cache.json",
            unavailableTitles: "./out/user/TMDB Unavailable Titles.json",
        },
        listId: "8301936",
    },
}

export default Shared
