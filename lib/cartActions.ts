import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { firestore } from "./firebaseConfig";

interface Product {
  id: string;
  name: string;
  mrp: number;
  discountPercent?: number;
  images?: string[];
  color?: string;
  clothType?: string;
  availability?: string;
  subCategory?: string;
}

export async function addToCart(
  userId: string,
  product: Product,
  selectedSize: string,
  quantity: number
) {
  if (!userId) {
    throw new Error("User not logged in");
  }

  const cartRef = doc(firestore, "users", userId);
  const cartSnap = await getDoc(cartRef);

  // 🧩 Define new item structure
  const newItem = {
    id: product.id,
    name: product.name,
    size: selectedSize,
    quantity,
    color: product.color || "",
    clothType: product.clothType || "",
    availability: product.availability || "",
    subCategory: product.subCategory || "",
    discountPercent: product.discountPercent || 0,
    price: product.mrp,
    image: product.images?.[0] || "",
    timestamp: Date.now(),
  };

  // ✅ If the user already has a cart
  if (cartSnap.exists()) {
    const cartData = cartSnap.data();

    // Ensure cartData.items is always an array
    const currentItems = Array.isArray(cartData.items) ? cartData.items : [];

    // Check if the item (same product + size) already exists
    const existingItemIndex = currentItems.findIndex(
      (item: any) => item.id === product.id && item.size === selectedSize
    );

    if (existingItemIndex > -1) {
      currentItems[existingItemIndex].quantity = Math.min(
        10,
        currentItems[existingItemIndex].quantity + quantity
      );

      await updateDoc(cartRef, {
        items: currentItems,
        cartUpdatedAt: new Date(),
      });
    } else {
      // 🆕 Add new item
      await updateDoc(cartRef, {
        items: [...currentItems, newItem],
        cartUpdatedAt: new Date(),
      });
    }
  } else {
    // 🛒 Create a new cart document for the user
    await setDoc(cartRef, {
      userId,
      items: [newItem],
      cartUpdatedAt: new Date(),
    });
  }
}
