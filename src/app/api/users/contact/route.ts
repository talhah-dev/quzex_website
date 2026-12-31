import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/dbConnect";
import ContactInquiryModel from "@/models/ContactInquiry";
import { createProblemDetailsResponse } from "@/lib/api-error";

type ContactRequestBody = {
  landingPage?: string;
  source?: string;
  requestId?: string;
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  service_interest?: string;
  message?: string;
};

function normalizeValue(value?: string) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: NextRequest) {
  try {
    let body: ContactRequestBody = {};
    try {
      body = await request.json();
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Expected an object");
    } catch {
      return createProblemDetailsResponse({
        status: 400,
        code: "ERR_INVALID_JSON",
        title: "Bad Request",
        detail: "The request body could not be parsed as valid JSON.",
        hint: "Provide a valid JSON payload with 'name', 'email', and 'message'.",
      });
    }

    const requestId = normalizeValue(body.requestId);
    const source = normalizeValue(body.source);
    const landingPage = normalizeValue(body.landingPage);
    const payload = {
      ...(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(requestId) ? { requestId } : {}),
      source: /^[\w.-]{1,100}$/.test(source) ? source : "unknown",
      landingPage: /^\/[a-z0-9_/-]{0,180}$/i.test(landingPage) ? landingPage : "",
      name: normalizeValue(body.name),
      email: normalizeValue(body.email),
      phone: normalizeValue(body.phone),
      service: normalizeValue(body.service || body.service_interest) || "Help me choose",
      message: normalizeValue(body.message),
    };

    const missingFields: string[] = [];
    if (!payload.name) missingFields.push("name");
    if (!payload.email) missingFields.push("email");
    if (!payload.message) missingFields.push("message");

    if (missingFields.length > 0) {
      return createProblemDetailsResponse({
        status: 400,
        code: "ERR_MISSING_REQUIRED_FIELDS",
        title: "Missing Required Fields",
        detail: `The following required fields are missing: ${missingFields.join(", ")}.`,
        hint: "Ensure 'name', 'email', and 'message' are provided in the JSON body.",
        invalidParams: missingFields.map((field) => ({
          name: field,
          reason: "Field is required and cannot be empty.",
        })),
      });
    }

    if (!/^[^\s@]+@[^\s@]+$/.test(payload.email)) {
      return createProblemDetailsResponse({
        status: 400, code: "ERR_INVALID_EMAIL", title: "Invalid email",
        detail: "Enter a valid email address.", invalidParams: [{ name: "email", reason: "Invalid address" }],
      });
    }

    await connectToDatabase();

    const inquiry = await ContactInquiryModel.create(payload).catch(async (error) => {
      if (error?.code !== 11000 || !payload.requestId) throw error;
      const previous = await ContactInquiryModel.findOne({
        requestId: payload.requestId, email: payload.email, name: payload.name,
        phone: payload.phone, message: payload.message, service: payload.service,
      });
      if (!previous) throw error;
      return previous;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry submitted successfully.",
        data: {
          id: inquiry._id.toString(),
          status: inquiry.status,
        },
      },
      {
        status: 201,
        headers: {
          "Vary": "Accept, Accept-Encoding",
        },
      }
    );
  } catch (error) {
    console.error("POST /api/users/contact error:", error);

    return createProblemDetailsResponse({
      status: 500,
      code: "ERR_INTERNAL_SERVER_ERROR",
      title: "Internal Server Error",
      detail: "An unexpected error occurred while processing the contact inquiry.",
      hint: "Please try again shortly or contact support at quzex@gmail.com.",
    });
  }
}
