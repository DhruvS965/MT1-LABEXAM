import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MENU_FILE_PATH = path.join(__dirname, "public", "menu.html");

const foods = [
  {
    id: 1,
    foodName: "Pizza",
    category: "Fast Food",
    price: 250,
    availability: true,
  },
  {
    id: 2,
    foodName: "Burger",
    category: "Fast Food",
    price: 140,
    availability: true,
  },
  {
    id: 3,
    foodName: "Pasta",
    category: "Italian",
    price: 220,
    availability: false,
  },
];

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload, null, 2));
};

const sendHtml = (res, statusCode, html) => {
  res.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
};

const validateFoodPayload = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Request body must be a JSON object.";
  }

  const requiredFields = ["id", "foodName", "category", "price", "availability"];
  const missingFields = requiredFields.filter(
    (field) => data[field] === undefined || data[field] === null || data[field] === ""
  );

  if (missingFields.length > 0) {
    return `Missing required fields: ${missingFields.join(", ")}`;
  }

  if (typeof data.foodName !== "string" || typeof data.category !== "string") {
    return "foodName and category must be strings.";
  }

  if (typeof data.price !== "number" || Number.isNaN(data.price) || data.price <= 0) {
    return "price must be a positive number.";
  }

  if (typeof data.availability !== "boolean") {
    return "availability must be a boolean (true or false).";
  }

  return null;
};

const server = http.createServer((req, res) => {
  const { method, url } = req;
  const cleanUrl = (url || "/").split("?")[0];

  if (method === "GET" && cleanUrl === "/") {
    return sendHtml(
      res,
      200,
      `<!DOCTYPE html>
      <html lang="en">
      <head><meta charset="UTF-8"><title>Welcome</title></head>
      <body>
        <h1>Welcome to Spice &amp; Crumb</h1>
        <p>Order delicious food online. Explore <a href="/menu">/menu</a> or view available items at <a href="/foods">/foods</a>.</p>
      </body>
      </html>`
    );
  }

  if (method === "GET" && cleanUrl === "/foods") {
    const availableFoods = foods.filter((item) => item.availability === true);
    return sendJson(res, 200, availableFoods);
  }

  if (method === "GET" && cleanUrl === "/about") {
    return sendHtml(
      res,
      200,
      `<!DOCTYPE html>
      <html lang="en">
      <head><meta charset="UTF-8"><title>About Us</title></head>
      <body>
        <h1>About Spice &amp; Crumb</h1>
        <p>We serve freshly prepared fast food, Italian classics, and beverages made to order.</p>
      </body>
      </html>`
    );
  }

  if (method === "GET" && cleanUrl === "/menu") {
    return fs.readFile(MENU_FILE_PATH, "utf8", (err, content) => {
      if (err) {
        return sendHtml(
          res,
          500,
          "<h1>500 Internal Server Error</h1><p>Unable to load menu file.</p>"
        );
      }
      return sendHtml(res, 200, content);
    });
  }

  if (method === "POST" && cleanUrl === "/add-food") {
    let rawBody = "";

    req.on("data", (chunk) => {
      rawBody += chunk.toString("utf8");
    });

    req.on("end", () => {
      let parsedBody;
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        return sendJson(res, 400, { error: "Invalid JSON in request body." });
      }

      const validationError = validateFoodPayload(parsedBody);
      if (validationError) {
        return sendJson(res, 400, { error: validationError });
      }

      const newFood = {
        id: parsedBody.id,
        foodName: parsedBody.foodName.trim(),
        category: parsedBody.category.trim(),
        price: parsedBody.price,
        availability: parsedBody.availability,
      };

      foods.push(newFood);
      return sendJson(res, 201, {
        message: "Food item added successfully",
        food: newFood,
      });
    });

    return;
  }

  return sendJson(res, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
