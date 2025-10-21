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
  const cartRef = doc(firestore, "carts", userId);
  const cartSnap = await getDoc(cartRef);

  // 🧩 New item structure
  const newItem = {
    id: product.id,
    name: product.name,
    size: selectedSize,
    quantity,
    price: product.mrp, // main MRP price
    image: product.images?.[0] || "",
    timestamp: Date.now(),
  };

  // ✅ If cart exists → check for existing product + size
  if (cartSnap.exists()) {
    const cartData = cartSnap.data();
    const existingItemIndex = cartData.items?.findIndex(
      (item: any) => item.id === product.id && item.size === selectedSize
    );

    if (existingItemIndex > -1) {
      // 🧮 Increase quantity but max 10 limit
      cartData.items[existingItemIndex].quantity = Math.min(
        10,
        cartData.items[existingItemIndex].quantity + quantity
      );
      await updateDoc(cartRef, {
        items: cartData.items,
        updatedAt: new Date(),
      });
    } else {
      // 🆕 Add new item to existing cart
      await updateDoc(cartRef, {
        items: [...cartData.items, newItem],
        updatedAt: new Date(),
      });
    }
  } else {
    // 🛒 Create new cart document if not exists
    await setDoc(cartRef, {
      userId,
      items: [newItem],
      updatedAt: new Date(),
    });
  }
}
