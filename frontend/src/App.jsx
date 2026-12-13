import { useState, useEffect } from "react";
import axios from "axios";
import "./index.css";

const API = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [page, setPage] = useState("login");
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [eventForm, setEventForm] = useState({
    eventCode: "",
    name: "",
    venue: "",
    category: "",
    eventDate: "",
    ticketPrice: "",
    availableSeats: ""
  });

  const [search, setSearch] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  useEffect(() => {
    if (token) {
      loadEvents();
      loadBookings();
      setPage("events");
    }
  }, [token]);

  const loadEvents = async () => {
    try {
      const response = await axios.get(`${API}/events`, { headers });
      setEvents(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load events");
    }
  };

  const loadBookings = async () => {
    try {
      const response = await axios.get(`${API}/bookings/me`, { headers });
      setBookings(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();

    try {
      const endpoint = page === "register" ? "register" : "login";

      const response = await axios.post(
        `${API}/auth/${endpoint}`,
        form
      );

      if (endpoint === "register") {
        setMessage("Registration successful. Please log in.");
        setPage("login");
        return;
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      setToken(response.data.token);
      setUser(response.data.user);
      setMessage("Login successful!");
    } catch (error) {
      setMessage(error.response?.data?.message || "Authentication failed");
    }
  };

  const logout = () => {
    localStorage.clear();
    setToken("");
    setUser(null);
    setEvents([]);
    setBookings([]);
    setPage("login");
    setMessage("Logged out successfully");
  };

  const bookEvent = async (id) => {
    const tickets = Number(prompt("How many tickets do you want?"));

    if (!Number.isInteger(tickets) || tickets < 1) return;

    try {
      const response = await axios.post(
        `${API}/events/${id}/book`,
        { tickets },
        { headers }
      );

      setMessage(response.data.message);
      loadEvents();
      loadBookings();
    } catch (error) {
      setMessage(error.response?.data?.message || "Booking failed");
    }
  };

  const cancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      const response = await axios.post(
        `${API}/bookings/${id}/cancel`,
        {},
        { headers }
      );

      setMessage(response.data.message);
      loadEvents();
      loadBookings();
    } catch (error) {
      setMessage(error.response?.data?.message || "Cancellation failed");
    }
  };

  const createEvent = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${API}/events`,
        {
          ...eventForm,
          ticketPrice: Number(eventForm.ticketPrice),
          availableSeats: Number(eventForm.availableSeats),
          eventDate: new Date(eventForm.eventDate).toISOString()
        },
        { headers }
      );

      setMessage(response.data.message);

      setEventForm({
        eventCode: "",
        name: "",
        venue: "",
        category: "",
        eventDate: "",
        ticketPrice: "",
        availableSeats: ""
      });

      loadEvents();
    } catch (error) {
      setMessage(error.response?.data?.message || "Event creation failed");
    }
  };

  const searchEvents = async () => {
    try {
      const response = await axios.get(
        `${API}/events/search?name=${encodeURIComponent(search)}`,
        { headers }
      );

      setEvents(response.data);
    } catch (error) {
      setMessage("Search failed");
    }
  };

  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>EventEase</h1>
          <p className="subtitle">Your next experience starts here.</p>

          <div className="tabs">
            <button onClick={() => setPage("login")}>Login</button>
            <button onClick={() => setPage("register")}>Register</button>
          </div>

          <form onSubmit={handleAuth}>
            {page === "register" && (
              <input
                placeholder="Full Name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
              />
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              required
            />

            <button className="primary-button">
              {page === "register" ? "Create Account" : "Login"}
            </button>
          </form>

          <p className="message">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h2>EventEase</h2>

        <nav>
          <button onClick={() => { loadEvents(); setPage("events"); }}>
            Events
          </button>

          <button onClick={() => { loadBookings(); setPage("bookings"); }}>
            My Bookings
          </button>

          {user?.role === "ADMIN" && (
            <button onClick={() => setPage("admin")}>
              Admin
            </button>
          )}

          <button onClick={logout}>Logout</button>
        </nav>
      </header>

      <main>
        <h1>
          Welcome, {user?.name}!
        </h1>

        <p className="message">{message}</p>

        {page === "events" && (
          <>
            <section className="search-box">
              <input
                placeholder="Search events by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button onClick={searchEvents}>Search</button>
              <button onClick={loadEvents}>Show All</button>
            </section>

            <div className="event-grid">
              {events.map((event) => (
                <div className="event-card" key={event.id}>
                  <span className="category">{event.category}</span>
                  <h2>{event.name}</h2>
                  <p>📍 {event.venue}</p>
                  <p>📅 {new Date(event.eventDate).toLocaleString()}</p>
                  <p>₹{Number(event.ticketPrice).toFixed(2)} per ticket</p>
                  <p>{event.availableSeats} seats available</p>

                  <button
                    className="primary-button"
                    disabled={event.availableSeats < 1}
                    onClick={() => bookEvent(event.id)}
                  >
                    Book Tickets
                  </button>
                </div>
              ))}
            </div>

            {events.length === 0 && <p>No upcoming events found.</p>}
          </>
        )}

        {page === "bookings" && (
          <>
            <h2>My Bookings</h2>

            {bookings.map((booking) => (
              <div className="booking-card" key={booking.id}>
                <h3>{booking.event.name}</h3>
                <p>Tickets: {booking.tickets}</p>
                <p>Total: ₹{Number(booking.totalPrice).toFixed(2)}</p>
                <p>Status: {booking.status}</p>

                {booking.status === "CONFIRMED" && (
                  <button
                    className="cancel-button"
                    onClick={() => cancelBooking(booking.id)}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}

            {bookings.length === 0 && <p>You have no bookings yet.</p>}
          </>
        )}

        {page === "admin" && user?.role === "ADMIN" && (
          <section className="admin-section">
            <h2>Create New Event</h2>

            <form onSubmit={createEvent}>
              {Object.keys(eventForm).map((field) => (
                <input
                  key={field}
                  type={
                    field === "eventDate"
                      ? "datetime-local"
                      : "text"
                  }
                  placeholder={field}
                  value={eventForm[field]}
                  onChange={(e) =>
                    setEventForm({
                      ...eventForm,
                      [field]: e.target.value
                    })
                  }
                  required
                />
              ))}

              <button className="primary-button">
                Create Event
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;