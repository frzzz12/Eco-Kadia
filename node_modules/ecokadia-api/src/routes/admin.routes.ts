
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { AdminService } from '../services/admin.service.js';

const router = express.Router();

// Middleware to check if user is admin
const requireAdmin = (req: any, res: express.Response, next: express.NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
  }
  next();
};

router.use(requireAuth);
router.use(requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await AdminService.getDashboardStats();
    res.json(stats);
  } catch (error) {
    console.error("Error getting admin stats:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await AdminService.getUsers();
    res.json(users);
  } catch (error) {
    console.error("Error getting users:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/admin/rewards
router.get('/rewards', async (req, res) => {
  try {
    const rewards = await AdminService.getPendingRewards();
    res.json(rewards);
  } catch (error) {
    console.error("Error getting pending rewards:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/admin/reports
router.get('/reports', async (req, res) => {
  try {
    const reports = await AdminService.getReportsData();
    res.json(reports);
  } catch (error) {
    console.error("Error getting reports data:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// POST /api/admin/users
router.post('/users', async (req, res) => {
  try {
    const user = await AdminService.createUser(req.body);
    res.status(201).json({ message: "User created", data: user });
  } catch (error: any) {
    console.error("Error creating user:", error);
    res.status(400).json({ error: error.message || "Failed to create user" });
  }
});

// PUT /api/admin/users/:id
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await AdminService.updateUser(id, req.body);
    res.json({ message: "User updated", data: result });
  } catch (error: any) {
    console.error("Error updating user:", error);
    res.status(400).json({ error: error.message || "Failed to update user" });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await AdminService.deleteUser(id);
    res.json({ message: "User deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting user:", error);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

// PUT /api/admin/rewards/:id/approve
router.put('/rewards/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await AdminService.approveReward(id);
    res.json({ message: "Reward approved successfully", data: result });
  } catch (error: any) {
    console.error("Error approving reward:", error);
    if (error.message === 'Redemption not found') {
        return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// PUT /api/admin/rewards/:id/revision
router.put('/rewards/:id/revision', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await AdminService.requestRewardRevision(id);
    res.json({ message: "Reward revision requested", data: result });
  } catch (error: any) {
    console.error("Error requesting reward revision:", error);
    if (error.message === 'Redemption not found') {
        return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/admin/complaints
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await AdminService.getComplaints();
    res.json(complaints);
  } catch (error) {
    console.error("Error getting complaints:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// PUT /api/admin/complaints/:id/status
router.put('/complaints/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
    
    const result = await AdminService.updateComplaintStatus(id, status);
    res.json({ message: "Complaint status updated", data: result });
  } catch (error: any) {
    console.error("Error updating complaint status:", error);
    if (error.message === 'Report not found') {
        return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/admin/locations
router.get('/locations', async (req, res) => {
  try {
    const locations = await AdminService.getLocations();
    res.json(locations);
  } catch (error) {
    console.error("Error getting locations:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// POST /api/admin/locations
router.post('/locations', async (req, res) => {
  try {
    const newLocation = await AdminService.createLocation(req.body);
    res.status(201).json({ message: "Location created", data: newLocation });
  } catch (error: any) {
    console.error("Error creating location:", error);
    res.status(400).json({ error: error.message || "Failed to create location" });
  }
});

// PUT /api/admin/locations/:id
router.put('/locations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await AdminService.updateLocation(id, req.body);
    res.json({ message: "Location updated", data: updated });
  } catch (error: any) {
    console.error("Error updating location:", error);
    res.status(400).json({ error: error.message || "Failed to update location" });
  }
});

// DELETE /api/admin/locations/:id
router.delete('/locations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await AdminService.deleteLocation(id);
    res.json({ message: "Location deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting location:", error);
    res.status(500).json({ error: "Failed to delete location" });
  }
});

// ─── Deposit Monitoring (Petugas flow) ──────────────────────────
// GET /api/admin/deposits — all deposits with user info
router.get('/deposits', async (req, res) => {
  try {
    const data = await AdminService.getAllDeposits();
    res.json(data);
  } catch (error: any) {
    console.error("Error getting deposits:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ─── Marketplace Monitoring (Mitra flow) ──────────────────────────
// GET /api/admin/marketplace — all products from all Mitra
router.get('/marketplace', async (req, res) => {
  try {
    const data = await AdminService.getAllProducts();
    res.json(data);
  } catch (error: any) {
    console.error("Error getting marketplace:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// PATCH /api/admin/marketplace/:id/toggle — toggle product isActive
router.patch('/marketplace/:id/toggle', async (req, res) => {
  try {
    const product = await AdminService.toggleProduct(req.params.id);
    res.json(product);
  } catch (error: any) {
    console.error("Error toggling product:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

