import Footer from '../../components/Footer';
import Products from '../../components/Products';
import '../../styles/CategoryProducts.css';
import { useParams } from 'react-router-dom';

const CategoryProducts = () => {
  const { category } = useParams();

  // Ensuring we capitalize the category for a better UI look
  const formattedCategory = category.charAt(0).toUpperCase() + category.slice(1);

  return (
    <div className="categoryProducts-page">
      <header className="category-header">
        <h2>{formattedCategory}</h2>
        <p>Explore our curated collection of {category} items.</p>
      </header>

      {/* CRITICAL: By adding key={category}, we force the Products component 
         to completely re-mount when the URL changes. This is the simplest 
         way to ensure fresh data loads every time you switch categories.
      */}
      <main className="category-products-content">
        <Products key={category} category={category} />
      </main>

      <Footer />
    </div>
  );
};

export default CategoryProducts;