import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav style={{ padding: 10, borderBottom: "1px solid #ccc" }}>
      <Link to="/">Login</Link>{" | "}
      <Link to="/signup">Signup</Link>{" | "}
      <Link to="/dashboard">Dashboard</Link>
    </nav>
  );
}
