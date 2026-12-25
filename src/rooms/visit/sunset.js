// Sunset over San Luis, worked out from the date alone (NOAA solar equations).
// Accurate to about a minute for a level horizon. Costa Rica keeps UTC-6 all year.
const LATITUDE = 10.28;
const LONGITUDE = -84.8;
const OFFSET = -360; // minutes from UTC
const rad = Math.PI / 180;

export function sunsetAt(iso) {
  let minutes = 18 * 60;
  // The sun moves a little during the day, so the second pass uses its position at dusk.
  for (let pass = 0; pass < 2; pass += 1) {
    const days = (Date.parse(`${iso}T00:00:00Z`) + (minutes - OFFSET) * 60_000) / 86_400_000 + 2440587.5;
    const t = (days - 2451545) / 36525;
    const mean = 280.46646 + t * (36000.76983 + t * 0.0003032);
    const anomaly = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * rad;
    const orbit = 0.016708634 - t * 0.000042037;
    const centre = Math.sin(anomaly) * (1.914602 - 0.004817 * t) + Math.sin(2 * anomaly) * 0.019993;
    const node = (125.04 - 1934.136 * t) * rad;
    const longitude = (mean + centre - 0.00569 - 0.00478 * Math.sin(node)) * rad;
    const tilt = (23.439291 - 0.0130042 * t + 0.00256 * Math.cos(node)) * rad;
    const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude));
    const y = Math.tan(tilt / 2) ** 2;
    const l = mean * rad;
    const equation = 4 / rad * (y * Math.sin(2 * l) - 2 * orbit * Math.sin(anomaly)
      + 4 * orbit * y * Math.sin(anomaly) * Math.cos(2 * l) - 0.5 * y * y * Math.sin(4 * l)
      - 1.25 * orbit * orbit * Math.sin(2 * anomaly));
    const hour = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LATITUDE * rad) * Math.cos(declination))
      - Math.tan(LATITUDE * rad) * Math.tan(declination)) / rad;
    minutes = 720 - 4 * LONGITUDE - equation + OFFSET + 4 * hour;
  }
  const whole = Math.round(minutes);
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}
