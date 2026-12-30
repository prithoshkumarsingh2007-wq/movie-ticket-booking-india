// CineBook India - backend API (plain Node.js, no dependencies)
// Demo project: in-memory store, no real payment, no real theatres.
const http = require("http");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;

const CITIES = [
  ["Madurai","Tamil Nadu"],["Chennai","Tamil Nadu"],["Coimbatore","Tamil Nadu"],["Trichy","Tamil Nadu"],["Salem","Tamil Nadu"],["Tirunelveli","Tamil Nadu"],
  ["Bengaluru","Karnataka"],["Mysuru","Karnataka"],["Mangaluru","Karnataka"],["Hubballi","Karnataka"],
  ["Hyderabad","Telangana"],["Warangal","Telangana"],["Visakhapatnam","Andhra Pradesh"],["Vijayawada","Andhra Pradesh"],["Guntur","Andhra Pradesh"],["Tirupati","Andhra Pradesh"],
  ["Kochi","Kerala"],["Thiruvananthapuram","Kerala"],["Kozhikode","Kerala"],["Thrissur","Kerala"],
  ["Mumbai","Maharashtra"],["Pune","Maharashtra"],["Nagpur","Maharashtra"],["Nashik","Maharashtra"],["Thane","Maharashtra"],
  ["Delhi","Delhi"],["Gurugram","Haryana"],["Noida","Uttar Pradesh"],["Lucknow","Uttar Pradesh"],["Kanpur","Uttar Pradesh"],["Agra","Uttar Pradesh"],["Varanasi","Uttar Pradesh"],["Meerut","Uttar Pradesh"],
  ["Kolkata","West Bengal"],["Siliguri","West Bengal"],["Howrah","West Bengal"],
  ["Ahmedabad","Gujarat"],["Surat","Gujarat"],["Vadodara","Gujarat"],["Rajkot","Gujarat"],
  ["Jaipur","Rajasthan"],["Udaipur","Rajasthan"],["Jodhpur","Rajasthan"],["Kota","Rajasthan"],
  ["Indore","Madhya Pradesh"],["Bhopal","Madhya Pradesh"],["Jabalpur","Madhya Pradesh"],
  ["Patna","Bihar"],["Gaya","Bihar"],["Ranchi","Jharkhand"],["Jamshedpur","Jharkhand"],["Dhanbad","Jharkhand"],
  ["Bhubaneswar","Odisha"],["Cuttack","Odisha"],["Guwahati","Assam"],["Dibrugarh","Assam"],
  ["Chandigarh","Chandigarh"],["Ludhiana","Punjab"],["Amritsar","Punjab"],["Jalandhar","Punjab"],
  ["Dehradun","Uttarakhand"],["Shimla","Himachal Pradesh"],["Srinagar","Jammu & Kashmir"],["Jammu","Jammu & Kashmir"],
  ["Raipur","Chhattisgarh"],["Panaji","Goa"],["Vasco da Gama","Goa"],["Puducherry","Puducherry"],
  ["Imphal","Manipur"],["Shillong","Meghalaya"],["Aizawl","Mizoram"],["Kohima","Nagaland"],
  ["Agartala","Tripura"],["Itanagar","Arunachal Pradesh"],["Gangtok","Sikkim"],["Port Blair","Andaman & Nicobar"]
].map(([city, state]) => ({ city, state }));

const MOVIES = [
  { id: "m1", title: "Veera: The Last Warrior", language: "Tamil", genre: "Action", duration: 148, rating: 8.7, certificate: "UA" },
  { id: "m2", title: "Monsoon Hearts", language: "Hindi", genre: "Romance", duration: 132, rating: 8.2, certificate: "U" },
  { id: "m3", title: "Galaxy Hunters", language: "English", genre: "Sci-Fi", duration: 141, rating: 8.9, certificate: "UA" },
  { id: "m4", title: "Kadaloram", language: "Malayalam", genre: "Drama", duration: 126, rating: 8.5, certificate: "U" },
  { id: "m5", title: "Simha Garjana", language: "Telugu", genre: "Action", duration: 155, rating: 8.4, certificate: "UA" },
  { id: "m6", title: "Bengaluru Nights", language: "Kannada", genre: "Thriller", duration: 119, rating: 8.1, certificate: "UA" },
  { id: "m7", title: "Chennai Express Returns", language: "Tamil", genre: "Comedy", duration: 138, rating: 7.9, certificate: "U" },
  { id: "m8", title: "Dil Se Delhi", language: "Hindi", genre: "Drama", duration: 144, rating: 8.3, certificate: "UA" },
  { id: "m9", title: "The Silent Witness", language: "English", genre: "Thriller", duration: 112, rating: 8.6, certificate: "A" },
  { id: "m10", title: "Andhra King", language: "Telugu", genre: "Action", duration: 160, rating: 8.0, certificate: "UA" },
  { id: "m11", title: "Malarum Vizhigal", language: "Tamil", genre: "Romance", duration: 124, rating: 8.8, certificate: "U" },
  { id: "m12", title: "KGF: New Chapter", language: "Kannada", genre: "Action", duration: 152, rating: 9.0, certificate: "UA" }
];

const THEATRE_TEMPLATES = [
  { name: (c) => `PVR Cinemas, ${c} Central Mall`, screen: "Screen 1", base: 220 },
  { name: (c) => `INOX, ${c} City Centre`, screen: "Screen 3", base: 200 },
  { name: (c) => `Cinepolis, ${c} Grand Mall`, screen: "Screen 2", base: 240 },
  { name: (c) => `Sri Murugan Cinemas, ${c}`, screen: "Main Screen", base: 150 }
];
const SHOWTIMES = ["10:00 AM", "01:30 PM", "04:45 PM", "07:30 PM", "10:45 PM"];

const bookings = new Map(); // in-memory demo store

function send(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => { data += chunk; if (data.length > 100000) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(data || "{}")); } catch { resolve(null); } });
    req.on("error", () => resolve(null));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const path = url.pathname;

  if (req.method === "OPTIONS") return send(res, 204, {});

  if (req.method === "GET" && path === "/health") {
    return send(res, 200, { ok: true, service: "cinebook-india-api", cities: CITIES.length, movies: MOVIES.length });
  }
  if (req.method === "GET" && path === "/api/cities") {
    return send(res, 200, { ok: true, count: CITIES.length, cities: CITIES });
  }
  if (req.method === "GET" && path === "/api/movies") {
    const lang = url.searchParams.get("language");
    const list = lang ? MOVIES.filter((m) => m.language.toLowerCase() === lang.toLowerCase()) : MOVIES;
    return send(res, 200, { ok: true, count: list.length, movies: list });
  }
  if (req.method === "GET" && path === "/api/shows") {
    const city = url.searchParams.get("city") || "Madurai";
    const movieId = url.searchParams.get("movie") || "";
    const movie = MOVIES.find((m) => m.id === movieId) || null;
    const shows = THEATRE_TEMPLATES.map((t, i) => ({
      theatreId: `t${i + 1}`,
      theatre: t.name(city),
      screen: t.screen,
      city,
      movie: movie ? movie.title : null,
      basePrice: t.base,
      showtimes: SHOWTIMES
    }));
    return send(res, 200, { ok: true, city, movie, shows });
  }
  if (req.method === "POST" && path === "/api/bookings") {
    const body = await readBody(req);
    if (!body) return send(res, 400, { ok: false, error: "Invalid JSON body" });
    const { name, phone, email, city, movie, theatre, date, time, seats, total } = body;
    if (!name || !phone || !email || !city || !movie || !theatre || !date || !time || !Array.isArray(seats) || seats.length === 0) {
      return send(res, 400, { ok: false, error: "Missing required fields: name, phone, email, city, movie, theatre, date, time, seats[]" });
    }
    if (!/^[6-9]\d{9}$/.test(String(phone).replace(/\s/g, ""))) {
      return send(res, 400, { ok: false, error: "Phone must be a valid 10-digit Indian mobile number" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
      return send(res, 400, { ok: false, error: "Invalid email address" });
    }
    if (seats.length > 10) return send(res, 400, { ok: false, error: "Maximum 10 seats per booking" });
    const id = "CB" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
    const booking = { id, name, phone, email, city, movie, theatre, date, time, seats, total: Number(total) || 0, status: "CONFIRMED", createdAt: new Date().toISOString(), demo: true };
    bookings.set(id, booking);
    return send(res, 201, { ok: true, booking });
  }
  const bookingMatch = path.match(/^\/api\/bookings\/([A-Za-z0-9]+)$/);
  if (req.method === "GET" && bookingMatch) {
    const booking = bookings.get(bookingMatch[1]);
    if (!booking) return send(res, 404, { ok: false, error: "Booking not found" });
    return send(res, 200, { ok: true, booking });
  }

  return send(res, 404, { ok: false, error: "Not found", routes: ["/health", "/api/cities", "/api/movies", "/api/shows?city=Madurai&movie=m1", "POST /api/bookings", "GET /api/bookings/:id"] });
});

server.listen(PORT, () => console.log(`CineBook India API listening on port ${PORT}`));
