// Windy завантажується лише після явного запиту відвідувача.
document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("#weather-load");
  const placeholder = document.querySelector("#weather-placeholder");
  button?.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.id = "weather-frame";
    frame.className = "h-full w-full border-0";
    frame.title = "Windy: прогноз погоди у Львові";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = 'https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=%C2%B0C&metricWind=km%2Fh&zoom=8&overlay=wind&product=ecmwf&level=surface&lat=49.8413&lon=24.0316&detailLat=49.8413&detailLon=24.0316&marker=true&detail=true';
    placeholder.replaceWith(frame);
  }, { once: true });
});
