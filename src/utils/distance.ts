 export function calculateDistance(
    studentLatitude: number,
    studentLongitude: number,
    lectureLatitude: number,
    lectureLongitude: number
): number {

    const earthRadius = 6371000;

    const lat1 =
        studentLatitude * Math.PI / 180;

    const lat2 =
        lectureLatitude * Math.PI / 180;

    const deltaLat =
        (lectureLatitude - studentLatitude)
        * Math.PI / 180;

    const deltaLon =
        (lectureLongitude - studentLongitude)
        * Math.PI / 180;

    const a =
        Math.sin(deltaLat / 2) ** 2 +
        Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(deltaLon / 2) ** 2;

    const c =
        2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

    return earthRadius * c;
}