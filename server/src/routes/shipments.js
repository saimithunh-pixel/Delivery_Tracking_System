import { Router } from "express";
import mongoose from "mongoose";
import Shipment, { SHIPMENT_STATUSES } from "../models/Shipment.js";

const router = Router();

router.get("/stats", async (_req, res, next) => {
  try {
    const [total, active, delivered, exceptions] = await Promise.all([
      Shipment.countDocuments(),
      Shipment.countDocuments({
        status: { $nin: ["Delivered", "Exception"] },
      }),
      Shipment.countDocuments({ status: "Delivered" }),
      Shipment.countDocuments({ status: "Exception" }),
    ]);

    res.json({ total, active, delivered, exceptions });
  } catch (error) {
    next(error);
  }
});

router.get("/track/:trackingNumber", async (req, res, next) => {
  try {
    const shipment = await Shipment.findOne({
      trackingNumber: req.params.trackingNumber.trim().toUpperCase(),
    });
    if (!shipment) {
      return res.status(404).json({ message: "No shipment found for that tracking number." });
    }
    res.json(shipment);
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const { search = "", status = "" } = req.query;
    const filter = {};

    if (typeof search !== "string" || typeof status !== "string") {
      return res.status(400).json({ message: "Search and status filters must be single values." });
    }
    if (status && status !== "All statuses") {
      if (!SHIPMENT_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid shipment status." });
      }
      filter.status = status;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(escapedSearch, "i");
      filter.$or = [
        { trackingNumber: pattern },
        { recipient: pattern },
        { destination: pattern },
      ];
    }

    const shipments = await Shipment.find(filter).sort({ updatedAt: -1 }).limit(200);
    res.json(shipments);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Shipment details must be sent as a JSON object." });
    }
    const {
      recipient,
      email,
      sender,
      origin,
      destination,
      service,
      estimatedDelivery,
    } = req.body;

    if (![recipient, sender, origin, destination, estimatedDelivery].every(
      (value) => typeof value === "string" && value.trim(),
    )) {
      return res.status(400).json({
        message: "Recipient, sender, origin, destination, and estimated delivery are required.",
      });
    }
    if (!Number.isFinite(Date.parse(estimatedDelivery))) {
      return res.status(400).json({ message: "Estimated delivery must be a valid date." });
    }
    if (service && !["Standard", "Express", "Overnight"].includes(service)) {
      return res.status(400).json({ message: "Choose a valid delivery service." });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const shipment = await Shipment.create({
      recipient,
      email,
      sender,
      origin,
      destination,
      service,
      estimatedDelivery,
    });
    res.status(201).json(shipment);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid shipment ID." });
    }
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found." });
    }
    res.json(shipment);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid shipment ID." });
    }
    const { status, location = "", note = "" } =
      req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    if (!SHIPMENT_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Choose a valid shipment status." });
    }

    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found." });
    }

    shipment.status = status;
    shipment.history.push({
      status,
      location: typeof location === "string" ? location.trim() : "",
      note: typeof note === "string" && note.trim() ? note.trim() : `Status updated to ${status}`,
    });
    await shipment.save();
    res.json(shipment);
  } catch (error) {
    next(error);
  }
});

export default router;
