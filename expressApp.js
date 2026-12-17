import express from "express";

const app = express();
const PORT = 4000;

app.use(express.json());

let foods = [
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

const validateNewFood = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a valid JSON object.";
  }

  const requiredFields = ["id", "foodName", "category", "price", "availability"];
  const missing = requiredFields.filter(
    (key) => body[key] === undefined || body[key] === null || body[key] === ""
  );

  if (missing.length > 0) {
    return `Missing required fields: ${missing.join(", ")}`;
  }

  if (typeof body.foodName !== "string" || typeof body.category !== "string") {
    return "foodName and category must be strings.";
  }

  if (typeof body.price !== "number" || Number.isNaN(body.price) || body.price <= 0) {
    return "price must be a positive number.";
  }

  if (typeof body.availability !== "boolean") {
    return "availability must be a boolean.";
  }

  return null;
};

// GET all food items
app.get("/foods", (req, res) => {
  res.status(200).json(foods);
});

// GET food item by ID
app.get("/foods/:id", (req, res) => {
  const id = Number(req.params.id);
  const food = foods.find((item) => item.id === id);

  if (!food) {
    return res.status(404).json({ error: `Food item with ID ${req.params.id} not found.` });
  }

  return res.status(200).json(food);
});

// POST add a new food item
app.post("/foods", (req, res) => {
  const errorMessage = validateNewFood(req.body);
  if (errorMessage) {
    return res.status(400).json({ error: errorMessage });
  }

  const exists = foods.some((item) => item.id === req.body.id);
  if (exists) {
    return res.status(400).json({ error: `Food item with ID ${req.body.id} already exists.` });
  }

  const newFood = {
    id: req.body.id,
    foodName: req.body.foodName.trim(),
    category: req.body.category.trim(),
    price: req.body.price,
    availability: req.body.availability,
  };

  foods.push(newFood);

  return res.status(201).json({
    message: "Food item added successfully",
    food: newFood,
  });
});

// PUT update food details by ID
app.put("/foods/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = foods.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Food item with ID ${req.params.id} not found.` });
  }

  const { foodName, category, price, availability } = req.body || {};

  if (foodName !== undefined && (typeof foodName !== "string" || !foodName.trim())) {
    return res.status(400).json({ error: "foodName must be a non-empty string." });
  }

  if (category !== undefined && (typeof category !== "string" || !category.trim())) {
    return res.status(400).json({ error: "category must be a non-empty string." });
  }

  if (price !== undefined && (typeof price !== "number" || Number.isNaN(price) || price <= 0)) {
    return res.status(400).json({ error: "price must be a positive number." });
  }

  if (availability !== undefined && typeof availability !== "boolean") {
    return res.status(400).json({ error: "availability must be a boolean." });
  }

  foods[index] = {
    ...foods[index],
    ...(foodName !== undefined ? { foodName: foodName.trim() } : {}),
    ...(category !== undefined ? { category: category.trim() } : {}),
    ...(price !== undefined ? { price } : {}),
    ...(availability !== undefined ? { availability } : {}),
  };

  return res.status(200).json({
    message: "Food item updated successfully",
    food: foods[index],
  });
});

// DELETE food item by ID
app.delete("/foods/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = foods.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Food item with ID ${req.params.id} not found.` });
  }

  const [deletedFood] = foods.splice(index, 1);

  return res.status(200).json({
    message: "Food item deleted successfully",
    food: deletedFood,
  });
});

// Handle malformed JSON bodies cleanly
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }
  return next(err);
});

// Fallback 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
