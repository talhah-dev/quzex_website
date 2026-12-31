export const inquiryStatuses = ["new", "reviewed", "qualified", "quoted", "won", "lost"] as const;
export type ContactInquiryStatus = (typeof inquiryStatuses)[number];

export type ContactInquiry = {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  source?: string;
  landingPage?: string;
  requestId?: string;
  dealValue?: number;
  currency?: "PKR" | "USD";
  lossReason?: string;
  status?: ContactInquiryStatus;
  createdAt?: Date;
  updatedAt?: Date;
};

export type CreateContactInquiryPayload = Pick<
  ContactInquiry,
  "name" | "email" | "phone" | "service" | "message" | "source" | "landingPage" | "requestId"
>;

export type ContactInquiryRecord = ContactInquiry & {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
};
