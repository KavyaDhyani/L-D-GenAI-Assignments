// product-functions.js — the store's business rules: plain JavaScript, no AI (brief: Steps 2-3).
//
// Filtering by category, budget and RAM is deterministic: the same catalogue
// always gives the same products. The model only explains and recommends.

import { products, CURRENCY } from "./catalogue-data.js";

// "  MacBook AIR " → "macbook air"
function normalise(text) {
  return text.trim().toLowerCase();
}

// Categories compared without a trailing "s", so "laptops" matches "laptop".
function normaliseCategory(text) {
  return normalise(text).replace(/s$/, "");
}

// RAM is stored as a string like "16GB". parseInt reads the leading number (16).
// Products without a RAM field (accessories) give null, never a fake 0.
function ramInGB(product) {
  return product.ram ? parseInt(product.ram, 10) : null;
}

// The facts the tools share about one product, with a clear in-stock flag.
function describeProduct(product) {
  return {
    name: product.name,
    category: product.category,
    price: product.price,
    currency: CURRENCY,
    ram: product.ram ?? null,
    stock: product.stock,
    inStock: product.stock > 0
  };
}

// Products whose name matches the query: exact name, or one contains the other
// ("macbook" → MacBook Air, "Dell Inspiron 15" → Dell Inspiron).
function findByName(productName, list) {
  const query = normalise(productName);
  return list.filter((product) => {
    const name = normalise(product.name);
    return name === query || name.includes(query) || query.includes(name);
  });
}

function knownProductNames(list) {
  return list.map((product) => product.name);
}

// search_product: full store details for a named product. Several matches
// means the name was ambiguous, so all of them are returned.
export function searchProduct(productName, list = products) {
  const matches = findByName(productName, list);
  if (matches.length === 0) {
    return { found: false, productName, message: "No product with that name in the store", availableProducts: knownProductNames(list) };
  }
  return { found: true, ambiguous: matches.length > 1, products: matches.map(describeProduct) };
}

// filter_products: category is required; maxPrice is INCLUSIVE; minRamGB is
// optional and excludes products without a RAM value. Out-of-stock products are
// still returned (with inStock: false) so the model can disclose them, sorted
// by price.
export function filterProducts({ category, maxPrice, minRamGB }, list = products) {
  const wanted = normaliseCategory(category);
  const matches = list
    .filter((product) => normaliseCategory(product.category) === wanted)
    .filter((product) => maxPrice === undefined || product.price <= maxPrice)
    .filter((product) => minRamGB === undefined || (ramInGB(product) ?? 0) >= minRamGB)
    .map(describeProduct)
    .sort((a, b) => a.price - b.price);

  return {
    filters: { category: wanted, maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null },
    count: matches.length,
    inStockCount: matches.filter((product) => product.inStock).length,
    products: matches,
    knownCategories: [...new Set(list.map((product) => product.category))]
  };
}

// check_stock: availability of a named product.
export function checkStock(productName, list = products) {
  const matches = findByName(productName, list);
  if (matches.length === 0) {
    return { found: false, productName, message: "No product with that name in the store", availableProducts: knownProductNames(list) };
  }
  return {
    found: true,
    ambiguous: matches.length > 1,
    products: matches.map((product) => ({ name: product.name, stock: product.stock, inStock: product.stock > 0 }))
  };
}
