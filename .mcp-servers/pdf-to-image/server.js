#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const server = new McpServer({
  name: "pdf-to-image",
  version: "1.0.0",
});

function run(cmd) {
  return execSync(cmd, { encoding: "utf8", timeout: 30000 }).trim();
}

function pdfToImage({ pdfPath, outputDir, pages, resolution }) {
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF not found: ${pdfPath}`);
  }

  const outDir = outputDir || path.join(path.dirname(pdfPath), "preview");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const res = resolution || 200;

  let pageArg = "";
  if (pages) {
    const pageNums = pages.split(",").map((p) => parseInt(p.trim(), 10));
    const first = Math.min(...pageNums);
    const last = Math.max(...pageNums);
    pageArg = `-f ${first} -l ${last}`;
  }

  const prefix = path.join(outDir, "page");
  run(`pdftoppm -png -r ${res} ${pageArg} "${pdfPath}" "${prefix}"`);

  const totalOutput = run(`pdfinfo "${pdfPath}" | grep "^Pages:"`);
  const totalPages = parseInt(totalOutput.replace("Pages:", "").trim(), 10);

  const rendered = [];
  if (pages) {
    const pageNums = pages.split(",").map((p) => parseInt(p.trim(), 10));
    for (const pn of pageNums) {
      const imgPath = path.join(outDir, `page-${String(pn).padStart(2, "0")}.png`);
      if (fs.existsSync(imgPath)) {
        const stats = fs.statSync(imgPath);
        rendered.push({ page: pn, path: imgPath, sizeKB: (stats.size / 1024).toFixed(1) });
      } else {
        const fallback = path.join(outDir, `page-${pn}.png`);
        if (fs.existsSync(fallback)) {
          const stats = fs.statSync(fallback);
          rendered.push({ page: pn, path: fallback, sizeKB: (stats.size / 1024).toFixed(1) });
        } else {
          rendered.push({ page: pn, error: `Image not found for page ${pn}` });
        }
      }
    }
  } else {
    const files = fs.readdirSync(outDir).filter((f) => f.startsWith("page") && f.endsWith(".png")).sort();
    for (const file of files) {
      const fullPath = path.join(outDir, file);
      const stats = fs.statSync(fullPath);
      const match = file.match(/page[-_]?(\d+)/);
      const pn = match ? parseInt(match[1], 10) : 0;
      rendered.push({ page: pn, path: fullPath, sizeKB: (stats.size / 1024).toFixed(1) });
    }
  }

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify({
          success: true,
          pdfPath,
          totalPages,
          outputDir: outDir,
          resolution: res,
          rendered,
        }),
      },
    ],
  };
}

function pdfPageCount({ pdfPath }) {
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF not found: ${pdfPath}`);
  }

  const output = run(`pdfinfo "${pdfPath}" | grep "^Pages:"`);
  const pages = parseInt(output.replace("Pages:", "").trim(), 10);
  const stats = fs.statSync(pdfPath);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify({
          success: true,
          pdfPath,
          pages,
          sizeKB: (stats.size / 1024).toFixed(1),
        }),
      },
    ],
  };
}

server.tool(
  "pdf_to_image",
  "Convert PDF pages to PNG images for visual review. Returns image file paths.",
  {
    pdfPath: z.string().describe("Absolute path to the PDF file"),
    outputDir: z
      .string()
      .optional()
      .describe("Directory to save images (default: <pdf-dir>/preview/)"),
    pages: z
      .string()
      .optional()
      .describe("Comma-separated page numbers to render (default: all pages). E.g. '1' or '1,2,3'"),
    resolution: z
      .string()
      .optional()
      .describe("Image resolution in DPI (default: 200)"),
  },
  async (args) => {
    try {
      return pdfToImage(args);
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: false, error: err.message }),
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  "pdf_page_count",
  "Get the number of pages in a PDF file",
  {
    pdfPath: z.string().describe("Absolute path to the PDF file"),
  },
  async (args) => {
    try {
      return pdfPageCount(args);
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: false, error: err.message }),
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
  console.error("pdf-to-image MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
