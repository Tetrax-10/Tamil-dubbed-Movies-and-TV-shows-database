import fs from "fs"
import path from "path"
import prettier from "prettier"

const Glob = (() => {
    const prettierConfig = getJsonObject("./.prettierrc.json")

    function fsExists(paths) {
        if (typeof paths === "object") {
            const availablePaths = []
            for (const pathName of paths) {
                if (fs.existsSync(pathName)) availablePaths.push(pathName)
            }
            return availablePaths
        }
        return fs.existsSync(paths)
    }

    function createFolder(folderPath) {
        if (!fsExists(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true })
        }
    }

    function getFileContents(filePath) {
        return fs.readFileSync(filePath, "utf-8")
    }

    function getJsonObject(filePath) {
        try {
            return JSON.parse(getFileContents(filePath))
        } catch (err) {
            return null
        }
    }

    function formatContent(content, type, options = {}) {
        return prettier.format(content, {
            parser: type,
            ...prettierConfig,
            ...options,
        })
    }

    function formatJson(object, options = {}) {
        return formatContent(JSON.stringify(object), "json", options).slice(0, -1)
    }

    function writeJSON(filePath, object) {
        const folderPath = path.dirname(filePath)
        createFolder(folderPath)
        fs.writeFileSync(filePath, formatJson(object))
    }

    function writeFile(filePath, content) {
        const folderPath = path.dirname(filePath)
        createFolder(folderPath)
        fs.writeFileSync(filePath, content)
    }

    function deleteFile(filePath) {
        try {
            fs.unlinkSync(filePath)
            return true
        } catch (err) {
            return false
        }
    }

    return {
        create: {
            folder: createFolder,
        },
        get: {
            fileContents: getFileContents,
            json: getJsonObject,
        },
        write: {
            file: writeFile,
            json: writeJSON,
        },
        exists: fsExists,
        delete: deleteFile,
        formatJson: formatJson,
    }
})()

export default Glob
