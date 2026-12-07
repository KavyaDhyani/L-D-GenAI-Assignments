// product-tools.js — three store tools (custom) + one web tool (Tavily) (brief: Steps 4-5)
//
// The store tools answer from the catalogue; Tavily only fetches external web
// information and can never tell us our own price or stock.

import "dotenv/config"; // Tavily reads TAVILY_API_KEY from .env, even when no model is loaded
import { tool } from "@langchain/core/tools";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import { products } from "./catalogue-data.js";
import { searchProduct, filterProducts, checkStock } from "./product-functions.js";

const PRODUCT_NAMES = products.map((product) => product.name).join(", ");
const CATEGORIES = [...new Set(products.map((product) => product.category))].join(", ");

export const searchProductTool = tool(
  async ({ productName }) => JSON.stringify(searchProduct(productName)),
  {
    name: "search_product",
    description: "Looks up ONE named product in our store catalogue and returns its store price (INR), category, RAM and stock. Use it for questions about a specific product we sell.",
    schema: z.object({
      productName: z.string().min(1).describe(`The product name. Store products: ${PRODUCT_NAMES}.`)
    })
  }
);

export const filterProductsTool = tool(
  async (input) => JSON.stringify(filterProducts(input)),
  {
    name: "filter_products",
    description: "Lists store products in a category, optionally within a maximum price (inclusive) and with a minimum RAM. Returns each match with its price and stock, including out-of-stock items. Use it for budget, requirement or recommendation questions.",
    schema: z.object({
      category: z.string().min(1).describe(`The product category. Store categories: ${CATEGORIES}.`),
      maxPrice: z.number().nonnegative().optional().describe("Maximum price in INR, inclusive. Leave it out if the user gives no budget."),
      minRamGB: z.number().int().positive().optional().describe("Minimum RAM in GB, e.g. 16. Leave it out if the user gives no RAM requirement.")
    })
  }
);

export const checkStockTool = tool(
  async ({ productName }) => JSON.stringify(checkStock(productName)),
  {
    name: "check_stock",
    description: "Checks whether ONE named store product is in stock and how many units we have. Use it for availability questions.",
    schema: z.object({
      productName: z.string().min(1).describe(`The product name. Store products: ${PRODUCT_NAMES}.`)
    })
  }
);

// External research only: current market prices and specifications online.
// It reads TAVILY_API_KEY from the environment.
export const webSearchTool = new TavilySearch({
  maxResults: 5,
  topic: "general",
  searchDepth: "basic"
});

// Prints every tool the agent called in one request, with its input. The agent
// runs the tools itself, so we read the calls from the returned messages.
export function logToolCalls(messages) {
  const calls = messages.filter((message) => message.type === "ai").flatMap((message) => message.tool_calls ?? []);
  for (const call of calls) {
    console.log(`[TOOL] ${call.name} ${JSON.stringify(call.args)}`);
  }
  console.log(calls.length ? `Total tool calls: ${calls.length}\n` : "No tools used (answered directly)\n");
}
