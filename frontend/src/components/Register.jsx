import { useState } from "react";

const Register = () => {
  // 1. State handling aligned with your Mongoose schema fields
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Update state when user types
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Schema validation rule check on client side
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    try {
      // Replace with your actual backend registration route
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      // Handle successful registration here (e.g., redirect to login or auto-login)
      console.log("Registration successful:", data);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <form 
        onSubmit={handleSubmit}
        className="bg-white text-gray-500 w-full max-w-[340px] mx-4 md:p-6 p-4 py-8 text-left text-sm rounded-lg shadow-[0px_0px_10px_0px] shadow-black/10"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Sign Up</h2>

        {/* Display Error Message if validation/API fails */}
        {error && (
          <div className="mb-4 p-2.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded">
            {error}
          </div>
        )}

        {/* Name Input -> maps to schema 'name' */}
        <div className="mb-2">
          <label htmlFor="name" className="text-xs font-semibold text-gray-600">Full Name</label>
          <input 
            id="name" 
            className="w-full border mt-1 bg-indigo-500/5 border-gray-500/10 outline-none rounded py-2.5 px-3 focus:border-indigo-500 text-gray-800" 
            type="text" 
            placeholder="John Doe" 
            value={formData.name}
            onChange={handleChange}
            required 
          />
        </div>

        {/* Email Input -> maps to schema 'email' */}
        <div className="mb-2">
          <label htmlFor="email" className="text-xs font-semibold text-gray-600">Email Address</label>
          <input 
            id="email" 
            className="w-full border mt-1 bg-indigo-500/5 border-gray-500/10 outline-none rounded py-2.5 px-3 focus:border-indigo-500 text-gray-800" 
            type="email" 
            placeholder="john@example.com" 
            value={formData.email}
            onChange={handleChange}
            required 
          />
        </div>

        {/* Password Input -> maps to schema 'password' */}
        <div className="mb-7">
          <label htmlFor="password" className="text-xs font-semibold text-gray-600">Password (Min 6 characters)</label>
          <input 
            id="password" 
            className="w-full border mt-1 bg-indigo-500/5 border-gray-500/10 outline-none rounded py-2.5 px-3 focus:border-indigo-500 text-gray-800" 
            type="password" 
            placeholder="••••••••" 
            value={formData.password}
            onChange={handleChange}
            minLength={6} 
            required 
          />
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full mb-3 bg-indigo-500 hover:bg-indigo-600 transition-all active:scale-95 py-2.5 rounded text-white font-medium disabled:opacity-50"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>
        
        <p className="text-center mt-4">
          Already have an account? <a href="/login" className="text-blue-500 underline">Log In</a>
        </p>
      </form>
    </div>
  );
};

export default Register;