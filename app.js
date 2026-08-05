require("dotenv").config();
const express = require("express");
const cors = require("cors");
const dataBaseConnect = require("./database");
const Products = require("./modules/productModule");
const User = require("./modules/userModule");
const port = process.env.PORT || 3000;
const app = express();
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const vefifyLoginToken = require("./middleware/verifyLoginToken");
const bcrypt = require("bcrypt");
const Category = require("./modules/categoryModule");
const verifyRole = require("./middleware/verifyRole");
const AddToCart = require("./modules/addToCartModule");

const corsOptions = {
  origin: "http://localhost:3000",
  optionsSuccessStatus: 200,
};
app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOptions));
// root page
app.get("/", (req, res) => {
  res.send("hello world");
});

// add product
app.post("/products", verifyRole, async (req, res) => {
  try {
    const { name, price, description, category } = req.body;
    const product = await Products.create({
      name,
      price,
      description,
      category,
    });
    res.status(201).json({
      message: "Product Created  Sucessfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create Product ",
      error: error.message,
    });
  }
});
// get all
app.get("/products/all", async (req, res) => {
  try {
    const product = await Products.find();
    res.status(200).json({
      message: "Product Fetched Sucessfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to Fetch Product ",
      error: error.message,
    });
  }
});
// get all product and search and pagenation
app.get("/products", async (req, res) => {
  try {
    const { q } = req.query;
    const limit = parseInt(req.query.limit) || 5;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;
    const filter = q ? { name: { $regex: q, $options: "i" } } : {};
    const total = await Products.countDocuments(filter)
    const product = await Products.find(filter)
      .limit(limit)
      .skip(skip)
      .populate("category");
    res.status(200).json({
      message: "Product Fetched Sucessfully",
      data: product,
      pagenation:{
        total,
        page,
        limit
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to Fetch Product ",
      error: error.message,
    });
  }
});

// get cats  (MOVED ABOVE "/products/:id" so it isn't shadowed)
app.get("/products/category", async (req, res) => {
  try {
    const category = await Category.find();
    res.status(200).json({
      message: "Sucessfull",
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to get category",
      error: error.message,
    });
  }
});

// add category
app.post("/products/category", async (req, res) => {
  try {
    const { categoryName } = req.body;
    const category = await Category.create({ categoryName });
    res.status(200).json({
      message: "category Sucessfully",
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create a category ",
      error: error.message,
    });
  }
});

// get product by category
app.get("/products/category/:categoryName", async (req, res) => {
  try {
    const { categoryName } = req.params;
    const validateCategory = await Category.findOne({categoryName: categoryName});
   
    if (!validateCategory) {
      return res.status(404).json({
        message: "Not Found",
      });
    }
    const catProducts = await Products.find({category:validateCategory._id}).populate("category");
      res.status(200).json({
      message: "product by category Fetched Sucessfully",
      data: catProducts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to Get a category ",
      error: error.message,
    });
  }
});

// get product by id
app.get("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Products.findById(id);
    res.status(200).json({
      message: "Product Fetched Sucessfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to Fetch Product ",
      error: error.message,
    });
  }
});

// update a product
app.put("/products/update/:id", verifyRole, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, description, category } = req.body;
    const product = await Products.findByIdAndUpdate(
      id,
      {
        name,
        price,
        description,
        category,
      },
      { new: true },
    );
    if (!product) {
      return res.status(404).json({
        message: "cannot find product",
      });
    }
    res.status(200).json({
      message: "Product Updated Sucessfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to Update Product ",
      error: error.message,
    });
  }
});

// delete product by id
app.delete("/products/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Products.findByIdAndDelete(id);
    res.status(200).json({
      message: "Product deleted Sucessfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete Product ",
      error: error.message,
    });
  }
});

// register user
app.post("/signin", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({
        message: "user already exists",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });
    res.status(201).json({
      message: "User Register  Sucessfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to reagister user ",
      error: error.message,
    });
  }
});

// login user
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "Email not Registered Please SignIN",
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(404).json({
        message: "Incorrect Password",
      });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRETE_KEY,
      { expiresIn: "1d" },
    );
    res.cookie("loginToken", token);
    res.status(400).json({
      message: "login sucessfull!",
      token: token,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to Login ",
      error: error.message,
    });
  }
});

// add to cart
app.post("/cart/add", vefifyLoginToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity } = req.body;

    // check for product in list
    const product = await Products.findById(productId);
    if (!product) {
      return res.status(400).json({
        message: "Product Not On the list",
      });
    }

    // check if it is already on cart
    const existingCartItem = await AddToCart.findOne({ userId, productId });
    if (existingCartItem) {
      return res.status(400).json({
        message: "Product Already On Cart",
        data: existingCartItem,
      });
    }

    // create a cart
    const newCartItem = await AddToCart.create({ userId, productId, quantity });
    res.status(200).json({
      message: "Successfully Added To Cart",
      data: newCartItem,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add to cart",
      error: error.message,
    });
  }
});

const startServer = async () => {
  await dataBaseConnect();

  app.listen(process.env.PORT || 3000, () => {
    console.log("Server started");
  });
};

startServer();
