export function getInitials(fullName) {
    if (!fullName.trim()) {
        return;
    };

    const fullNameSplited = fullName.split(" ");
    const firstLetter = fullNameSplited[0].split("")[0].toUpperCase();
    const secondLetter = fullNameSplited.length > 1 ? fullNameSplited[1].split("")[0].toUpperCase() : "";
    const result = `${firstLetter}${secondLetter ? secondLetter : ""}`

    return result;
};