/**
 * Generates a consistent background color based on a string (e.g., username or email).
 */
export const stringToColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    const colors = [
        '#673AB7', // Deep Purple
        '#3F51B5', // Indigo
        '#2196F3', // Blue
        '#03A9F4', // Light Blue
        '#00BCD4', // Cyan
        '#009688', // Teal
        '#4CAF50', // Green
        '#8BC34A', // Light Green
        '#CDDC39', // Lime
        '#FF9800', // Orange
        '#FF5722', // Deep Orange
        '#F44336', // Red
        '#E91E63', // Pink
        '#9C27B0', // Purple
    ];

    const index = Math.abs(hash) % colors.length;
    return colors[index];
};
