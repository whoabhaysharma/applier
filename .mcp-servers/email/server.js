#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import nodemailer from "nodemailer";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const server = new McpServer({
  name: "applier-email",
  version: "1.0.0",
});

let transporter = null;

function loadDotEnv() {
  const envPath = path.resolve(__dirname, "..", "..", ".env");
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, "utf8");
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

function getTransporter() {
  if (!transporter) {
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = parseInt(process.env.SMTP_PORT || "587");
    const secure = process.env.SMTP_SECURE === "true";

    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!user || !pass) {
      console.error("SMTP credentials missing: user=" + !!user + " pass=" + !!pass);
      console.error("Set SMTP_USER and SMTP_PASS in the project .env file");
    }

    transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
  }
  return transporter;
}

server.tool(
  "send-email",
  "Send an email using SMTP",
  {
    to: z.string().email("Invalid email address"),
    subject: z.string().min(1, "Subject is required"),
    text: z.string().optional(),
    html: z.string().optional(),
    cc: z.array(z.string().email()).optional(),
    bcc: z.array(z.string().email()).optional(),
    replyTo: z.string().email().optional(),
  },
  async ({ to, subject, text, html, cc, bcc, replyTo }) => {
    try {
      const transport = getTransporter();

      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
        html,
        cc: cc?.join(", "),
        bcc: bcc?.join(", "),
        replyTo,
      };

      const info = await transport.sendMail(mailOptions);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              messageId: info.messageId,
              accepted: info.accepted,
              rejected: info.rejected,
            }),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: false,
              error: error.message,
            }),
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  "send-bulk-email",
  "Send the same email to multiple recipients",
  {
    recipients: z.array(z.string().email()).min(1, "At least one recipient required"),
    subject: z.string().min(1, "Subject is required"),
    text: z.string().optional(),
    html: z.string().optional(),
  },
  async ({ recipients, subject, text, html }) => {
    try {
      const transport = getTransporter();
      const results = [];

      for (const to of recipients) {
        try {
          const info = await transport.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to,
            subject,
            text,
            html,
          });
          results.push({ email: to, success: true, messageId: info.messageId });
        } catch (error) {
          results.push({ email: to, success: false, error: error.message });
        }
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ results }),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: false,
              error: error.message,
            }),
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  "send-email-with-attachment",
  "Send an email with file attachments",
  {
    to: z.string().email("Invalid email address"),
    subject: z.string().min(1, "Subject is required"),
    text: z.string().optional(),
    html: z.string().optional(),
    attachments: z.array(
      z.object({
        filename: z.string(),
        content: z.string().describe("Base64 encoded content or file path"),
        contentType: z.string().optional(),
        encoding: z.enum(["base64", "utf8"]).optional(),
      })
    ),
  },
  async ({ to, subject, text, html, attachments }) => {
    try {
      const transport = getTransporter();

      const processedAttachments = attachments.map((att) => {
        let content = att.content;
        if (att.encoding === "base64") {
          content = Buffer.from(att.content, "base64");
        } else if (typeof content === "string" && (content.startsWith("/") || content.startsWith(".") || content.startsWith("~"))) {
          content = fs.readFileSync(content.replace(/^~/, process.env.HOME));
        }
        return { filename: att.filename, content, contentType: att.contentType };
      });

      const info = await transport.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
        html,
        attachments: processedAttachments,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              messageId: info.messageId,
              accepted: info.accepted,
              rejected: info.rejected,
            }),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: false,
              error: error.message,
            }),
          },
        ],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Applier Email MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
