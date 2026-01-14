import Products from "../../Products/Products";
import useFetch from "../../../hooks/useFetch";
const RelatedProducts = ({ categoryId, productId }) => {

    const { data } = useFetch(
        `/api/products?populate=*&filters[id][$ne]=${productId}&filters[categories][id]=${categoryId}&pagination[start]=0&pagination[limit]=4`
    );

    return <div className="Related Products">
        <Products HeadingText="Related Products" products={data}/>
    </div>;
};

export default RelatedProducts;
