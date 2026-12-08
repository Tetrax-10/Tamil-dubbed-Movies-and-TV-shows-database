const Utils = (() => {
    function isSameTitle(title1, title2) {
        if (typeof title1 !== "string" || typeof title2 !== "string") {
            return false
        }

        const levenshteinDistance = (a, b) => {
            const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))

            for (let i = 0; i <= a.length; i++) {
                dp[i][0] = i
            }

            for (let j = 0; j <= b.length; j++) {
                dp[0][j] = j
            }

            for (let i = 1; i <= a.length; i++) {
                for (let j = 1; j <= b.length; j++) {
                    const cost = a[i - 1] === b[j - 1] ? 0 : 1

                    dp[i][j] = Math.min(
                        dp[i - 1][j] + 1, // deletion
                        dp[i][j - 1] + 1, // insertion
                        dp[i - 1][j - 1] + cost // substitution
                    )
                }
            }

            return dp[a.length][b.length]
        }

        const normalize = (title) => {
            return (
                title
                    .toLowerCase()

                    // & -> and
                    .replace(/&/g, " and ")

                    // Roman numerals -> Arabic numbers
                    .replace(/\biii\b/g, "3")
                    .replace(/\bii\b/g, "2")
                    .replace(/\biv\b/g, "4")
                    .replace(/\bvi\b/g, "6")
                    .replace(/\bv\b/g, "5")
                    .replace(/\bi\b/g, "1")

                    // Apostrophes don't create a word boundary
                    // Medusa's -> Medusas
                    .replace(/['’]/g, "")

                    // punctuation/separators -> spaces
                    // Special Ops -> Special Ops
                    // Saga: Curse -> Saga Curse
                    // Sex/Life -> Sex Life
                    // Sai-yuk -> Sai yuk
                    .replace(/[^a-z0-9]+/g, " ")

                    // normalize whitespace
                    .trim()
                    .split(/\s+/)
            )
        }

        const words1 = normalize(title1)
        const words2 = normalize(title2)

        // IMPORTANT:
        // Different number of words = don't fuzzy-match them.
        if (words1.length !== words2.length) {
            return false
        }

        // Compare each individual word.
        // Allows tiny spelling mistakes, but not major differences.
        for (let i = 0; i < words1.length; i++) {
            const a = words1[i]
            const b = words2[i]

            if (a === b) {
                continue
            }

            // Allow only very small spelling differences.
            const distance = levenshteinDistance(a, b)

            // One-character difference for short/normal words.
            if (distance > 1) {
                return false
            }

            // Don't allow a 1-character difference on extremely short words.
            // e.g. "a" vs "x"
            if (Math.min(a.length, b.length) <= 2) {
                return false
            }
        }

        return true
    }

    return {
        isSameTitle: isSameTitle,
    }
})()

export default Utils
