import type { Express } from "express";
import { createServer, type Server } from "http";
import { eligibilityRequestSchema } from "@shared/schema";

const STEDI_API_URL = "https://healthcare.us.stedi.com/2024-04-01/change/medicalnetwork/eligibility/v3";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/eligibility", async (req, res) => {
    try {
      const parsed = eligibilityRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: "Invalid request",
          details: parsed.error.issues,
        });
      }

      const {
        memberId,
        dateOfBirth,
        firstName,
        lastName,
        npi,
        organizationName,
        serviceTypeCodes,
        tradingPartnerServiceId,
      } = parsed.data;

      const subscriber: Record<string, string> = {
        firstName,
        lastName,
        memberId,
      };
      if (dateOfBirth) {
        subscriber.dateOfBirth = dateOfBirth;
      }

      const stediBody = {
        encounter: {
          serviceTypeCodes,
        },
        provider: {
          npi,
          organizationName,
        },
        subscriber,
        tradingPartnerServiceId,
      };

      const apiKey = process.env.STEDI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "STEDI API key not configured" });
      }

      const stediRes = await fetch(STEDI_API_URL, {
        method: "POST",
        headers: {
          "Authorization": apiKey.startsWith("Key ") ? apiKey : `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stediBody),
      });

      const data = await stediRes.json();

      if (!stediRes.ok) {
        return res.status(stediRes.status).json(data);
      }

      return res.json(data);
    } catch (error: any) {
      console.error("STEDI API error:", error);
      return res.status(500).json({
        error: "Failed to check eligibility",
        message: error.message,
      });
    }
  });

  return httpServer;
}
