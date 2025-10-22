export const parseDateTime = (dateTimeString: string) => {
    try {
        if (!dateTimeString) {
            return '';
        }
        const dateObject = new Date(dateTimeString);
        if (isNaN(dateObject.getTime())) {
            throw new Error("Invalid date string");
        }
        const date = dateObject.toISOString().split("T")[0];
        const time = dateObject.toTimeString().split(" ")[0];
        const timezone = dateObject.toTimeString().split(" ")[1] || "UTC";

        return `${time} ${date} (${timezone})`;
    } catch (error) {
        if (error instanceof Error) {
            console.error("Error parsing date string:", error.message);
        } else {
            console.error("Error parsing date string:", error);
        }
        return "";
    }
};