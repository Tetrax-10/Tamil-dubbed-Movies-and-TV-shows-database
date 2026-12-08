import chalk from "chalk"
import ImdbScraper from "../helper/imdbScraper.js"
import Shared from "../shared/shared.js"
import Glob from "./glob.js"
import SortUtils from "./sortUtils.js"
import Utils from "./utils.js"

const ImdbUtils = (() => {
    function processImdb({ forceRun = false } = {}) {
        if (!(Shared.args.process && Shared.args.database) && !forceRun) return

        console.log(chalk.blue("Processing IMDB..."))

        const imdb = Glob.get.json(Shared.imdb.path.db)
        const imdbCache = Glob.get.json(Shared.imdb.path.cache)
        const imdbAddTitles = Glob.get.json(Shared.imdb.path.addTitles)
        const isaiDubDb = Glob.get.json(Shared.isaiDub.path.db)

        for (const titleKey in imdb) {
            // replaces imdb data with cached data from public/imdb/cache.json
            if (imdbCache.hasOwnProperty(titleKey)) {
                imdb[titleKey] = imdbCache[titleKey]
            }
        }

        // sorts and filters titles that are not present in IsaiDub database including manually added titles
        const sortedAndFiltered = {}
        for (const title of isaiDubDb) {
            if (imdb.hasOwnProperty(title)) {
                sortedAndFiltered[title] = imdb[title]
            }
        }

        // adds titles that are manually added in public/imdb/addTitles.json
        for (const titleKey in imdbAddTitles) {
            sortedAndFiltered[titleKey] = imdbAddTitles[titleKey]
        }

        Glob.write.json(Shared.imdb.path.db, sortedAndFiltered)

        console.log(chalk.blue("Done\n"))
    }

    async function reScrapeUnavailableTitles() {
        if (!Shared.args.refetch) return

        const imdb = Glob.get.json(Shared.imdb.path.db)
        const imdbCache = Glob.get.json(Shared.imdb.path.cache)
        const imdbAddTitles = Glob.get.json(Shared.imdb.path.addTitles)
        const imdbUnavailableTitles = Glob.get.json(Shared.imdb.path.unavailableTitles)

        const reScrapableTitles = []

        for (const titleKey in imdb) {
            const [imdbName, imdbYear, imdbId] = imdb[titleKey]
            if (
                (imdbName === null || imdbYear === null || imdbId === null) &&
                !imdbCache.hasOwnProperty(titleKey) &&
                !imdbAddTitles.hasOwnProperty(titleKey) &&
                !imdbUnavailableTitles.includes(titleKey)
            ) {
                reScrapableTitles.push(titleKey)
            }
        }

        if (reScrapableTitles.length) {
            console.log(chalk.blue("Refetching unavailable titles from IMDB\n"))

            const reScrapedTitles = await ImdbScraper.scrape.titles({ titles: reScrapableTitles, log: true })

            for (const title of reScrapableTitles) {
                imdb[title] = reScrapedTitles[title]
            }

            console.log(chalk.blue(`\nRefetched ${Object.keys(reScrapedTitles).length} unavailable titles\n`))

            Glob.write.json(Shared.imdb.path.db, imdb)

            processImdb({ forceRun: true })
        }
    }

    async function updateImdb() {
        if (!(Shared.args.update && Shared.args.database)) return

        console.log(chalk.blue("IMDB: Checking for updates from IsaiDub DB..."))

        const imdb = Glob.get.json(Shared.imdb.path.db)
        const isaiDubDb = Glob.get.json(Shared.isaiDub.path.db)

        const latestIsaiDubTitles = []

        // gets only latest titleKeys from isaiDubDb
        for (const titleKey of isaiDubDb) {
            if (!imdb.hasOwnProperty(titleKey)) {
                latestIsaiDubTitles.push(titleKey)
            }
        }

        if (latestIsaiDubTitles.length) {
            console.log(chalk.blue("Fetching new IMDB titles from IsaiDub database\n"))

            const latestImdbTitles = await ImdbScraper.scrape.titles({ titles: latestIsaiDubTitles, log: true })

            // adds new title's data to IMDB
            for (const title of latestIsaiDubTitles) {
                imdb[title] = latestImdbTitles[title]
            }

            Glob.write.json(Shared.imdb.path.db, imdb)

            console.log(chalk.blue(`\nFetched ${Object.keys(latestImdbTitles).length} new titles\n`))

            processImdb({ forceRun: true })
        } else {
            console.log(chalk.blue("No new titles to update IMDB"))
        }
    }

    function createMismatchedImdb({ forceRun = false } = {}) {
        if (!Shared.args.mismatch && !forceRun) return

        console.log(chalk.blue("Checking mismatched Imdb data..."))

        const imdb = Glob.get.json(Shared.imdb.path.db)
        const imdbUnavailableTitles = Glob.get.json(Shared.imdb.path.unavailableTitles)
        const isaiDubDbCorrectTitleNames = Glob.get.json(Shared.isaiDub.path.correctTitleNames)

        const imdbMismatched = {}

        let autoCorrectedTitlesCount = 0
        for (const titleKey in imdb) {
            let name, year
            const [imdbName, imdbYear, imdbId] = imdb[titleKey]

            // gets correct title name and year if not found it just splits the key with "|"
            if (isaiDubDbCorrectTitleNames.hasOwnProperty(titleKey)) {
                ;[name, year] = isaiDubDbCorrectTitleNames[titleKey].split("|")
            } else {
                ;[name, year] = titleKey.split("|")
            }

            const isTitlesNotFoundOnImdb = imdbUnavailableTitles.includes(titleKey)

            // filters mismatched title key and values
            if (isTitlesNotFoundOnImdb || (name === imdbName && year === imdbYear)) {
                continue
            } else {
                const isSameTitle = Utils.isSameTitle(name, imdbName)

                const yearNum = parseInt(year, 10)
                const imdbYearNum = parseInt(imdbYear, 10)

                if (imdbId && isSameTitle && [imdbYearNum, imdbYearNum - 1, imdbYearNum + 1].includes(yearNum)) {
                    isaiDubDbCorrectTitleNames[titleKey] = `${imdbName}|${imdbYear}`
                    autoCorrectedTitlesCount++
                } else {
                    imdbMismatched[titleKey] = imdb[titleKey]
                }
            }
        }

        // always run to sort this file
        Glob.write.json(Shared.isaiDub.path.correctTitleNames, SortUtils.customSortObject(isaiDubDbCorrectTitleNames))

        if (Object.keys(imdbMismatched).length) {
            Glob.write.json(Shared.imdb.path.mismatched, imdbMismatched)
            console.log(chalk.red("Mismatched data found !!!\n"))

            if (autoCorrectedTitlesCount) {
                console.log(chalk.blue(`Auto corrected ${autoCorrectedTitlesCount} titles.\n`))
            }

            return imdbMismatched
        } else {
            Glob.delete(Shared.imdb.path.mismatched)
            console.log(chalk.blue("No mismatched data\n"))
            return null
        }
    }

    function mergeMismatchedImdb({ forceRun = false } = {}) {
        if (!Shared.args.mergeMismatch && !forceRun) return

        console.log(chalk.blue("Merging manually reviewed mismatched database into IMDb database...\n"))

        const imdb = Glob.get.json(Shared.imdb.path.db)
        const imdbCache = Glob.get.json(Shared.imdb.path.cache)
        const imdbMismatched = Glob.get.json(Shared.imdb.path.mismatched)
        const imdbUnavailableTitles = Glob.get.json(Shared.imdb.path.unavailableTitles)

        const isaiDubDbRemoveTitles = Glob.get.json(Shared.isaiDub.path.removeTitles)
        const isaiDubDbCorrectTitleNames = Glob.get.json(Shared.isaiDub.path.correctTitleNames)

        const imdbMismatchedCount = Object.keys(imdbMismatched).length

        let duplicateCount = 0
        let mergeCount = 0
        for (const titleKey in imdbMismatched) {
            const [name, year] = titleKey.split("|")
            const [imdbMismatchedName, imdbMismatchedYear, imdbMismatchedId] = imdbMismatched[titleKey]
            const isCached = imdbCache.hasOwnProperty(titleKey)

            // handle false value
            if (!imdbMismatchedId) {
                if (imdbMismatchedId === "") {
                    isaiDubDbRemoveTitles.push(titleKey)
                } else {
                    // if imdbId is null
                    imdb[titleKey] = imdbMismatched[titleKey]
                    if (isCached) imdbCache[titleKey] = imdbMismatched[titleKey]
                    imdbUnavailableTitles.push(titleKey)
                }

                delete imdbMismatched[titleKey]
                mergeCount++
                continue
            }

            // check for duplicate
            const titleKeysForImdbId = Object.entries(imdb)
                .filter(([, value]) => value[2] === imdbMismatchedId)
                .map(([key]) => key)
            const isDuplicate = titleKeysForImdbId.length && (titleKeysForImdbId.length > 1 || titleKeysForImdbId[0] !== titleKey)
            if (isDuplicate) {
                console.log(chalk.yellow(`Found duplicate => ${titleKey}: ${imdbMismatched[titleKey]}`))
                duplicateCount++
                continue
            }

            imdb[titleKey] = imdbMismatched[titleKey]
            if (isCached) imdbCache[titleKey] = imdbMismatched[titleKey]
            if (!(name === imdbMismatchedName && year === imdbMismatchedYear)) {
                isaiDubDbCorrectTitleNames[titleKey] = `${imdbMismatchedName}|${imdbMismatchedYear}`
            }
            delete imdbMismatched[titleKey]
            mergeCount++
        }

        if (mergeCount) {
            const setIsaiDubDbRemoveTitles = Array.from(new Set(isaiDubDbRemoveTitles))
            const setImdbUnavailableTitles = Array.from(new Set(imdbUnavailableTitles))

            Glob.write.json(Shared.imdb.path.db, SortUtils.customSortObject(imdb))
            Glob.write.json(Shared.imdb.path.cache, SortUtils.customSortObject(imdbCache))
            Glob.write.json(Shared.imdb.path.mismatched, imdbMismatched)
            Glob.write.json(Shared.imdb.path.unavailableTitles, setImdbUnavailableTitles.sort(SortUtils.customSortArray))

            Glob.write.json(Shared.isaiDub.path.removeTitles, setIsaiDubDbRemoveTitles.sort())
            Glob.write.json(Shared.isaiDub.path.correctTitleNames, SortUtils.customSortObject(isaiDubDbCorrectTitleNames))

            if (duplicateCount) console.log(chalk.yellow(`\nFound ${duplicateCount} duplicates while merging.`))
            console.log(chalk.blue(`\nMerged ${mergeCount}/${imdbMismatchedCount} manually reviewed mismatched data into IMDb database.\n`))
        }
    }

    function updateImdbCache() {
        if (!(Shared.args.update && Shared.args.cache)) return

        processImdb({ forceRun: true })

        const mismatchedData = createMismatchedImdb({ forceRun: true })

        const isaiDubDb = Glob.get.json(Shared.isaiDub.path.db)
        const imdb = Glob.get.json(Shared.imdb.path.db)

        const imdbCache = Glob.get.json(Shared.imdb.path.cache)
        const imdbAddTitles = Glob.get.json(Shared.imdb.path.addTitles)
        const imdbUnavailableTitles = Glob.get.json(Shared.imdb.path.unavailableTitles)
        const isaiDubDbCorrectTitleNames = Glob.get.json(Shared.isaiDub.path.correctTitleNames)

        let isCachedDbUpdated = false

        console.log(chalk.blue("Checking for cacheable data...\n"))

        // adds new cacheable data to existing IMDB cache
        for (const titleKey in imdb) {
            if (!(imdbCache.hasOwnProperty(titleKey) || imdbAddTitles.hasOwnProperty(titleKey) || imdbUnavailableTitles.includes(titleKey) || mismatchedData?.hasOwnProperty(titleKey))) {
                let name, year
                const [imdbName, imdbYear] = imdb[titleKey]

                // gets correct title name and year if not found it just splits the key with "|"
                if (isaiDubDbCorrectTitleNames.hasOwnProperty(titleKey)) {
                    ;[name, year] = isaiDubDbCorrectTitleNames[titleKey].split("|")
                } else {
                    ;[name, year] = titleKey.split("|")
                }

                if (name === imdbName && year === imdbYear) {
                    imdbCache[titleKey] = imdb[titleKey]
                }

                console.log(chalk.green(`add: ${titleKey}`))
                isCachedDbUpdated = true
            }
        }

        // removes titles that are not present in isaiDubDb
        for (const titleKey in imdbCache) {
            if (!isaiDubDb.includes(titleKey) && !imdbAddTitles.hasOwnProperty(titleKey)) {
                delete imdbCache[titleKey]

                console.log(chalk.red(`remove: ${titleKey}`))
                isCachedDbUpdated = true
            }
        }

        // adds titles that are manually added in public/imdb/addTitles.json
        for (const titleKey in imdbAddTitles) {
            const initImdbCacheLength = Object.keys(imdbCache).length
            imdbCache[titleKey] = imdbAddTitles[titleKey]
            if (initImdbCacheLength < Object.keys(imdbCache).length) isCachedDbUpdated = true
        }

        if (isCachedDbUpdated) {
            // sorts updated IMDB cache and saves it
            Glob.write.json(Shared.imdb.path.cache, SortUtils.customSortObject(imdbCache))
            console.log(chalk.blue("\nIMDB cache updated\n"))
        } else {
            console.log(chalk.blue("No new data to update IMDB cache\n"))
        }
    }

    function createImdbCsvExport() {
        if (!Shared.args.csv) return

        console.log(chalk.blue("Creating CSV export file for Imdb ids..."))

        const imdb = Glob.get.json(Shared.imdb.path.db)
        let csvContent = "Const\n"

        // eslint-disable-next-line no-unused-vars
        for (const [, , imdbId] of Object.values(imdb)) {
            if (imdbId) csvContent += `${imdbId}\n`
        }

        Glob.write.file(Shared.imdb.path.csv, csvContent)

        console.log(chalk.blue("Done\n"))
    }

    return {
        db: {
            process: processImdb,
            update: updateImdb,
            createMismatched: createMismatchedImdb,
            mergeMismatched: mergeMismatchedImdb,
        },
        cache: {
            update: updateImdbCache,
        },
        misc: {
            reScrapeUnavailableTitles: reScrapeUnavailableTitles,
            createCsvExport: createImdbCsvExport,
        },
    }
})()

export default ImdbUtils
