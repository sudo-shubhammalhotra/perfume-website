import { products } from "../../data/products";
import EssenceApp from "../components/EssenceApp";

export default function Page({ params }) {
  return <EssenceApp initialPath={`/${params.slug?.join("/") || ""}`} products={products} />;
}
