import { Model, Schema, model, models } from "mongoose";
import { inquiryStatuses, type ContactInquiry } from "@/types";

const contactInquirySchema = new Schema<ContactInquiry>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    service: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    source: String,
    landingPage: String,
    requestId: { type: String, unique: true, sparse: true },
    dealValue: { type: Number, min: 0 },
    currency: { type: String, enum: ["PKR", "USD"] },
    lossReason: { type: String, maxlength: 300 },
    status: {
      type: String,
      enum: inquiryStatuses,
      default: "new",
    },
  },
  {
    timestamps: true,
  }
);

const ContactInquiryModel =
  (models.ContactInquiry as Model<ContactInquiry>) ||
  model<ContactInquiry>("ContactInquiry", contactInquirySchema);

export default ContactInquiryModel;
