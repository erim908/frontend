import { useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function Dashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [cafes, setCafes] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    wifi: false,
    wifiQuality: "",
    outlets: "",
    noiseLevel: "",
    priceRange: "",
    rating: "",
    imgUrl: "",
  });

  useEffect(() => {
    fetch("http://localhost:3001/api/cafes")
      .then((res) => res.json())
      .then((data) => setCafes(data))
      .catch((err) => console.error(err));
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3001/api/cafes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const newCafe = await res.json();
      if (res.ok) {
        setCafes([...cafes, newCafe]);
        setFormData({
          name: "", address: "", wifi: false, wifiQuality: "",
          outlets: "", noiseLevel: "", priceRange: "", rating: "", imgUrl: "",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:3001/api/cafes/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });
      setCafes(cafes.filter((cafe) => cafe._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1>Study Spot ☕</h1>
          <p>Welcome back, <strong>{jwtDecode(token).username}</strong>!</p>
        </div>
        <button onClick={handleLogout} style={{ padding: "8px 16px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
          Logout
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ marginBottom: "30px", padding: "20px", backgroundColor: "#f5f5f5", borderRadius: "8px" }}>
        <h3>Add a Cafe</h3>
        <input name="name" placeholder="Cafe Name" value={formData.name} onChange={handleChange} required style={{ marginRight: "10px", padding: "8px", marginBottom: "10px" }} />
        <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} style={{ marginRight: "10px", padding: "8px", marginBottom: "10px" }} />
        <input name="imgUrl" placeholder="Image URL" value={formData.imgUrl} onChange={handleChange} style={{ marginRight: "10px", padding: "8px", marginBottom: "10px" }} />
        <select name="noiseLevel" value={formData.noiseLevel} onChange={handleChange} style={{ marginRight: "10px", padding: "8px", marginBottom: "10px" }}>
          <option value="">Noise Level</option>
          <option value="quiet">Quiet</option>
          <option value="moderate">Moderate</option>
          <option value="loud">Loud</option>
        </select>
        <select name="outlets" value={formData.outlets} onChange={handleChange} style={{ marginRight: "10px", padding: "8px", marginBottom: "10px" }}>
          <option value="">Outlets</option>
          <option value="limited">Limited</option>
          <option value="moderate">Moderate</option>
          <option value="abundant">Abundant</option>
        </select>
        <select name="priceRange" value={formData.priceRange} onChange={handleChange} style={{ marginRight: "10px", padding: "8px", marginBottom: "10px" }}>
          <option value="">Price Range</option>
          <option value="$">$</option>
          <option value="$$">$$</option>
          <option value="$$$">$$$</option>
          <option value="$$$$">$$$$</option>
        </select>
        <label style={{ marginRight: "10px" }}>
          <input type="checkbox" name="wifi" checked={formData.wifi} onChange={handleChange} /> WiFi
        </label>
        <button type="submit" style={{ padding: "8px 16px", backgroundColor: "#2e7d32", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
          Add Cafe
        </button>
      </form>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
        {cafes.map((cafe) => (
          <div key={cafe._id} style={{ border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden", backgroundColor: "white" }}>
            {cafe.imgUrl ? (
              <img src={cafe.imgUrl} alt={cafe.name} style={{ width: "100%", height: "160px", objectFit: "cover" }} />
            ) : (
              <div style={{ height: "160px", backgroundColor: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center" }}>No Image</div>
            )}
            <div style={{ padding: "12px" }}>
              <h3 style={{ margin: "0 0 8px 0" }}>{cafe.name}</h3>
              <p style={{ margin: "3px 0", fontSize: "0.9rem" }}>📍 {cafe.address}</p>
              <p style={{ margin: "3px 0", fontSize: "0.9rem" }}>🔊 {cafe.noiseLevel}</p>
              <p style={{ margin: "3px 0", fontSize: "0.9rem" }}>🔌 {cafe.outlets}</p>
              <p style={{ margin: "3px 0", fontSize: "0.9rem" }}>💰 {cafe.priceRange}</p>
              <p style={{ margin: "3px 0", fontSize: "0.9rem" }}>📶 WiFi: {cafe.wifi ? "Yes" : "No"}</p>
              <button onClick={() => handleDelete(cafe._id)} style={{ marginTop: "10px", width: "100%", padding: "6px", backgroundColor: "#ffebee", color: "#c62828", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}