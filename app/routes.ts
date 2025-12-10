import {
  type RouteConfig,
  index,
  layout,
  prefix,
  route,
} from "@react-router/dev/routes";

export default [
  // Auth Routes
  layout("./routes/auth/layout.tsx", [
    route("login", "./routes/auth/login.tsx"),
    route("register", "./routes/auth/register.tsx"),
    route("logout", "./routes/auth/logout.tsx"),
  ]),

  // Admin Routes
  ...prefix("/admin", [
    layout("./routes/admin/layout.tsx", [
      index("./routes/admin/home.tsx"),

      route("products", "./routes/admin/products/index.tsx"),
      route("products/:id", "./routes/admin/products/$id.tsx"),

      route("categories", "./routes/admin/categories.tsx"),
      route("delivery-boys", "./routes/admin/delivery-boys.tsx"),
      route("managers", "./routes/admin/managers.tsx"),
      route("customers", "./routes/admin/customers.tsx"),
      route("orders", "./routes/admin/orders.tsx"),
    ]),
  ]),

  // Manager Routes
  ...prefix("/manager", [
    layout("./routes/manager/layout.tsx", [
      index("./routes/manager/home.tsx"),
      route("products", "./routes/manager/products/index.tsx"),
      route("products/:id", "./routes/manager/products/$id.tsx"),
      route("delivery-boys", "./routes/manager/delivery-boys.tsx"),
      route("orders", "./routes/manager/orders.tsx"),
    ]),
  ]),

  // Delivery Boy Routes
  ...prefix("/delivery-boy", [
    layout("./routes/delivery-boy/layout.tsx", [
      index("./routes/delivery-boy/home.tsx"),

      route("products", "./routes/delivery-boy/products/index.tsx"),
      route("products/:id", "./routes/delivery-boy/products/$id.tsx"),

      route("orders", "./routes/delivery-boy/orders.tsx"),
    ]),
  ]),

  // Customer Routes
  layout("./routes/customer/layout.tsx", [
    index("./routes/customer/home.tsx"),
    route(":productId", "./routes/customer/$productId.tsx"),
    route("orders", "./routes/customer/orders.tsx"),
    route("payment-history", "./routes/customer/payment-history.tsx"),
    route("cart", "./routes/customer/cart.tsx"),
  ]),

  // Resource Routes
  route("/edit-product", "./routes/resources/edit-product.tsx"),
  route("/edit-product-variant", "./routes/resources/edit-product-variant.tsx"),
  route("/edit-stock", "./routes/resources/edit-stock.tsx"),
  route("/add-product", "./routes/resources/add-product.tsx"),
  route("/add-product-variant", "./routes/resources/add-product-variant.tsx"),
  route("/add-category", "./routes/resources/add-category.tsx"),
  route("/edit-category", "./routes/resources/edit-category.tsx"),
  route("/add-deliveryboy", "./routes/resources/add-deliveryboy.tsx"),
  route("/edit-deliveryboy", "./routes/resources/edit-deliveryboy.tsx"),
  route("/checkout", "./routes/resources/checkout.tsx"),
  route("/update-order-status", "./routes/resources/update-order-status.tsx"),
  route(
    "/update-delivery-status",
    "./routes/resources/update-delivery-status.tsx"
  ),
  route(
    "/assign-delivery-partner",
    "./routes/resources/assign-delivery-partner.tsx"
  ),
  route(
    "/deliveryboy-accept-order",
    "./routes/resources/deliveryboy-accept-order.tsx"
  ),
  route(
    "/deliveryboy-reject-order",
    "./routes/resources/deliveryboy-reject-order.tsx"
  ),
  route(
    "/deliveryboy-update-delivery-status",
    "./routes/resources/deliveryboy-update-delivery-status.tsx"
  ),
  route("/cancel-order", "./routes/resources/cancel-order.tsx"),
  route("/return-order", "./routes/resources/return-order.tsx"),
  route("/update-return-status", "./routes/resources/update-return-status.tsx"),
  route("/add-manager", "./routes/resources/add-manager.tsx"),
  route("/edit-manager", "./routes/resources/edit-manager.tsx"),
] satisfies RouteConfig;
