// check-functions.js — test the business rules and the custom tools WITHOUT any AI (brief: Steps 3-4)
// Run it with: npm run check
// No API call happens here, so it's free and instant.

import { products } from "./catalogue-data.js";
import { searchProduct, filterProducts, checkStock } from "./product-functions.js";
import { searchProductTool, filterProductsTool, checkStockTool } from "./product-tools.js";

function check(label, actual, expected) {
  const result = actual === expected ? "PASS" : "FAIL";
  console.log(`${result}  ${label}: got ${actual}, expected ${expected}`);
}

const names = (result) => result.products.map((product) => product.name).join(", ");

async function main() {
  console.log("--- Business rules ---");
  check("MacBook Air price", searchProduct("macbook air").products[0].price, 90000);
  check("unknown product", searchProduct("iPhone 15").found, false);
  check("Dell Inspiron in stock", checkStock("Dell Inspiron").products[0].inStock, false);
  check("laptops <= 60000 (inclusive)", names(filterProducts({ category: "laptop", maxPrice: 60000 })), "Lenovo IdeaPad, ASUS Vivobook, Dell Inspiron");
  check("16GB laptops <= 60000", names(filterProducts({ category: "laptops", maxPrice: 60000, minRamGB: 16 })), "ASUS Vivobook, Dell Inspiron");
  check("no laptop with 32GB", filterProducts({ category: "laptop", minRamGB: 32 }).count, 0);
  check("accessories have no RAM, so minRamGB excludes them", filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  check("accessories, no filters", names(filterProducts({ category: "accessories" })), "Logitech Mouse, Mechanical Keyboard");
  console.log("ambiguous name 'book' (two matches):", searchProduct("book").products.map((p) => p.name));

  console.log("\n--- Tools (no AI) ---");
  console.log(await searchProductTool.invoke({ productName: "ASUS Vivobook" }));
  console.log(await checkStockTool.invoke({ productName: "dell inspiron" }));
  console.log(await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 }));
  for (const bad of [{ category: "laptop", maxPrice: -1 }, { category: "laptop", minRamGB: 0 }, { productName: 5 }]) {
    try {
      const tool = "productName" in bad ? searchProductTool : filterProductsTool;
      await tool.invoke(bad);
      console.log("FAIL  accepted invalid input", JSON.stringify(bad));
    } catch {
      console.log("PASS  Zod rejected", JSON.stringify(bad));
    }
  }

  console.log("\ncatalogue order unchanged:", products.map((product) => product.id).join(","));
}

main();
