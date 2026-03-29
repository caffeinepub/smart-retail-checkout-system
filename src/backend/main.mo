import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  public type Product = {
    code : Text;
    name : Text;
    price : Nat; // Price in cents
    stock : Nat;
  };

  public type InvoiceItem = {
    productCode : Text;
    quantity : Nat;
    price : Nat; // Price per item, in cents
  };

  public type Invoice = {
    id : Nat;
    items : [InvoiceItem];
    total : Nat;
    timestamp : Int;
    user : Principal;
  };

  public type UserProfile = {
    name : Text;
  };

  module Product {
    public func compareByCode(product1 : Product, product2 : Product) : Order.Order {
      Text.compare(product1.code, product2.code);
    };
  };

  module Invoice {
    public func compareByTimestamp(invoice1 : Invoice, invoice2 : Invoice) : Order.Order {
      Int.compare(invoice1.timestamp, invoice2.timestamp);
    };
  };

  // Persistent state
  let products = Map.empty<Text, Product>();
  let invoices = Map.empty<Nat, Invoice>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextInvoiceId = 0;

  // User profile management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product management (Admin-only)
  public shared ({ caller }) func addProduct(product : Product) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    if (products.containsKey(product.code)) {
      Runtime.trap("Product with this code already exists");
    };
    products.add(product.code, product);
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    if (not products.containsKey(product.code)) {
      Runtime.trap("Product not found");
    };
    products.add(product.code, product);
  };

  public shared ({ caller }) func deleteProduct(code : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    if (not products.containsKey(code)) {
      Runtime.trap("Product not found");
    };
    products.remove(code);
  };

  // Product lookup (Public - no authentication required)
  public query func getProduct(code : Text) : async Product {
    switch (products.get(code)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query func listProducts() : async [Product] {
    products.values().toArray().sort(Product.compareByCode);
  };

  // Checkout (Authenticated users only, not guests)
  public shared ({ caller }) func checkout(items : [InvoiceItem]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can checkout");
    };

    if (items.size() == 0) {
      Runtime.trap("Cart is empty");
    };

    // Validate stock and calculate total
    var total = 0;
    for (item in items.values()) {
      let product = switch (products.get(item.productCode)) {
        case (null) { Runtime.trap("Product not found") };
        case (?p) { p };
      };
      if (product.stock < item.quantity) {
        Runtime.trap("Insufficient stock for product " # item.productCode);
      };
      total += item.quantity * item.price;
    };

    // Deduct stock
    for (item in items.values()) {
      let product = switch (products.get(item.productCode)) {
        case (null) { Runtime.trap("Product not found") };
        case (?p) { p };
      };
      let updatedProduct : Product = {
        code = product.code;
        name = product.name;
        price = product.price;
        stock = product.stock - item.quantity;
      };
      products.add(item.productCode, updatedProduct);
    };

    // Create invoice
    let invoiceId = nextInvoiceId;
    nextInvoiceId += 1;

    let invoice : Invoice = {
      id = invoiceId;
      items;
      total;
      timestamp = Time.now();
      user = caller;
    };

    invoices.add(invoiceId, invoice);
    invoiceId;
  };

  // Invoice access (Users can view their own, admins can view all)
  public query ({ caller }) func getInvoice(id : Nat) : async Invoice {
    let invoice = switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?inv) { inv };
    };

    // Users can only view their own invoices, admins can view all
    if (invoice.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own invoices");
    };

    invoice;
  };

  // List all invoices (Admin-only)
  public query ({ caller }) func listInvoices() : async [Invoice] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all invoices");
    };
    invoices.values().toArray().sort(Invoice.compareByTimestamp);
  };

  // List invoices for a specific user (Users can view their own, admins can view any)
  public query ({ caller }) func listUserInvoices(user : Principal) : async [Invoice] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own invoices");
    };

    let userInvoices = invoices.values().filter(
      func(invoice) { invoice.user == user }
    );
    userInvoices.toArray().sort(Invoice.compareByTimestamp);
  };
};
