// 

const btn = document.getElementById("findBtn");
const cafes = document.getElementById("cafes");

const country = document.getElementById("country");
const state = document.getElementById("state");
const city = document.getElementById("city");
const latitude = document.getElementById("latitude");
const longitude = document.getElementById("longitude");

const loading = document.getElementById("loading");

btn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(loadCafe, showError);
});

async function loadCafe(position){

    loading.style.display = "block";

    cafes.innerHTML = "";

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    console.log("Browser Latitude:", lat);
    console.log("Browser Longitude:", lon);

    latitude.textContent = lat.toFixed(6);
    longitude.textContent = lon.toFixed(6);

    try{
        const locationResponse = await fetch(
            `/api/location?lat=${lat}&lon=${lon}`
        );
        const locationData = await locationResponse.json();

        if(locationData.features.length > 0){

            const place = locationData.features[0].properties;

            country.textContent = place.country || "-";
            state.textContent = place.state || "-";
            city.textContent =
                place.city ||
                place.county ||
                place.town ||
                place.village ||
                "-";
        }

        const response = await fetch(`/api/cafes?lat=${lat}&lon=${lon}`);

        const data = await response.json();

        loading.style.display = "none";

        if(!Array.isArray(data) || data.length===0){

            cafes.innerHTML = `
                <h2 style="text-align:center;color:#ff4f87;">
                    No cafes found nearby.
                </h2>
            `;

            return;
        }

        data.forEach(cafe=>{

            const name =
                cafe.properties.name ||
                "Unnamed Cafe";

            const address =
                cafe.properties.formatted ||
                "Address not available";

            const distance =
                cafe.properties.distance || "-";

            const postcode =
                cafe.properties.postcode || "-";

            const street =
                cafe.properties.street || "-";

            const maps =
                `https://www.google.com/maps/search/?api=1&query=${cafe.properties.lat},${cafe.properties.lon}`;

            const card=document.createElement("div");

            card.className="card";
                        card.innerHTML = `
                <h2>☕ ${name}</h2>

                <p>
                    <strong>📍 Address:</strong><br>
                    ${address}
                </p>

                <p>
                    <strong>🛣️ Street:</strong>
                    ${street}
                </p>

                <p>
                    <strong>📮 Postal Code:</strong>
                    ${postcode}
                </p>

                <p>
                    <strong>📏 Distance:</strong>
                    ${distance} meters
                </p>

                <a href="${maps}" target="_blank">
                    Open in Google Maps
                </a>
            `;

            cafes.appendChild(card);

        });

    }catch(error){

        console.error(error);

        loading.style.display = "none";

        cafes.innerHTML = `
            <h2 style="text-align:center;color:red;">
                Unable to load nearby cafes.
            </h2>
        `;

    }

}

function showError(error){

    loading.style.display = "none";

    switch(error.code){

        case error.PERMISSION_DENIED:
            alert("Location permission denied.");
            break;

        case error.POSITION_UNAVAILABLE:
            alert("Location unavailable.");
            break;

        case error.TIMEOUT:
            alert("Location request timed out.");
            break;

        default:
            alert("Unable to retrieve your location.");
    }

}