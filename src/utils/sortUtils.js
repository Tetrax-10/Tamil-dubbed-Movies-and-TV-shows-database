import chalk from "chalk"
import Shared from "../shared/shared.js"
import Glob from "./glob.js"

const SortUtils = (() => {
    function customSortArray(a, b) {
        const isaiDubDb = Glob.get.json(Shared.isaiDub.path.db)
        const imdbAddTitles = Glob.get.json(Shared.imdb.path.addTitles)
        const allTitles = isaiDubDb.concat(Object.keys(imdbAddTitles))

        const indexA = allTitles.indexOf(a)
        const indexB = allTitles.indexOf(b)

        if (indexA === -1 && indexB === -1) {
            return 0
        } else if (indexA === -1) {
            return 1
        } else if (indexB === -1) {
            return -1
        }

        return indexA - indexB
    }

    function customSortObject(object) {
        return Object.fromEntries(Object.entries(object).sort((a, b) => customSortArray(a[0], b[0])))
    }

    function customSortFolders() {
        if (!Shared.args.sort) return

        const isaiDubDbCorrectTitleNames = Glob.get.json(Shared.isaiDub.path.correctTitleNames)
        const isaiDubDbRemoveTitles = Glob.get.json(Shared.isaiDub.path.removeTitles)

        const imdb = Glob.get.json(Shared.imdb.path.db)
        const imdbCache = Glob.get.json(Shared.imdb.path.cache)
        const imdbListIdCache = Glob.get.json(Shared.imdb.path.listIdCache)
        const imdbUnavailableTitles = Glob.get.json(Shared.imdb.path.unavailableTitles)

        Glob.write.json(Shared.isaiDub.path.correctTitleNames, customSortObject(isaiDubDbCorrectTitleNames))
        Glob.write.json(Shared.isaiDub.path.removeTitles, isaiDubDbRemoveTitles.sort())

        Glob.write.json(Shared.imdb.path.db, customSortObject(imdb))
        Glob.write.json(Shared.imdb.path.cache, customSortObject(imdbCache))
        Glob.write.json(Shared.imdb.path.listIdCache, customSortObject(imdbListIdCache))
        Glob.write.json(Shared.imdb.path.unavailableTitles, imdbUnavailableTitles.sort(customSortArray))

        console.log(chalk.blue("Files inside /out and /public folders are sorted.\n"))
    }

    return {
        customSortArray: customSortArray,
        customSortObject: customSortObject,
        customSortFolders: customSortFolders,
    }
})()

export default SortUtils
