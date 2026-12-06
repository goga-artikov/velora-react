import { Link } from "react-router-dom";

export default function EmptyOrders({ text }: { text: string }) {
  return (
    <div className="border border-dashed border-line py-20 text-center">
      <p className="font-serif text-3xl">Nothing here yet</p>
      <p className="mt-2 text-sm text-stone">{text}</p>
      <Link to="/products" className="link-quiet mt-6 inline-block">
        Explore perfumes
      </Link>
    </div>
  );
}
