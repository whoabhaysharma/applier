#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { marked } from "marked";
import puppeteer from "puppeteer";
import fs from "fs";

const DEFAULT_CSS = `
@page { size: A4; margin: 20mm 18mm; }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #222; }
h1 { font-size: 24pt; color: #0f3460; margin-bottom: 4px; }
h2 { font-size: 12pt; color: #0f3460; text-transform: uppercase; letter-spacing: 1px; border-bottom: 2px solid #0f3460; padding-bottom: 3px; margin-top: 14px; margin-bottom: 8px; }
h3 { font-size: 11pt; color: #16213e; margin-bottom: 2px; }
h4 { font-size: 10pt; color: #e94560; margin-bottom: 4px; }
ul { margin-left: 18px; margin-bottom: 6px; }
li { margin-bottom: 2px; }
table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
td, th { padding: 4px 8px; border: 1px solid #ddd; text-align: left; }
th { background: #f0f0f0; }
hr { border: none; border-top: 1px solid #ddd; margin: 10px 0; }
a { color: #0f3460; text-decoration: none; }
`;

async function generatePdf({ markdown, css, outputPath, format, landscape, showPageNumbers, headerTemplate, footerTemplate }) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    const html = marked.parse(markdown);
    const styles = css || DEFAULT_CSS;

    const pageNumbersScript = showPageNumbers
      ? `<style>@page { @bottom-center { content: counter(page) " / " counter(pages); font-size: 9pt; color: #666; } }</style>`
      : "";

    const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>${styles}</style>
  ${pageNumbersScript}
</head>
<body>${html}</body>
</html>`;

    await page.setContent(fullHtml, { waitUntil: "networkidle0" });

    const pdfOptions = {
      path: outputPath,
      format: format || "A4",
      landscape: landscape || false,
      printBackground: true,
      margin: { top: "20mm", bottom: "20mm", left: "18mm", right: "18mm" },
    };

    if (headerTemplate) {
      pdfOptions.displayHeaderFooter = true;
      pdfOptions.headerTemplate = headerTemplate;
    }
    if (footerTemplate) {
      pdfOptions.displayHeaderFooter = true;
      pdfOptions.footerTemplate = footerTemplate;
    }

    await page.pdf(pdfOptions);

    const stats = fs.statSync(outputPath);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            outputPath,
            sizeBytes: stats.size,
            sizeKB: (stats.size / 1024).toFixed(1) + " KB",
          }),
        },
      ],
    };
  } finally {
    await browser.close();
  }
}

const server = new McpServer({
  name: "markdown2pdf",
  version: "1.0.0",
});

server.tool(
  "create_pdf",
  "Convert markdown content to a PDF file with optional custom CSS styling",
  {
    markdown: z.string().describe("The markdown content to convert to PDF"),
    outputPath: z.string().describe("Absolute path where the PDF file should be saved (e.g. /home/user/output.pdf)"),
    css: z.string().optional().describe("Custom CSS to style the PDF. If omitted, uses a clean default theme."),
    format: z.enum(["A4", "Letter", "Legal", "Tabloid"]).optional().describe("Page format (default: A4)"),
    landscape: z.boolean().optional().describe("Use landscape orientation (default: false)"),
    showPageNumbers: z.boolean().optional().describe("Show page numbers in footer (default: false)"),
  },
  async (args) => {
    try {
      return await generatePdf(args);
    } catch (err) {
      return {
        content: [{ type: "text", text: JSON.stringify({ success: false, error: err.message }) }],
        isError: true,
      };
    }
  }
);

server.tool(
  "create_styled_pdf",
  "Convert markdown to PDF with a preset professional theme (resume, report, or minimal)",
  {
    markdown: z.string().describe("The markdown content to convert to PDF"),
    outputPath: z.string().describe("Absolute path where the PDF file should be saved"),
    theme: z.enum(["resume", "report", "minimal", "dark"]).optional().describe("Preset theme to apply (default: resume)"),
    showPageNumbers: z.boolean().optional().describe("Show page numbers in footer (default: true)"),
  },
  async (args) => {
    const themes = {
      resume: `
        @page { size: A4; margin: 18mm 16mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10pt; line-height: 1.4; color: #1a1a2e; }
        h1 { font-size: 26pt; font-weight: 700; color: #0f3460; margin-bottom: 2px; }
        h2 { font-size: 11pt; font-weight: 700; color: #0f3460; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 2px solid #0f3460; padding-bottom: 3px; margin-top: 12px; margin-bottom: 6px; }
        h3 { font-size: 10.5pt; font-weight: 700; color: #16213e; }
        h4 { font-size: 10pt; color: #e94560; margin-bottom: 3px; }
        ul { margin-left: 16px; margin-bottom: 6px; }
        li { margin-bottom: 2px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 6px; font-size: 9.5pt; }
        td { padding: 3px 8px; }
        hr { border: none; border-top: 1px solid #ddd; margin: 8px 0; }
        a { color: #0f3460; text-decoration: none; }
      `,
      report: `
        @page { size: A4; margin: 25mm 20mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Georgia', 'Times New Roman', serif; font-size: 11pt; line-height: 1.6; color: #333; }
        h1 { font-size: 22pt; color: #2c3e50; text-align: center; margin-bottom: 20px; }
        h2 { font-size: 14pt; color: #2c3e50; border-bottom: 1px solid #bdc3c7; padding-bottom: 4px; margin-top: 20px; margin-bottom: 10px; }
        h3 { font-size: 12pt; color: #34495e; margin-bottom: 6px; }
        p { margin-bottom: 10px; text-align: justify; }
        ul, ol { margin-left: 24px; margin-bottom: 10px; }
        li { margin-bottom: 4px; }
        blockquote { border-left: 3px solid #3498db; padding-left: 12px; color: #555; margin: 12px 0; }
        code { background: #f4f4f4; padding: 2px 5px; border-radius: 3px; font-size: 10pt; }
        pre { background: #f8f8f8; padding: 12px; border-radius: 5px; margin: 10px 0; overflow-x: auto; }
      `,
      minimal: `
        @page { size: A4; margin: 25mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 10.5pt; line-height: 1.5; color: #444; }
        h1 { font-size: 20pt; font-weight: 300; color: #222; margin-bottom: 8px; }
        h2 { font-size: 12pt; font-weight: 400; color: #222; margin-top: 16px; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 2px; }
        h3 { font-size: 11pt; color: #333; }
        p { margin-bottom: 8px; }
        ul { margin-left: 20px; margin-bottom: 8px; }
        li { margin-bottom: 3px; }
        hr { border: none; border-top: 1px solid #eee; margin: 16px 0; }
      `,
      dark: `
        @page { size: A4; margin: 20mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #e0e0e0; background: #1a1a2e; }
        h1 { font-size: 24pt; color: #e94560; margin-bottom: 6px; }
        h2 { font-size: 13pt; color: #e94560; border-bottom: 1px solid #e94560; padding-bottom: 3px; margin-top: 16px; margin-bottom: 8px; }
        h3 { font-size: 11pt; color: #f5f5f5; }
        p { margin-bottom: 8px; }
        ul { margin-left: 20px; margin-bottom: 8px; }
        li { margin-bottom: 3px; }
        a { color: #e94560; }
        code { background: #16213e; padding: 2px 6px; border-radius: 3px; }
        pre { background: #16213e; padding: 12px; border-radius: 5px; }
      `,
    };

    const opts = { ...args };
    opts.css = themes[args.theme || "resume"];
    if (args.showPageNumbers === undefined) opts.showPageNumbers = true;

    try {
      return await generatePdf(opts);
    } catch (err) {
      return {
        content: [{ type: "text", text: JSON.stringify({ success: false, error: err.message }) }],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("markdown2pdf MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
