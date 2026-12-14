import mongoose from "mongoose";
import { randomInt } from "node:crypto";

export const SHIPMENT_STATUSES = [
  "Label Created",
  "Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Exception",
];

const historyEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: SHIPMENT_STATUSES, required: true },
    location: { type: String, trim: true, default: "" },
    note: { type: String, trim: true, default: "" },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
);

const shipmentSchema = new mongoose.Schema(
  {
    trackingNumber: {
      type: String,
      unique: true,
      trim: true,
    },
    recipient: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, default: "" },
    sender: { type: String, required: true, trim: true, maxlength: 100 },
    origin: { type: String, required: true, trim: true, maxlength: 150 },
    destination: { type: String, required: true, trim: true, maxlength: 150 },
    service: {
      type: String,
      enum: ["Standard", "Express", "Overnight"],
      default: "Standard",
    },
    estimatedDelivery: { type: Date, required: true },
    status: {
      type: String,
      enum: SHIPMENT_STATUSES,
      default: "Label Created",
    },
    history: { type: [historyEntrySchema], default: [] },
  },
  { timestamps: true },
);

shipmentSchema.pre("validate", function assignTrackingNumber() {
  if (!this.trackingNumber) {
    const suffix = randomInt(100000, 1000000);
    this.trackingNumber = `PP-${new Date().getFullYear()}-${suffix}`;
  }
});

shipmentSchema.pre("validate", function initializeHistory() {
  if (this.isNew && this.history.length === 0) {
    this.history.push({
      status: this.status,
      location: this.origin,
      note: "Shipment information received",
    });
  }
});

export default mongoose.model("Shipment", shipmentSchema);
