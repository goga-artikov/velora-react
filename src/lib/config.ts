export const serverApi: string = `${process.env.REACT_APP_API_URL}`;

export const Messages = {
  error1: "Something went wrong!",
  error2: "Please login first!",
  error3: "Please fulfill all inputs!",
  error4: "Message is empty!",
  error5: "Only images with jpeg, jpg, png format allowed!",
};

// Har bir kolleksiyaning sahna rangi (hero va kartochkalar foni)
export const collectionTone: Record<string, string> = {
  MEN: "tone-slate",
  WOMEN: "tone-rose",
  UNISEX: "tone-sage",
  NICHE: "tone-amber",
};

// Mahsulot rasmining to'liq manzili
export const productImage = (images?: string[]): string =>
  images && images.length ? `${serverApi}/${images[0]}` : "/icons/bottle.svg";

// Foydalanuvchi rasmining to'liq manzili
export const memberImage = (image?: string): string =>
  image ? `${serverApi}/${image}` : "/icons/default-user.svg";
