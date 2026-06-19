import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import { supabase } from "../../supabase";
import "./Admin.css";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "customer",
    profession: "",
    state: "",
    district: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ===============================
  // Load users from Supabase
  // ===============================
  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      let filtered = data;
      if (filter !== "all") filtered = data.filter((u) => u.role === filter);

      setUsers(filtered || []);
    } catch (err) {
      console.error("Error loading users:", err);
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [filter]);

  // ===============================
  // Form handling
  // ===============================
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({
      full_name: "",
      email: "",
      password: "",
      role: "customer",
      profession: "",
      state: "",
      district: "",
    });
    setEditingUser(null);
  };


  // ===============================
  // Update user
  // ===============================
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.full_name,
          email: formData.email,
          role: formData.role,
          profession: formData.profession,
          state: formData.state,
          district: formData.district,
        })
        .eq("id", editingUser.id);
      if (error) throw error;
      loadUsers();
      resetForm();
    } catch (err) {
      console.error("Update user error:", err);
      alert(err.message || "Failed to update user");
    }
  };

  // ===============================
  // Delete user
  // ===============================
  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      // 1. Find the user to check their role
      const userToDelete = users.find(u => u.id === userId);

      // 2. If it's a worker, delete from worker_profiles first 
      // (This handles foreign key constraints if ON DELETE CASCADE is not set)
      if (userToDelete && userToDelete.role === 'worker') {
        const { error: wpError } = await supabase
          .from("worker_profiles")
          .delete()
          .eq("user_id", userId);

        if (wpError) {
          console.warn('Worker profile delete error (might not exist):', wpError.message);
        }
      }

      // 3. Delete from main profiles table
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", userId);

      if (error) {
        console.error('Supabase profile delete error:', error);
        throw error;
      }

      // Update UI by filtering out the deleted user
      setUsers(prevUsers => prevUsers.filter(u => u.id !== userId));

    } catch (err) {
      console.error("Delete user error:", err);
      alert(err.message || "Failed to delete user");
    }
  };

  // ===============================
  // Approve / Reject Worker
  // ===============================
  const handleStatusUpdate = async (userId, status) => {
    // Show confirmation only for rejection (as per usual pattern, though user didn't specify, sticking to code)
    // Actually original code had confirm for both.
    if (!window.confirm(`Are you sure you want to ${status} this user?`)) return;
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ status })
        .eq("id", userId);
      if (error) throw error;

      // Create notification for admin
      const targetUser = users.find(u => u.id === userId);
      if (targetUser && (targetUser.role === 'worker' || targetUser.role === 'customer')) {
        // Determine title based on role
        const title = targetUser.role === 'worker'
          ? `Worker ${status === 'approved' ? 'Approved' : 'Rejected'}`
          : `Customer ${status === 'approved' ? 'Approved' : 'Rejected'}`;

        const notification = {
          id: Date.now().toString(),
          title: title,
          message: `${targetUser.role === 'worker' ? 'Worker' : 'Customer'} ${targetUser.full_name || targetUser.email} has been ${status}.`,
          type: status === 'approved' ? 'success' : 'error',
          timestamp: new Date().toISOString()
        };

        // Save to appropriate list
        if (targetUser.role === 'worker') {
          const currentNotifications = JSON.parse(localStorage.getItem('admin_worker_notifications') || '[]');
          localStorage.setItem('admin_worker_notifications', JSON.stringify([notification, ...currentNotifications]));
        } else {
          // Maybe user wants customer notifications too? 
          // "all wokers approve and rejeact notification must show in worker notification page"
          // I'll stick to workers for the worker page.
        }
      }

      loadUsers();
    } catch (err) {
      console.error("Status update error:", err);
      alert(err.message || "Failed to update status");
    }
  };

  return (
    <Layout>
      <div className="user-management-page">
        <div className="page-header">
          <h1>Admin User Management</h1>
        </div>

        <div className="filter-buttons">
          <button
            className={filter === "all" ? "btn-filter active" : "btn-filter"}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={filter === "customer" ? "btn-filter active" : "btn-filter"}
            onClick={() => setFilter("customer")}
          >
            Customers
          </button>
          <button
            className={filter === "worker" ? "btn-filter active" : "btn-filter"}
            onClick={() => setFilter("worker")}
          >
            Workers
          </button>
        </div>

        {/* Edit Modal */}
        {editingUser && (
          <div className="modal-overlay" onClick={resetForm}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Edit User</h2>
              <form onSubmit={handleUpdate}>
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select name="role" value={formData.role} onChange={handleChange}>
                    <option value="customer">Customer</option>
                    <option value="worker">Worker</option>
                  </select>
                </div>
                {formData.role === "worker" && (
                  <div className="form-group">
                    <label>Profession</label>
                    <input
                      type="text"
                      name="profession"
                      value={formData.profession}
                      onChange={handleChange}
                    />
                  </div>
                )}
                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>District</label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                  />
                </div>
                <div className="modal-actions">
                  <button type="submit" className="btn-primary">
                    Update
                  </button>
                  <button type="button" className="btn-secondary" onClick={resetForm}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Users Table */}
        {loading ? (
          <p>Loading users...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : (
          <div className="users-table">
            <table>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  {filter !== "customer" && <th>Profession</th>}
                  {filter !== "customer" && <th>Certificate</th>}
                  <th>Location</th>
                  {filter !== "customer" && <th>Status</th>}
                  {filter !== "customer" && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.full_name || u.username || u.email?.split('@')[0] || 'Unknown'}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    {filter !== "customer" && <td>{u.profession || "-"}</td>}
                    {filter !== "customer" && (
                      <td>
                        {u.role === "worker" && u.certificate ? (
                          <a
                            href={u.certificate}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="certificate-link"
                          >
                            View
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                    )}
                    <td>
                      {u.district}, {u.state}
                    </td>
                    {filter !== "customer" && (
                      <td>
                        <span
                          className={`status-badge ${u.status === "approved"
                            ? "status-approved"
                            : u.status === "pending"
                              ? "status-pending"
                              : "status-rejected"
                            }`}
                        >
                          {u.status || "approved"}
                        </span>
                      </td>
                    )}
                    {filter !== "customer" && (
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn-success-small"
                            onClick={() => handleStatusUpdate(u.id, "approved")}
                          >
                            Approve
                          </button>
                          <button
                            className="btn-danger-small"
                            onClick={() => handleDelete(u.id)}
                          >
                            Delete
                          </button>
                          {u.role === "worker" && u.status === "pending" && (
                            <button
                              className="btn-reject-small"
                              onClick={() => handleStatusUpdate(u.id, "rejected")}
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default UserManagement;